import { CharacterSkin, PowerUp } from '../types';

export const INITIAL_SKINS: CharacterSkin[] = [
  {
    id: 'explorer',
    name: 'Ancient Explorer',
    description: 'Classic adventurer equipped with a fedora and leather jacket.',
    cost: 0,
    unlocked: true,
    colorMain: '#D97706', // amber
    colorSecondary: '#4B5563', // gray
    colorAccent: '#F59E0B',
    speedMultiplier: 1.0,
    coinMultiplier: 1.0,
  },
  {
    id: 'hunter',
    name: 'Jungle Hunter',
    description: 'Stealthy jungle tracker with camouflage gear and tribal markings.',
    cost: 150,
    unlocked: false,
    colorMain: '#059669', // emerald
    colorSecondary: '#1F2937',
    colorAccent: '#10B981',
    speedMultiplier: 1.05,
    coinMultiplier: 1.2,
  },
  {
    id: 'pharaoh',
    name: 'Golden Pharaoh',
    description: 'Blessed by ancient deities with glowing gold armor and relics.',
    cost: 500,
    unlocked: false,
    colorMain: '#EAB308', // gold
    colorSecondary: '#78350F',
    colorAccent: '#FEF08A',
    speedMultiplier: 1.1,
    coinMultiplier: 1.5,
  },
  {
    id: 'cyber',
    name: 'Neon Cyber Runner',
    description: 'Futuristic runner outfitted with glowing cyberpunk fiber optics.',
    cost: 1000,
    unlocked: false,
    colorMain: '#06B6D4', // cyan
    colorSecondary: '#3B82F6',
    colorAccent: '#67E8F9',
    speedMultiplier: 1.15,
    coinMultiplier: 2.0,
  },
];

export const POWER_UPS: PowerUp[] = [
  {
    id: 'magnet',
    name: 'Coin Magnet',
    type: 'magnet',
    duration: 8,
    icon: '🧲',
    color: '#3B82F6',
  },
  {
    id: 'shield',
    name: 'Temple Shield',
    type: 'shield',
    duration: 6,
    icon: '🛡️',
    color: '#10B981',
  },
  {
    id: 'multiplier',
    name: '2X Gold Multiplier',
    type: 'multiplier',
    duration: 10,
    icon: '⭐',
    color: '#F59E0B',
  },
  {
    id: 'speed',
    name: 'Boost Dash',
    type: 'speed',
    duration: 5,
    icon: '⚡',
    color: '#EC4899',
  },
];
