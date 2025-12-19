// GameManager - top-level game orchestration

import { DiceTray } from '../dice/DiceTray';
import { ScoreSheet } from '../scoring/ScoreSheet';
import { TurnManager } from './TurnManager';
import { GameScreen } from '../ui/GameScreen';
import type { CategoryName } from '../types';
import { eventBus } from '../utils/events';

export class GameManager {
  private diceTray: DiceTray;
  private scoreSheet: ScoreSheet;
  private turnManager: TurnManager;
  private gameScreen: GameScreen;
  private rollButton: HTMLButtonElement | null;
  private newGameButton: HTMLButtonElement | null;
  private isRolling: boolean;

  constructor() {
    this.diceTray = new DiceTray();
    this.scoreSheet = new ScoreSheet();
    this.turnManager = new TurnManager(this.diceTray, this.scoreSheet);
    this.gameScreen = new GameScreen();
    this.rollButton = null;
    this.newGameButton = null;
    this.isRolling = false;
  }

  /**
   * Initialize the game
   */
  async initialize(): Promise<void> {
    // Initialize game screen
    await this.gameScreen.initialize(this.diceTray, this.scoreSheet);

    // Connect dice renderer to turn manager
    const diceRenderer = this.gameScreen.getDiceRenderer();
    if (diceRenderer) {
      this.turnManager.setDiceRenderer(diceRenderer);
    }

    // Setup button handlers
    this.setupButtons();

    // Setup score sheet click handler
    const scoreSheetUI = this.gameScreen.getScoreSheetUI();
    if (scoreSheetUI) {
      scoreSheetUI.setOnCategoryClick((category) => this.handleCategoryClick(category));
    }

    // Setup event listeners
    this.setupEventListeners();

    // Start the game
    this.startNewGame();
  }

  /**
   * Setup button event handlers
   */
  private setupButtons(): void {
    // Roll button
    this.rollButton = document.getElementById('roll-btn') as HTMLButtonElement;
    if (this.rollButton) {
      this.rollButton.addEventListener('click', () => this.handleRollClick());
    }

    // New game buttons
    this.newGameButton = document.getElementById('new-game-btn') as HTMLButtonElement;
    const modalNewGameBtn = document.getElementById('modal-new-game-btn') as HTMLButtonElement;

    if (this.newGameButton) {
      this.newGameButton.addEventListener('click', () => this.startNewGame());
    }

    if (modalNewGameBtn) {
      modalNewGameBtn.addEventListener('click', () => this.startNewGame());
    }
  }

  /**
   * Setup event listeners
   */
  private setupEventListeners(): void {
    // Update button states when dice are rolled
    eventBus.on('dice:rolled', () => {
      this.updateButtonStates();
    });

    // Handle turn completion
    eventBus.on('turn:complete', () => {
      this.updateButtonStates();
    });

    // Handle game over
    eventBus.on('game:over', (data) => {
      this.handleGameOver(data?.finalScore || 0);
    });
  }

  /**
   * Handle roll button click
   */
  private async handleRollClick(): Promise<void> {
    if (this.isRolling) return;
    if (!this.turnManager.canRoll()) return;

    this.isRolling = true;
    this.updateButtonStates();

    await this.turnManager.roll();

    // Enable score sheet and dice after first roll
    const scoreSheetUI = this.gameScreen.getScoreSheetUI();
    if (scoreSheetUI) {
      scoreSheetUI.enable();
    }

    const diceRenderer = this.gameScreen.getDiceRenderer();
    if (diceRenderer) {
      diceRenderer.enable();
    }

    this.isRolling = false;
    this.updateButtonStates();
  }

  /**
   * Handle category click (scoring)
   */
  private handleCategoryClick(category: CategoryName): void {
    if (this.isRolling) return;

    const success = this.turnManager.scoreCategory(category);

    if (success) {
      // Disable score sheet and dice for next turn
      const scoreSheetUI = this.gameScreen.getScoreSheetUI();
      if (scoreSheetUI) {
        scoreSheetUI.disable();
      }

      const diceRenderer = this.gameScreen.getDiceRenderer();
      if (diceRenderer) {
        diceRenderer.disable();
      }

      this.updateButtonStates();
    }
  }

  /**
   * Update button states based on game state
   */
  private updateButtonStates(): void {
    if (!this.rollButton) return;

    const canRoll = this.turnManager.canRoll();
    const isGameOver = this.turnManager.isGameOver();

    // Roll button
    this.rollButton.disabled = !canRoll || this.isRolling || isGameOver;

    if (this.isRolling) {
      this.rollButton.textContent = 'Rolling...';
    } else if (isGameOver) {
      this.rollButton.textContent = 'Game Over';
    } else if (canRoll) {
      const rolls = this.turnManager.getRollsRemaining();
      this.rollButton.textContent = `Roll Dice (${rolls} left)`;
    } else {
      this.rollButton.textContent = 'Select Category';
    }

    // Show/hide new game button
    if (this.newGameButton) {
      this.newGameButton.style.display = isGameOver ? 'inline-block' : 'none';
    }
  }

  /**
   * Handle game over
   */
  private handleGameOver(finalScore: number): void {
    this.gameScreen.showGameOverScreen(finalScore);
    this.updateButtonStates();
  }

  /**
   * Start a new game
   */
  startNewGame(): void {
    // Reset all components
    this.diceTray.reset();
    this.scoreSheet.reset();
    this.turnManager.reset();
    this.gameScreen.reset();

    // Hide new game button
    if (this.newGameButton) {
      this.newGameButton.style.display = 'none';
    }

    // Start first turn
    this.turnManager.startTurn();

    // Disable score sheet and dice until first roll
    const scoreSheetUI = this.gameScreen.getScoreSheetUI();
    if (scoreSheetUI) {
      scoreSheetUI.disable();
    }

    const diceRenderer = this.gameScreen.getDiceRenderer();
    if (diceRenderer) {
      diceRenderer.disable();
    }

    this.updateButtonStates();

    console.log('New game started!');
  }
}
