import type { CategoryName, CategoryConfig } from '../types';

// Game constants
export const GAME_CONFIG = {
  DICE_COUNT: 5,
  MAX_ROLLS: 3,
  MAX_TURNS: 13,
  UPPER_BONUS_THRESHOLD: 63,
  UPPER_BONUS_VALUE: 35,
  YAHTZEE_BONUS_VALUE: 100,

  // UI constants
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 300,
  DICE_SIZE: 70,
  DICE_SPACING: 20,
  ANIMATION_DURATION: 500,
} as const;

// Category configurations
export const CATEGORIES: Record<CategoryName, CategoryConfig> = {
  // Upper Section
  ones: {
    label: 'Ones',
    section: 'upper',
    score: 'sum',
    description: 'Sum of all ones',
  },
  twos: {
    label: 'Twos',
    section: 'upper',
    score: 'sum',
    description: 'Sum of all twos',
  },
  threes: {
    label: 'Threes',
    section: 'upper',
    score: 'sum',
    description: 'Sum of all threes',
  },
  fours: {
    label: 'Fours',
    section: 'upper',
    score: 'sum',
    description: 'Sum of all fours',
  },
  fives: {
    label: 'Fives',
    section: 'upper',
    score: 'sum',
    description: 'Sum of all fives',
  },
  sixes: {
    label: 'Sixes',
    section: 'upper',
    score: 'sum',
    description: 'Sum of all sixes',
  },

  // Lower Section
  threeOfKind: {
    label: '3 of a Kind',
    section: 'lower',
    score: 'sum',
    description: '3 of the same dice - sum of all dice',
  },
  fourOfKind: {
    label: '4 of a Kind',
    section: 'lower',
    score: 'sum',
    description: '4 of the same dice - sum of all dice',
  },
  fullHouse: {
    label: 'Full House',
    section: 'lower',
    score: 25,
    description: '3 of one + 2 of another',
  },
  smallStraight: {
    label: 'Small Straight',
    section: 'lower',
    score: 30,
    description: '4 consecutive dice',
  },
  largeStraight: {
    label: 'Large Straight',
    section: 'lower',
    score: 40,
    description: '5 consecutive dice',
  },
  yahtzee: {
    label: 'Yahtzee',
    section: 'lower',
    score: 50,
    description: 'All 5 dice the same',
  },
  chance: {
    label: 'Chance',
    section: 'lower',
    score: 'sum',
    description: 'Sum of all dice',
  },
} as const;

// Helper function to get category names by section
export function getCategoriesBySection(section: 'upper' | 'lower'): CategoryName[] {
  return Object.entries(CATEGORIES)
    .filter(([_, config]) => config.section === section)
    .map(([name, _]) => name as CategoryName);
}

// Get all category names
export function getAllCategories(): CategoryName[] {
  return Object.keys(CATEGORIES) as CategoryName[];
}
