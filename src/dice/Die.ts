// Single die model

import { rollDie } from '../utils/helpers';
import type { DieState } from '../types';

export class Die {
  private id: number;
  private value: number;
  private locked: boolean;

  constructor(id: number) {
    this.id = id;
    this.value = 1; // Default value
    this.locked = false;
  }

  /**
   * Roll the die (generate random value 1-6)
   * Does nothing if die is locked
   */
  roll(): void {
    if (!this.locked) {
      this.value = rollDie();
    }
  }

  /**
   * Toggle lock state
   */
  toggle(): void {
    this.locked = !this.locked;
  }

  /**
   * Lock the die
   */
  lock(): void {
    this.locked = true;
  }

  /**
   * Unlock the die
   */
  unlock(): void {
    this.locked = false;
  }

  /**
   * Set die value directly (useful for testing)
   */
  setValue(value: number): void {
    if (value >= 1 && value <= 6) {
      this.value = value;
    } else {
      console.error(`Invalid die value: ${value}. Must be 1-6.`);
    }
  }

  /**
   * Get die value
   */
  getValue(): number {
    return this.value;
  }

  /**
   * Check if die is locked
   */
  isLocked(): boolean {
    return this.locked;
  }

  /**
   * Get die ID
   */
  getId(): number {
    return this.id;
  }

  /**
   * Get die state
   */
  getState(): DieState {
    return {
      id: this.id,
      value: this.value,
      locked: this.locked,
    };
  }

  /**
   * Reset die to default state
   */
  reset(): void {
    this.value = 1;
    this.locked = false;
  }
}
