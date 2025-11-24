import { ItemType, GameObject } from './types';

export const GAME_WIDTH = 100; // Percent
export const GAME_HEIGHT = 100; // Percent

// Hook Physics
export const HOOK_ORIGIN_Y = 120; // Pixels from top (visual origin)
export const ROTATION_SPEED = 1.0; // Decreased from 2.5 for easier aiming
export const MAX_ANGLE = 75; // Degrees
export const EXTEND_SPEED = 5; // Decreased from 8 for manageable speed
export const BASE_RETRACT_SPEED = 6; // Decreased from 10

// Item Configs
export const ITEM_CONFIGS = {
  [ItemType.GOLD_SMALL]: { radius: 20, value: 50, weight: 2, color: '#fbbf24' }, // Increased size
  [ItemType.GOLD_MEDIUM]: { radius: 35, value: 100, weight: 5, color: '#f59e0b' }, // Increased size
  [ItemType.GOLD_LARGE]: { radius: 55, value: 500, weight: 10, color: '#d97706' }, // Increased size
  [ItemType.ROCK_SMALL]: { radius: 25, value: 11, weight: 8, color: '#9ca3af' },
  [ItemType.ROCK_LARGE]: { radius: 45, value: 20, weight: 15, color: '#6b7280' },
  [ItemType.DIAMOND]: { radius: 15, value: 600, weight: 1, color: '#60a5fa' },
  [ItemType.MYSTERY_BAG]: { radius: 25, value: 0, weight: 3, color: '#ef4444' },
};

export const LEVEL_DURATION = 60; // Seconds