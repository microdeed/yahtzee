// HUD - Heads Up Display for turn info and messages

import { eventBus } from '../utils/events';

export class HUD {
  private turnInfoElement: HTMLElement;
  private messageElement: HTMLElement;
  private currentToast: HTMLElement | null;

  constructor(turnInfoElement: HTMLElement, messageElement: HTMLElement) {
    this.turnInfoElement = turnInfoElement;
    this.messageElement = messageElement;
    this.currentToast = null;

    this.setupEventListeners();
  }

  /**
   * Update turn information display
   */
  updateTurnInfo(turn: number, rolls: number): void {
    this.turnInfoElement.textContent = `Turn ${turn}/13 | Rolls: ${rolls}`;
  }

  /**
   * Show a message in the message area
   */
  showMessage(text: string): void {
    this.messageElement.textContent = text;
  }

  /**
   * Clear the message
   */
  clearMessage(): void {
    this.messageElement.textContent = '';
  }

  /**
   * Show a toast notification (floating message)
   */
  showToast(text: string, duration: number = 2000): void {
    // Remove existing toast
    if (this.currentToast) {
      this.currentToast.remove();
    }

    // Create new toast
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = text;
    document.body.appendChild(toast);

    this.currentToast = toast;

    // Show with animation
    setTimeout(() => {
      toast.classList.add('show');
    }, 10);

    // Hide and remove after duration
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        toast.remove();
        if (this.currentToast === toast) {
          this.currentToast = null;
        }
      }, 300);
    }, duration);
  }

  /**
   * Setup event listeners for game events
   */
  private setupEventListeners(): void {
    // Update turn info when turn starts
    eventBus.on('turn:start', (data) => {
      if (data) {
        this.updateTurnInfo(data.turn, data.rollsRemaining);
        this.showMessage('Roll the dice or select a category');
      }
    });

    // Update rolls remaining after each roll
    eventBus.on('dice:rolled', (data) => {
      if (data) {
        const turn = data.turn || this.extractTurnFromDisplay();
        this.updateTurnInfo(turn, data.rollsRemaining);

        if (data.rollsRemaining === 0) {
          this.showMessage('No rolls left - select a category to score');
        } else {
          this.showMessage(`${data.rollsRemaining} roll${data.rollsRemaining > 1 ? 's' : ''} remaining`);
        }
      }
    });

    // Show message when turn is scored
    eventBus.on('turn:scored', (data) => {
      if (data) {
        const categoryLabel = this.getCategoryLabel(data.category);
        this.showToast(`${categoryLabel}: ${data.score} points!`);
      }
    });

    // Show message for bonus achievements
    eventBus.on('bonus:achieved', (data) => {
      if (data) {
        const bonusText = data.bonusType === 'upper' ? 'Upper Bonus' : 'Yahtzee Bonus';
        this.showToast(`🎉 ${bonusText}: +${data.amount} points!`, 3000);
      }
    });

    // Game over message
    eventBus.on('game:over', (data) => {
      if (data) {
        this.showMessage('Game Over!');
      }
    });
  }

  /**
   * Extract turn number from current display (fallback)
   */
  private extractTurnFromDisplay(): number {
    const text = this.turnInfoElement.textContent || '';
    const match = text.match(/Turn (\d+)/);
    return match ? parseInt(match[1]) : 1;
  }

  /**
   * Get category label (simplified for toast messages)
   */
  private getCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      ones: 'Ones',
      twos: 'Twos',
      threes: 'Threes',
      fours: 'Fours',
      fives: 'Fives',
      sixes: 'Sixes',
      threeOfKind: '3 of a Kind',
      fourOfKind: '4 of a Kind',
      fullHouse: 'Full House',
      smallStraight: 'Small Straight',
      largeStraight: 'Large Straight',
      yahtzee: 'YAHTZEE',
      chance: 'Chance',
    };
    return labels[category] || category;
  }

  /**
   * Reset HUD to initial state
   */
  reset(): void {
    this.updateTurnInfo(1, 3);
    this.showMessage('Roll the dice to start!');

    if (this.currentToast) {
      this.currentToast.remove();
      this.currentToast = null;
    }
  }
}
