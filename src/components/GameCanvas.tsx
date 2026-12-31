import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CharacterSkin, ActivePowerUp } from '../types';
import { soundEngine } from '../utils/audio';

interface GameCanvasProps {
  isPlaying: boolean;
  isPaused: boolean;
  currentSkin: CharacterSkin;
  onGameOver: (finalScore: number, distance: number, coins: number) => void;
  onScoreUpdate: (score: number, distance: number, coins: number, speed: number, powerUps: ActivePowerUp[]) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  isPlaying,
  isPaused,
  currentSkin,
  onGameOver,
  onScoreUpdate,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<any>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // --- Three.js Scene Setup ---
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    scene.fog = new THREE.FogExp2(0x0f172a, 0.015);

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.set(0, 4, 7);
    camera.lookAt(0, 1, -5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // Environment Lighting
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;

    const ambientLight = new THREE.HemisphereLight(0xfff5ea, 0x1e293b, 0.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffedd5, 1.5);
    dirLight.position.set(10, 20, 10);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 50;
    const d = 15;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    scene.add(dirLight);

    // --- Game State Variables ---
    let score = 0;
    let distance = 0;
    let coinsCollected = 0;
    let speed = 1.0;
    let currentLane = 0; // -1: left, 0: center, 1: right
    let targetLaneX = 0;
    let playerY = 0;
    let playerZ = 0;
    let verticalVelocity = 0;
    let isJumping = false;
    let isSliding = false;
    let slideTimer = 0;
    let isInvulnerable = false;
    let invulnerableTimer = 0;

    const lanes = [-2.2, 0, 2.2];
    const activePowerUpsMap: { [key: string]: number } = {};

    // --- Build Player Character Group (Composite 3-12 parts) ---
    const playerGroup = new THREE.Group();

    const mainColor = new THREE.Color(currentSkin.colorMain);
    const secondaryColor = new THREE.Color(currentSkin.colorSecondary);
    const accentColor = new THREE.Color(currentSkin.colorAccent);

    // Torso
    const torsoGeo = new THREE.BoxGeometry(0.6, 0.8, 0.4);
    const torsoMat = new THREE.MeshStandardMaterial({ color: mainColor, roughness: 0.4 });
    const torso = new THREE.Mesh(torsoGeo, torsoMat);
    torso.position.y = 0.8;
    torso.castShadow = true;
    playerGroup.add(torso);

    // Head
    const headGeo = new THREE.BoxGeometry(0.4, 0.4, 0.4);
    const headMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.6 });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.y = 1.4;
    head.castShadow = true;
    playerGroup.add(head);

    // Backpack / Relic
    const packGeo = new THREE.BoxGeometry(0.5, 0.6, 0.25);
    const packMat = new THREE.MeshStandardMaterial({ color: secondaryColor, metalness: 0.6, roughness: 0.3 });
    const pack = new THREE.Mesh(packGeo, packMat);
    pack.position.set(0, 0.8, -0.25);
    pack.castShadow = true;
    playerGroup.add(pack);

    // Legs
    const legGeo = new THREE.BoxGeometry(0.2, 0.6, 0.2);
    const legMat = new THREE.MeshStandardMaterial({ color: secondaryColor, roughness: 0.7 });
    const leftLeg = new THREE.Mesh(legGeo, legMat);
    leftLeg.position.set(-0.15, 0.3, 0);
    leftLeg.castShadow = true;
    playerGroup.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, legMat);
    rightLeg.position.set(0.15, 0.3, 0);
    rightLeg.castShadow = true;
    playerGroup.add(rightLeg);

    // Glowing accent visor/amulet
    const visorGeo = new THREE.BoxGeometry(0.42, 0.1, 0.1);
    const visorMat = new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.8 });
    const visor = new THREE.Mesh(visorGeo, visorMat);
    visor.position.set(0, 1.45, 0.2);
    playerGroup.add(visor);

    playerGroup.position.set(0, 0, 0);
    scene.add(playerGroup);

    // --- Track & Obstacles Generation ---
    const trackSegments: THREE.Group[] = [];
    const obstacles: { mesh: THREE.Group; lane: number; z: number; type: string; collected?: boolean }[] = [];
    const coins: { mesh: THREE.Mesh; lane: number; z: number; collected: boolean }[] = [];
    const powerUps: { mesh: THREE.Group; lane: number; z: number; type: string; collected: boolean }[] = [];

    const segmentLength = 20;
    const totalSegments = 10;

    const createTrackSegment = (zPos: number) => {
      const segGroup = new THREE.Group();

      // Stone floor
      const floorGeo = new THREE.BoxGeometry(7, 0.5, segmentLength);
      const floorMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.position.set(0, -0.25, 0);
      floor.receiveShadow = true;
      segGroup.add(floor);

      // Jungle pillars / ruins on sides
      for (let i = -1; i <= 1; i += 2) {
        const pillarGeo = new THREE.BoxGeometry(0.8, 4, 0.8);
        const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
        const pillar = new THREE.Mesh(pillarGeo, pillarMat);
        pillar.position.set(i * 3.8, 2, 0);
        pillar.castShadow = true;
        pillar.receiveShadow = true;
        segGroup.add(pillar);

        // Torch flame
        const torchGeo = new THREE.SphereGeometry(0.2, 8, 8);
        const torchMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1 });
        const torch = new THREE.Mesh(torchGeo, torchMat);
        torch.position.set(i * 3.8, 3.5, 0);
        segGroup.add(torch);
      }

      segGroup.position.z = zPos;
      scene.add(segGroup);
      return segGroup;
    };

    // Initialize track segments
    for (let i = 0; i < totalSegments; i++) {
      trackSegments.push(createTrackSegment(-i * segmentLength));
    }

    // Spawn initial obstacles and coins
    const spawnPropsForSegment = (zStart: number) => {
      const laneChoice = Math.floor(Math.random() * 3) - 1;
      const hazardType = Math.random();

      if (hazardType < 0.4) {
        // Pillar obstacle (Jump over)
        const obsGroup = new THREE.Group();
        const boxGeo = new THREE.BoxGeometry(1.8, 1.2, 1.2);
        const boxMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 });
        const box = new THREE.Mesh(boxGeo, boxMat);
        box.position.y = 0.6;
        box.castShadow = true;
        obsGroup.add(box);

        obsGroup.position.set(lanes[laneChoice + 1], 0, zStart);
        scene.add(obsGroup);
        obstacles.push({ mesh: obsGroup, lane: laneChoice, z: zStart, type: 'pillar' });
      } else if (hazardType < 0.7) {
        // Low barricade (Slide under)
        const obsGroup = new THREE.Group();
        const barGeo = new THREE.BoxGeometry(1.8, 0.8, 0.6);
        const barMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.6 });
        const bar = new THREE.Mesh(barGeo, barMat);
        bar.position.y = 1.4;
        bar.castShadow = true;
        obsGroup.add(bar);

        obsGroup.position.set(lanes[laneChoice + 1], 0, zStart);
        scene.add(obsGroup);
        obstacles.push({ mesh: obsGroup, lane: laneChoice, z: zStart, type: 'barricade' });
      }

      // Spawn coins in lane
      const coinLane = (laneChoice + 1) % 3 - 1;
      for (let c = 0; c < 4; c++) {
        const coinGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16);
        const coinMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.2 });
        const coin = new THREE.Mesh(coinGeo, coinMat);
        coin.rotation.x = Math.PI / 2;
        coin.position.set(lanes[coinLane + 1], 0.6, zStart - c * 2);
        scene.add(coin);
        coins.push({ mesh: coin, lane: coinLane, z: zStart - c * 2, collected: false });
      }

      // Spawn powerup occasionally
      if (Math.random() < 0.25) {
        const pLane = -coinLane;
        const pGroup = new THREE.Group();
        const pGeo = new THREE.OctahedronGeometry(0.4);
        const pMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.5 });
        const pMesh = new THREE.Mesh(pGeo, pMat);
        pGroup.add(pMesh);
        pGroup.position.set(lanes[pLane + 1], 0.8, zStart - 5);
        scene.add(pGroup);

        const types = ['magnet', 'shield', 'multiplier', 'speed'];
        const pType = types[Math.floor(Math.random() * types.length)];
        powerUps.push({ mesh: pGroup, lane: pLane, z: zStart - 5, type: pType, collected: false });
      }
    };

    for (let i = 2; i < totalSegments; i++) {
      spawnPropsForSegment(-i * segmentLength);
    }

    // --- Input Handling ---
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying || isPaused) return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        if (currentLane > -1) {
          currentLane--;
          targetLaneX = lanes[currentLane + 1];
        }
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (currentLane < 1) {
          currentLane++;
          targetLaneX = lanes[currentLane + 1];
        }
      } else if ((e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') && !isJumping && !isSliding) {
        isJumping = true;
        verticalVelocity = 0.35;
        soundEngine.playJump();
      } else if ((e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') && !isJumping && !isSliding) {
        isSliding = true;
        slideTimer = 0.6; // duration in seconds
        soundEngine.playSlide();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Touch swipe support
    let touchStartX = 0;
    let touchStartY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!isPlaying || isPaused) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;

      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 40 && currentLane < 1) {
          currentLane++;
          targetLaneX = lanes[currentLane + 1];
        } else if (dx < -40 && currentLane > -1) {
          currentLane--;
          targetLaneX = lanes[currentLane + 1];
        }
      } else {
        if (dy < -40 && !isJumping && !isSliding) {
          isJumping = true;
          verticalVelocity = 0.35;
          soundEngine.playJump();
        } else if (dy > 40 && !isJumping && !isSliding) {
          isSliding = true;
          slideTimer = 0.6;
          soundEngine.playSlide();
        }
      }
    };

    window.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchend', handleTouchEnd);

    // --- Game Loop ---
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (!isPlaying || isPaused) return;

      const dt = clock.getDelta();

      // Increase speed over distance
      speed = Math.min(3.0, 1.0 + distance / 500);
      const forwardMove = 12 * speed * dt;
      distance += forwardMove * 3;
      score += forwardMove * 10 * (activePowerUpsMap['multiplier'] ? 2 : 1);

      // Smooth lane transition damping
      playerGroup.position.x = THREE.MathUtils.damp(playerGroup.position.x, targetLaneX, 15, dt);

      // Jump physics
      if (isJumping) {
        playerY += verticalVelocity;
        verticalVelocity -= 1.2 * dt;
        if (playerY <= 0) {
          playerY = 0;
          isJumping = false;
          verticalVelocity = 0;
        }
      }

      // Slide timer
      if (isSliding) {
        slideTimer -= dt;
        playerGroup.scale.y = 0.5;
        if (slideTimer <= 0) {
          isSliding = false;
          playerGroup.scale.y = 1.0;
        }
      } else {
        playerGroup.scale.y = 1.0;
      }

      playerGroup.position.y = playerY;

      // Running bob animation
      if (!isJumping) {
        torso.position.y = 0.8 + Math.sin(Date.now() * 0.02 * speed) * 0.05;
      }

      // Move track segments
      trackSegments.forEach((seg) => {
        seg.position.z += forwardMove;
        if (seg.position.z > segmentLength) {
          seg.position.z -= totalSegments * segmentLength;
        }
      });

      // Move and check obstacles
      obstacles.forEach((obs) => {
        obs.mesh.position.z += forwardMove;

        // Collision check
        if (
          !isInvulnerable &&
          Math.abs(obs.mesh.position.z - playerZ) < 0.8 &&
          obs.lane === currentLane
        ) {
          if (obs.type === 'pillar' && !isJumping && playerY < 0.5) {
            triggerGameOver();
          } else if (obs.type === 'barricade' && !isSliding) {
            triggerGameOver();
          }
        }
      });

      // Move and check coins
      coins.forEach((coin) => {
        coin.mesh.position.z += forwardMove;
        coin.mesh.rotation.z += 5 * dt;

        // Magnet powerup pull
        if (activePowerUpsMap['magnet'] && Math.abs(coin.mesh.position.z - playerZ) < 8 && coin.lane === currentLane) {
          coin.mesh.position.x = THREE.MathUtils.damp(coin.mesh.position.x, playerGroup.position.x, 10, dt);
        }

        if (!coin.collected && Math.abs(coin.mesh.position.z - playerZ) < 0.8 && coin.lane === currentLane) {
          coin.collected = true;
          scene.remove(coin.mesh);
          coinsCollected += activePowerUpsMap['multiplier'] ? 2 : 1;
          soundEngine.playCoin();
        }
      });

      // Move and check power-ups
      powerUps.forEach((p) => {
        p.mesh.position.z += forwardMove;
        p.mesh.rotation.y += 3 * dt;

        if (!p.collected && Math.abs(p.mesh.position.z - playerZ) < 1.0 && p.lane === currentLane) {
          p.collected = true;
          scene.remove(p.mesh);
          activePowerUpsMap[p.type] = p.type === 'shield' ? 6 : p.type === 'magnet' ? 8 : p.type === 'multiplier' ? 10 : 5;
          if (p.type === 'shield') isInvulnerable = true;
          soundEngine.playPowerUp();
        }
      });

      // Update active powerups timers
      const activeList: ActivePowerUp[] = [];
      Object.keys(activePowerUpsMap).forEach((type) => {
        activePowerUpsMap[type] -= dt;
        if (activePowerUpsMap[type] <= 0) {
          delete activePowerUpsMap[type];
          if (type === 'shield') isInvulnerable = false;
        } else {
          activeList.push({
            type: type as any,
            timeLeft: activePowerUpsMap[type],
            duration: type === 'shield' ? 6 : type === 'magnet' ? 8 : type === 'multiplier' ? 10 : 5,
          });
        }
      });

      // Cleanup out of bounds
      // (Simplified: recycling handled by segment wrapping)

      // Send score update to parent HUD
      onScoreUpdate(score, distance, coinsCollected, speed, activeList);

      renderer.render(scene, camera);
    };

    const triggerGameOver = () => {
      soundEngine.playCrash();
      onGameOver(score, distance, coinsCollected);
    };

    animationFrameId = requestAnimationFrame(animate);

    // Window resize
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    gameRef.current = {
      cleanup: () => {
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('touchstart', handleTouchStart);
        window.removeEventListener('touchend', handleTouchEnd);
        window.removeEventListener('resize', handleResize);
        renderer.dispose();
        if (container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      },
    };

    return () => {
      if (gameRef.current) {
        gameRef.current.cleanup();
      }
    };
  }, [isPlaying, isPaused, currentSkin]);

  return <div ref={containerRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" />;
};
