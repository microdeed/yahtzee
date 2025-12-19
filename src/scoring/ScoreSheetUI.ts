// ScoreSheetUI - DOM rendering of score sheet

import { ScoreSheet } from './ScoreSheet';
import { DiceTray } from '../dice/DiceTray';
import { calculateScore } from './ScoreCalculator';
import type { CategoryName } from '../types';
import { CATEGORIES, getCategoriesBySection } from '../config/game-config';
import { eventBus } from '../utils/events';

export class ScoreSheetUI {
  private container: HTMLElement;
  private scoreSheet: ScoreSheet;
  private diceTray: DiceTray;
  private onCategoryClick: ((category: CategoryName) => void) | null;

  constructor(container: HTMLElement, scoreSheet: ScoreSheet, diceTray: DiceTray) {
    this.container = container;
    this.scoreSheet = scoreSheet;
    this.diceTray = diceTray;
    this.onCategoryClick = null;

    this.initialize();
    this.setupEventListeners();
  }

  /**
   * Set callback for when a category is clicked
   */
  setOnCategoryClick(callback: (category: CategoryName) => void): void {
    this.onCategoryClick = callback;
  }

  /**
   * Initialize the score sheet UI
   */
  private initialize(): void {
    this.container.innerHTML = '';
    this.container.className = 'score-sheet';

    // Create upper section
    const upperSection = this.createSection('Upper Section', getCategoriesBySection('upper'));
    this.container.appendChild(upperSection);

    // Create upper totals
    const upperTotals = this.createUpperTotals();
    this.container.appendChild(upperTotals);

    // Create lower section
    const lowerSection = this.createSection('Lower Section', getCategoriesBySection('lower'));
    this.container.appendChild(lowerSection);

    // Create lower totals
    const lowerTotals = this.createLowerTotals();
    this.container.appendChild(lowerTotals);

    // Create grand total
    const grandTotal = this.createGrandTotal();
    this.container.appendChild(grandTotal);
  }

  /**
   * Create a section (upper or lower)
   */
  private createSection(title: string, categories: CategoryName[]): HTMLElement {
    const section = document.createElement('div');
    section.className = 'score-section';

    const header = document.createElement('h3');
    header.textContent = title;
    section.appendChild(header);

    categories.forEach((category) => {
      const row = this.createCategoryRow(category);
      section.appendChild(row);
    });

    return section;
  }

  /**
   * Create a category row
   */
  private createCategoryRow(category: CategoryName): HTMLElement {
    const row = document.createElement('div');
    row.className = 'category-row';
    row.dataset.category = category;

    const label = document.createElement('span');
    label.className = 'category-label';
    label.textContent = CATEGORIES[category].label;

    const score = document.createElement('span');
    score.className = 'category-score';
    score.dataset.categoryScore = category;
    score.textContent = '-';

    row.appendChild(label);
    row.appendChild(score);

    // Add click handler
    row.addEventListener('click', () => this.handleCategoryClick(category));

    // Note: Hover handlers removed - scores are now always visible via update()

    return row;
  }

  /**
   * Create upper section totals
   */
  private createUpperTotals(): HTMLElement {
    const totals = document.createElement('div');
    totals.className = 'score-section';

    // Upper total
    const upperTotal = document.createElement('div');
    upperTotal.className = 'total-row';
    upperTotal.innerHTML = `
      <span>Upper Total</span>
      <span id="upper-total">0</span>
    `;
    totals.appendChild(upperTotal);

    // Bonus
    const bonus = document.createElement('div');
    bonus.className = 'total-row';
    bonus.innerHTML = `
      <span>Bonus (if 63+)</span>
      <span id="upper-bonus">0</span>
    `;
    totals.appendChild(bonus);

    return totals;
  }

  /**
   * Create lower section totals
   */
  private createLowerTotals(): HTMLElement {
    const totals = document.createElement('div');
    totals.className = 'score-section';

    // Lower total
    const lowerTotal = document.createElement('div');
    lowerTotal.className = 'total-row';
    lowerTotal.innerHTML = `
      <span>Lower Total</span>
      <span id="lower-total">0</span>
    `;
    totals.appendChild(lowerTotal);

    // Yahtzee bonus
    const yahtzeeBonus = document.createElement('div');
    yahtzeeBonus.className = 'total-row';
    yahtzeeBonus.innerHTML = `
      <span>Yahtzee Bonus</span>
      <span id="yahtzee-bonus">0</span>
    `;
    totals.appendChild(yahtzeeBonus);

    return totals;
  }

