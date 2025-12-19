// Core scoring logic for Yahtzee
// All functions are pure - no side effects

import type { CategoryName } from '../types';

/**
 * Count occurrences of each die value (1-6)
 * Returns array where index represents die value, value represents count
 * Example: [0, 2, 1, 3, 0, 0, 1] means 2 ones, 1 two, 3 threes, 0 fours, 0 fives, 1 six
 */
export function getDiceCounts(dice: number[]): number[] {
  const counts = [0, 0, 0, 0, 0, 0, 0]; // index 0 unused, 1-6 for die values
  dice.forEach((value) => {
    if (value >= 1 && value <= 6) {
      counts[value]++;
    }
  });
  return counts;
}

/**
 * Sum all dice values
 */
export function sumDice(dice: number[]): number {
  return dice.reduce((sum, value) => sum + value, 0);
}

/**
 * Calculate score for upper section (ones, twos, threes, fours, fives, sixes)
 * Returns sum of all matching dice
 */
export function calculateUpperSection(dice: number[], target: number): number {
  return dice.filter((value) => value === target).reduce((sum, value) => sum + value, 0);
}

/**
 * Check if dice contain 3 or more of the same value
 */
export function isThreeOfKind(dice: number[]): boolean {
  const counts = getDiceCounts(dice);
  return Math.max(...counts) >= 3;
}

/**
 * Check if dice contain 4 or more of the same value
 */
export function isFourOfKind(dice: number[]): boolean {
  const counts = getDiceCounts(dice);
  return Math.max(...counts) >= 4;
}

/**
 * Check if dice form a full house (3 of one kind + 2 of another)
 */
export function isFullHouse(dice: number[]): boolean {
  const counts = getDiceCounts(dice);
  const nonZeroCounts = counts.filter((count) => count > 0).sort((a, b) => a - b);

  // Full house requires exactly 2 different values: one appears 2 times, other appears 3 times
  return nonZeroCounts.length === 2 && nonZeroCounts[0] === 2 && nonZeroCounts[1] === 3;
}

/**
 * Check if dice contain a small straight (4 consecutive)
 * Valid patterns: 1234, 2345, 3456
 */
export function isSmallStraight(dice: number[]): boolean {
  const unique = Array.from(new Set(dice)).sort((a, b) => a - b);

  // Check for 4 consecutive numbers
  const patterns = [
    [1, 2, 3, 4],
    [2, 3, 4, 5],
    [3, 4, 5, 6],
  ];

  return patterns.some((pattern) => pattern.every((num) => unique.includes(num)));
}

/**
 * Check if dice contain a large straight (5 consecutive)
 * Valid patterns: 12345, 23456
 */
export function isLargeStraight(dice: number[]): boolean {
  const sorted = [...dice].sort((a, b) => a - b).join('');
  return sorted === '12345' || sorted === '23456';
}

/**
 * Check if all 5 dice are the same (Yahtzee!)
 */
export function isYahtzee(dice: number[]): boolean {
  if (dice.length !== 5) return false;
  return dice.every((value) => value === dice[0]);
}

/**
 * Calculate score for a specific category given the dice values
 * Returns 0 if the dice don't meet the category requirements
 *
 * @param dice - Array of 5 dice values (1-6)
 * @param category - The category to score
 * @returns The score for this category (0 if invalid)
 */
export function calculateScore(dice: number[], category: CategoryName): number {
  if (dice.length !== 5) {
    console.error('Invalid dice array: must have exactly 5 dice');
    return 0;
  }

  // Validate all dice are 1-6
  if (dice.some((value) => value < 1 || value > 6)) {
    console.error('Invalid dice values: all dice must be 1-6');
    return 0;
  }

  switch (category) {
    // Upper section - sum of matching dice
    case 'ones':
      return calculateUpperSection(dice, 1);
    case 'twos':
      return calculateUpperSection(dice, 2);
    case 'threes':
      return calculateUpperSection(dice, 3);
    case 'fours':
      return calculateUpperSection(dice, 4);
    case 'fives':
      return calculateUpperSection(dice, 5);
    case 'sixes':
      return calculateUpperSection(dice, 6);

    // Lower section - specific combos
    case 'threeOfKind':
      return isThreeOfKind(dice) ? sumDice(dice) : 0;

    case 'fourOfKind':
      return isFourOfKind(dice) ? sumDice(dice) : 0;

    case 'fullHouse':
      return isFullHouse(dice) ? 25 : 0;

    case 'smallStraight':
      return isSmallStraight(dice) ? 30 : 0;

    case 'largeStraight':
      return isLargeStraight(dice) ? 40 : 0;

    case 'yahtzee':
      return isYahtzee(dice) ? 50 : 0;

    case 'chance':
      // Chance always scores - sum of all dice
      return sumDice(dice);

    default:
      console.error(`Unknown category: ${category}`);
      return 0;
  }
}

/**
 * Get a description of what the category requires
 */
export function getCategoryDescription(category: CategoryName): string {
  const descriptions: Record<CategoryName, string> = {
    ones: 'Sum of all ones',
    twos: 'Sum of all twos',
    threes: 'Sum of all threes',
    fours: 'Sum of all fours',
    fives: 'Sum of all fives',
    sixes: 'Sum of all sixes',
    threeOfKind: '3 of the same - sum all dice',
    fourOfKind: '4 of the same - sum all dice',
    fullHouse: '3 of one + 2 of another = 25 pts',
    smallStraight: '4 consecutive dice = 30 pts',
    largeStraight: '5 consecutive dice = 40 pts',
    yahtzee: 'All 5 the same = 50 pts',
    chance: 'Any combination - sum all dice',
  };

  return descriptions[category] || 'Unknown category';
}

/**
 * Validate if dice can be scored in a category (for Yahtzee bonus joker rules)
 * Returns true if the dice meet the requirements for this category
 */
export function canScoreInCategory(dice: number[], category: CategoryName): boolean {
  return calculateScore(dice, category) > 0 || category === 'chance';
}
