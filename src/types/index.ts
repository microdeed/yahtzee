// Core type definitions for the Yahtzee game

// Dice types
export interface DieState {
  id: number;
  value: number;  // 1-6
  locked: boolean;
}

// Scoring types
export type CategoryName =
  | 'ones'
  | 'twos'
  | 'threes'
  | 'fours'
  | 'fives'
  | 'sixes'
  | 'threeOfKind'
  | 'fourOfKind'
  | 'fullHouse'
  | 'smallStraight'
  | 'largeStraight'
  | 'yahtzee'
  | 'chance';

export interface ScoreSheetState {
  categories: Record<CategoryName, number | null>;
  upperTotal: number;
  upperBonus: number;
  lowerTotal: number;
  yahtzeeBonus: number;
  grandTotal: number;
}

// Game state
export type GamePhase = 'rolling' | 'mustScore' | 'gameOver';

export interface GameState {
  currentTurn: number;       // 1-13
  rollsRemaining: number;    // 3, 2, 1, 0
  dice: DieState[];          // Array of 5 dice
  scoreSheet: ScoreSheetState;
  phase: GamePhase;
}

// Events
export interface GameEvent {
  type: string;
  data?: any;
}

export interface DiceRolledEvent extends GameEvent {
  type: 'dice:rolled';
  data: {
    dice: number[];
    rollsRemaining: number;
  };
}

export interface TurnScoredEvent extends GameEvent {
  type: 'turn:scored';
  data: {
    category: CategoryName;
    score: number;
  };
}

export interface BonusAchievedEvent extends GameEvent {
  type: 'bonus:achieved';
  data: {
    bonusType: 'upper' | 'yahtzee';
    amount: number;
  };
}

// Category configuration
export interface CategoryConfig {
  label: string;
  section: 'upper' | 'lower';
  score: number | 'sum';
  description?: string;
}
