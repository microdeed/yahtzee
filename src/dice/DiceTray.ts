// DiceTray - manages collection of 5 dice

import { Die } from './Die';
import type { DieState } from '../types';
import { GAME_CONFIG } from '../config/game-config';
import { eventBus } from '../utils/events';

export class DiceTray {
  private dice: Die[];

  constructor() {
    this.dice = [];
    this.initializeDice();
  }

  /**
   * Initialize 5 dice
   */
  private initializeDice(): void {
    this.dice = [];
    for (let i = 0; i < GAME_CONFIG.DICE_COUNT; i++) {
      this.dice.push(new Die(i));
    }
  }

  /**
   * Roll all unlocked dice
   */
  rollAll(): void {
    this.dice.forEach((die) => die.roll());

    // Emit event with new dice values
    eventBus.emit('dice:rolled', {
      dice: this.getValues(),
    });
  }

  /**
   * Toggle lock state of a specific die
   */
  toggleDie(index: number): void {
    if (index >= 0 && index < this.dice.length) {
      this.dice[index].toggle();

      eventBus.emit('die:toggled', {
        index,
        locked: this.dice[index].isLocked(),
      });
    } else {
      console.error(`Invalid die index: ${index}`);
    }
  }

  /**
   * Lock a specific die
   */
  lockDie(index: number): void {
    if (index >= 0 && index < this.dice.length) {
      this.dice[index].lock();
    }
  }

  /**
   * Unlock a specific die
   */
  unlockDie(index: number): void {
    if (index >= 0 && index < this.dice.length) {
      this.dice[index].unlock();
    }
  }

  /**
   * Unlock all dice
   */
  unlockAll(): void {
    this.dice.forEach((die) => die.unlock());
  }

  /**
   * Lock all dice
   */
  lockAll(): void {
    this.dice.forEach((die) => die.lock());
  }

  /**
   * Get array of dice values
   */
  getValues(): number[] {
    return this.dice.map((die) => die.getValue());
  }

  /**
   * Get array of dice states
   */
  getDiceStates(): DieState[] {
    return this.dice.map((die) => die.getState());
  }

  /**
   * Get a specific die
   */
  getDie(index: number): Die | null {
    if (index >= 0 && index < this.dice.length) {
      return this.dice[index];
    }
    return null;
  }

  /**
   * Get all dice
   */
  getAllDice(): Die[] {
    return this.dice;
  }

  /**
   * Set values for all dice (useful for testing)
   */
  setValues(values: number[]): void {
    if (values.length !== GAME_CONFIG.DICE_COUNT) {
      console.error(`Invalid values array length: ${values.length}. Expected ${GAME_CONFIG.DICE_COUNT}.`);
      return;
    }

    values.forEach((value, index) => {
      this.dice[index].setValue(value);
    });
  }

  /**
   * Check if any dice are locked
   */
  hasLockedDice(): boolean {
    return this.dice.some((die) => die.isLocked());
  }

  /**
   * Get count of locked dice
   */
  getLockedCount(): number {
    return this.dice.filter((die) => die.isLocked()).length;
  }

  /**
   * Get count of unlocked dice
   */
  getUnlockedCount(): number {
    return this.dice.filter((die) => !die.isLocked()).length;
  }

  /**
   * Reset all dice to default state
   */
  reset(): void {
    this.dice.forEach((die) => die.reset());
  }
}
