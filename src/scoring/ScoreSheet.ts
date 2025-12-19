// ScoreSheet model - tracks all categories and scores

import type { CategoryName, ScoreSheetState } from '../types';
import { GAME_CONFIG, getAllCategories, getCategoriesBySection } from '../config/game-config';
import { calculateScore, isYahtzee } from './ScoreCalculator';
import { eventBus } from '../utils/events';

export class ScoreSheet {
  private categories: Map<CategoryName, number | null>;
  private yahtzeeCount: number;

  constructor() {
    this.categories = new Map();
    this.yahtzeeCount = 0;
    this.initializeCategories();
  }

  /**
   * Initialize all categories to null (unfilled)
   */
  private initializeCategories(): void {
    const allCategories = getAllCategories();
    allCategories.forEach((category) => {
      this.categories.set(category, null);
    });
  }

  /**
   * Fill a category with the given dice
   * Returns true if successful, false if invalid
   */
  fillCategory(category: CategoryName, dice: number[]): boolean {
    // Check if category is already filled
    if (this.categories.get(category) !== null) {
      console.error(`Category ${category} is already filled`);
      return false;
    }

    // Calculate score for this category
    let score = calculateScore(dice, category);

    // Handle Yahtzee bonus logic
    if (isYahtzee(dice)) {
      const yahtzeeCategory = this.categories.get('yahtzee');

      // If this is not the first Yahtzee and Yahtzee category is filled with non-zero
      if (category !== 'yahtzee' && yahtzeeCategory !== null && yahtzeeCategory !== undefined && yahtzeeCategory > 0) {
        // Award Yahtzee bonus
        this.yahtzeeCount++;

        eventBus.emit('bonus:achieved', {
          bonusType: 'yahtzee',
          amount: GAME_CONFIG.YAHTZEE_BONUS_VALUE,
        });

        // Yahtzee joker rule: can use Yahtzee for any category
        // If filling upper section with Yahtzee, score the 5 dice
        const upperCategories = getCategoriesBySection('upper');
        if (upperCategories.includes(category)) {
          score = dice[0] * 5; // All dice are the same, so score is value * 5
        } else {
          // For lower section, use the category's score or force it
          // Full House, Small Straight, Large Straight get their full score
          if (category === 'fullHouse') score = 25;
          else if (category === 'smallStraight') score = 30;
          else if (category === 'largeStraight') score = 40;
          else if (category === 'threeOfKind' || category === 'fourOfKind') {
            score = dice.reduce((sum, val) => sum + val, 0);
          }
          // Chance already scores correctly
        }
      } else if (category === 'yahtzee' && yahtzeeCategory === null) {
        // First Yahtzee
        this.yahtzeeCount = 1;
      }
    }

    // Fill the category
    this.categories.set(category, score);

    // Check for upper bonus
    if (getCategoriesBySection('upper').includes(category)) {
      const upperTotal = this.getUpperTotal();
      const upperBonus = this.getUpperBonus();

      // Check if we just achieved the upper bonus
      if (upperTotal >= GAME_CONFIG.UPPER_BONUS_THRESHOLD && upperBonus > 0) {
        // Find if we just crossed the threshold
        const previousTotal = upperTotal - score;
        if (previousTotal < GAME_CONFIG.UPPER_BONUS_THRESHOLD) {
          eventBus.emit('bonus:achieved', {
            bonusType: 'upper',
            amount: GAME_CONFIG.UPPER_BONUS_VALUE,
          });
        }
      }
    }

    // Emit event
    eventBus.emit('turn:scored', {
      category,
      score,
    });

    return true;
  }

  /**
   * Get score for a specific category
   * Returns null if unfilled, number if filled
   */
  getCategoryScore(category: CategoryName): number | null {
    return this.categories.get(category) ?? null;
  }

  /**
   * Check if a category is available (not yet filled)
   */
  isCategoryAvailable(category: CategoryName): boolean {
    return this.categories.get(category) === null;
  }

  /**
   * Get all available (unfilled) categories
   */
  getAvailableCategories(): CategoryName[] {
    return getAllCategories().filter((cat) => this.isCategoryAvailable(cat));
  }

  /**
   * Calculate upper section total (ones through sixes)
   */
  getUpperTotal(): number {
    const upperCategories = getCategoriesBySection('upper');
    return upperCategories.reduce((total, category) => {
      const score = this.categories.get(category);
      return total + (score ?? 0);
    }, 0);
  }

  /**
   * Calculate upper bonus (35 points if upper total >= 63)
   */
  getUpperBonus(): number {
    const upperTotal = this.getUpperTotal();
    return upperTotal >= GAME_CONFIG.UPPER_BONUS_THRESHOLD ? GAME_CONFIG.UPPER_BONUS_VALUE : 0;
  }

  /**
   * Calculate lower section total
   */
  getLowerTotal(): number {
    const lowerCategories = getCategoriesBySection('lower');
    return lowerCategories.reduce((total, category) => {
      const score = this.categories.get(category);
      return total + (score ?? 0);
    }, 0);
  }

  /**
   * Calculate total Yahtzee bonus (100 points per additional Yahtzee)
   */
  getYahtzeeBonus(): number {
    // First Yahtzee doesn't count as bonus, only additional ones
    const bonusYahtzees = Math.max(0, this.yahtzeeCount - 1);
    return bonusYahtzees * GAME_CONFIG.YAHTZEE_BONUS_VALUE;
  }

  /**
   * Calculate grand total
   */
  getGrandTotal(): number {
    return this.getUpperTotal() + this.getUpperBonus() + this.getLowerTotal() + this.getYahtzeeBonus();
  }

  /**
   * Check if all categories are filled (game over)
   */
  isComplete(): boolean {
    return this.getAvailableCategories().length === 0;
  }

  /**
   * Get the full score sheet state
   */
  getState(): ScoreSheetState {
    const categoriesObject: Record<CategoryName, number | null> = {} as any;

    getAllCategories().forEach((category) => {
      categoriesObject[category] = this.categories.get(category) ?? null;
    });

    return {
      categories: categoriesObject,
      upperTotal: this.getUpperTotal(),
      upperBonus: this.getUpperBonus(),
      lowerTotal: this.getLowerTotal(),
      yahtzeeBonus: this.getYahtzeeBonus(),
      grandTotal: this.getGrandTotal(),
    };
  }

  /**
   * Reset the score sheet (for new game)
   */
  reset(): void {
    this.initializeCategories();
    this.yahtzeeCount = 0;
  }

  /**
   * Get number of Yahtzees rolled
   */
  getYahtzeeCount(): number {
    return this.yahtzeeCount;
  }
}
