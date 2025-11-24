export enum ItemType {
  GOLD_SMALL,
  GOLD_MEDIUM,
  GOLD_LARGE,
  ROCK_SMALL,
  ROCK_LARGE,
  DIAMOND,
  MYSTERY_BAG
}

export interface Position {
  x: number;
  y: number;
}

export interface GameObject {
  id: string;
  type: ItemType;
  position: Position;
  radius: number;
  value: number;
  weight: number; // Higher weight = slower pull speed
  visible: boolean;
  rotation: number; // Visual rotation
}

export enum HookStatus {
  IDLE,       // Swinging back and forth
  EXTENDING,  // Shooting out
  RETRACTING  // Pulling back (with or without item)
}

export interface GameState {
  score: number;
  targetScore: number;
  level: number;
  timeLeft: number;
  isPlaying: boolean;
  isGameOver: boolean;
  isLevelClear: boolean;
}