// TurnManager - handles 3-roll turn flow

import { DiceTray } from '../dice/DiceTray';
import { ScoreSheet } from '../scoring/ScoreSheet';
import { DiceRenderer } from '../dice/DiceRenderer';
import type { CategoryName } from '../types';
import { GAME_CONFIG } from '../config/game-config';
import { eventBus } from '../utils/events';

export class TurnManager {
  private currentTurn: number;
  private rollsRemaining: number;
  private diceTray: DiceTray;
  private scoreSheet: ScoreSheet;
  private diceRenderer: DiceRenderer | null;

  constructor(diceTray: DiceTray, scoreSheet: ScoreSheet) {
    this.currentTurn = 1;
    this.rollsRemaining = GAME_CONFIG.MAX_ROLLS;
    this.diceTray = diceTray;
    this.scoreSheet = scoreSheet;
    this.diceRenderer = null;
  }

  /**
   * Set the dice renderer (called after PixiJS is initialized)
   */
  setDiceRenderer(renderer: DiceRenderer): void {
    this.diceRenderer = renderer;
  }

  /**
   * Start a new turn
   */
  startTurn(): void {
    this.rollsRemaining = GAME_CONFIG.MAX_ROLLS;
    this.diceTray.unlockAll();

    eventBus.emit('turn:start', {
      turn: this.currentTurn,
      rollsRemaining: this.rollsRemaining,
    });

    if (this.diceRenderer) {
      this.diceRenderer.updateDisplay();
    }
  }

  /**
   * Roll the dice
   * Returns true if roll was successful, false if no rolls remaining
   */
  async roll(): Promise<boolean> {
    if (this.rollsRemaining <= 0) {
      console.warn('No rolls remaining this turn');
      return false;
    }

    // Animate the roll
    if (this.diceRenderer) {
      await this.diceRenderer.animateRoll();
    }

    // Roll the dice
    this.diceTray.rollAll();

    // Decrement rolls
    this.rollsRemaining--;

    // Emit event
    eventBus.emit('dice:rolled', {
      dice: this.diceTray.getValues(),
      rollsRemaining: this.rollsRemaining,
    });

    return true;
  }

  /**
   * Score the current dice in a category
   * Advances to next turn if successful
   */
  scoreCategory(category: CategoryName): boolean {
    // Validate category is available
    if (!this.scoreSheet.isCategoryAvailable(category)) {
      console.error(`Category ${category} is not available`);
      return false;
    }

    // Get current dice values
    const dice = this.diceTray.getValues();

    // Fill the category
    const success = this.scoreSheet.fillCategory(category, dice);

    if (success) {
      // Move to next turn
      this.currentTurn++;

      eventBus.emit('turn:complete', {
        turn: this.currentTurn - 1,
        category,
      });

      // Check if game is over
      if (this.currentTurn > GAME_CONFIG.MAX_TURNS) {
        eventBus.emit('game:over', {
          finalScore: this.scoreSheet.getGrandTotal(),
        });
      } else {
        // Start next turn
        this.startTurn();
      }
    }

    return success;
  }

  /**
   * Get current turn number (1-13)
   */
  getCurrentTurn(): number {
    return this.currentTurn;
  }

  /**
   * Get rolls remaining this turn (0-3)
   */
  getRollsRemaining(): number {
    return this.rollsRemaining;
  }

  /**
   * Check if player can roll
   */
  canRoll(): boolean {
    return this.rollsRemaining > 0;
  }

  /**
   * Check if player must score (no rolls remaining)
   */
  mustScore(): boolean {
    return this.rollsRemaining === 0;
  }

  /**
   * Check if game is over
   */
  isGameOver(): boolean {
    return this.currentTurn > GAME_CONFIG.MAX_TURNS;
  }

  /**
   * Get current game phase
   */
  getPhase(): 'rolling' | 'mustScore' | 'gameOver' {
    if (this.isGameOver()) {
      return 'gameOver';
    }
    if (this.mustScore()) {
      return 'mustScore';
    }
    return 'rolling';
  }

  /**
   * Reset for new game
   */
  reset(): void {
    this.currentTurn = 1;
    this.rollsRemaining = GAME_CONFIG.MAX_ROLLS;
    this.diceTray.unlockAll();
    this.diceTray.reset();

    if (this.diceRenderer) {
      this.diceRenderer.reset();
    }
  }
}