  /**
   * Create grand total section
   */
  private createGrandTotal(): HTMLElement {
    const grandTotal = document.createElement('div');
    grandTotal.className = 'total-row grand-total';
    grandTotal.innerHTML = `
      <span>GRAND TOTAL</span>
      <span id="grand-total">0</span>
    `;
    return grandTotal;
  }

  /**
   * Handle category click
   */
  private handleCategoryClick(category: CategoryName): void {
    if (this.scoreSheet.isCategoryAvailable(category) && this.onCategoryClick) {
      this.onCategoryClick(category);
    }
  }

  /**
   * Handle category hover (show potential score)
   */
  private handleCategoryHover(category: CategoryName): void {
    if (!this.scoreSheet.isCategoryAvailable(category)) return;

    const dice = this.diceTray.getValues();
    const potentialScore = calculateScore(dice, category);

    const scoreElement = this.container.querySelector(`[data-category-score="${category}"]`);
    if (scoreElement) {
      scoreElement.textContent = `${potentialScore}`;
      scoreElement.classList.add('score-preview');
    }
  }

  /**
   * Handle category leave (remove preview)
   */
  private handleCategoryLeave(category: CategoryName): void {
    if (!this.scoreSheet.isCategoryAvailable(category)) return;

    const scoreElement = this.container.querySelector(`[data-category-score="${category}"]`);
    if (scoreElement) {
      scoreElement.textContent = '-';
      scoreElement.classList.remove('score-preview');
    }
  }

  /**
   * Update the display to match score sheet state
   */
  update(): void {
    const state = this.scoreSheet.getState();
    const dice = this.diceTray.getValues();

    // Update category scores
    Object.entries(state.categories).forEach(([category, score]) => {
      const row = this.container.querySelector(`[data-category="${category}"]`);
      const scoreElement = this.container.querySelector(`[data-category-score="${category}"]`);

      if (row && scoreElement) {
        if (score !== null) {
          // Category is filled - show actual score
          scoreElement.textContent = score.toString();
          scoreElement.classList.remove('score-preview');
          row.classList.add('filled');
          row.classList.remove('disabled');
        } else {
          // Category is available - show potential score
          const potentialScore = calculateScore(dice, category as CategoryName);
          scoreElement.textContent = potentialScore.toString();
          scoreElement.classList.add('score-preview');
          row.classList.remove('filled');
          row.classList.remove('disabled');
        }
      }
    });

    // Update totals
    const upperTotal = document.getElementById('upper-total');
    if (upperTotal) upperTotal.textContent = state.upperTotal.toString();

    const upperBonus = document.getElementById('upper-bonus');
    if (upperBonus) {
      upperBonus.textContent = state.upperBonus.toString();
      if (state.upperBonus > 0) {
        upperBonus.parentElement?.classList.add('bonus-highlight');
      }
    }

    const lowerTotal = document.getElementById('lower-total');
    if (lowerTotal) lowerTotal.textContent = state.lowerTotal.toString();

    const yahtzeeBonus = document.getElementById('yahtzee-bonus');
    if (yahtzeeBonus) {
      yahtzeeBonus.textContent = state.yahtzeeBonus.toString();
      if (state.yahtzeeBonus > 0) {
        yahtzeeBonus.parentElement?.classList.add('bonus-highlight');
      }
    }

    const grandTotal = document.getElementById('grand-total');
    if (grandTotal) grandTotal.textContent = state.grandTotal.toString();
  }

  /**
   * Highlight a category (e.g., after scoring)
   */
  highlightCategory(category: CategoryName): void {
    const row = this.container.querySelector(`[data-category="${category}"]`);
    if (row) {
      row.classList.add('bonus-highlight');
      setTimeout(() => {
        row.classList.remove('bonus-highlight');
      }, 1000);
    }
  }

  /**
   * Setup event listeners
   */
  private setupEventListeners(): void {
    eventBus.on('turn:scored', (data) => {
      this.update();
      if (data && data.category) {
        this.highlightCategory(data.category);
      }
    });

    eventBus.on('bonus:achieved', () => {
      this.update();
    });

    eventBus.on('dice:rolled', () => {
      // Categories might need to show updated previews
      this.update();
    });
  }

  /**
   * Reset the UI
   */
  reset(): void {
    this.initialize();
    this.update();
  }

  /**
   * Enable category selection
   */
  enable(): void {
    const rows = this.container.querySelectorAll('.category-row');
    rows.forEach((row) => {
      row.classList.remove('disabled');
    });
  }

  /**
   * Disable category selection
   */
  disable(): void {
    const rows = this.container.querySelectorAll('.category-row');
    rows.forEach((row) => {
      if (!row.classList.contains('filled')) {
        row.classList.add('disabled');
      }
    });
  }
}
