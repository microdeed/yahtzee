// GameScreen - coordinates PixiJS app and UI layout

import * as PIXI from 'pixi.js';
import { DiceRenderer } from '../dice/DiceRenderer';
import { DiceTray } from '../dice/DiceTray';
import { ScoreSheet } from '../scoring/ScoreSheet';
import { ScoreSheetUI } from '../scoring/ScoreSheetUI';
import { HUD } from './HUD';
import { GAME_CONFIG } from '../config/game-config';

export class GameScreen {
  private pixiApp: PIXI.Application | null;
  private diceRenderer: DiceRenderer | null;
  private scoreSheetUI: ScoreSheetUI | null;
  private hud: HUD | null;

  constructor() {
    this.pixiApp = null;
    this.diceRenderer = null;
    this.scoreSheetUI = null;
    this.hud = null;
  }

  /**
   * Initialize the game screen
   */
  async initialize(diceTray: DiceTray, scoreSheet: ScoreSheet): Promise<void> {
    // Initialize PixiJS
    await this.initializePixiApp();

    // Initialize dice renderer
    if (this.pixiApp) {
      this.diceRenderer = new DiceRenderer(this.pixiApp, diceTray);
    }

    // Initialize score sheet UI
    const scoreSheetContainer = document.getElementById('score-sheet');
    if (scoreSheetContainer) {
      this.scoreSheetUI = new ScoreSheetUI(scoreSheetContainer, scoreSheet, diceTray);
    }

    // Initialize HUD
    const turnInfoElement = document.getElementById('turn-info');
    const messageElement = document.getElementById('message-area');
    if (turnInfoElement && messageElement) {
      this.hud = new HUD(turnInfoElement, messageElement);
    }
  }

  /**
   * Initialize PixiJS application
   */
  private async initializePixiApp(): Promise<void> {
    const canvasContainer = document.getElementById('game-canvas');
    if (!canvasContainer) {
      console.error('Canvas container not found');
      return;
    }

    // Create PixiJS application
    this.pixiApp = new PIXI.Application();

    await this.pixiApp.init({
      width: GAME_CONFIG.CANVAS_WIDTH,
      height: GAME_CONFIG.CANVAS_HEIGHT,
      backgroundColor: 0x16213e,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });

    // Add canvas to container
    canvasContainer.appendChild(this.pixiApp.canvas);

    // Make canvas responsive
    this.makeCanvasResponsive();
  }

  /**
   * Make canvas responsive
   */
  private makeCanvasResponsive(): void {
    if (!this.pixiApp) return;

    const resize = () => {
      if (!this.pixiApp) return;

      const container = document.getElementById('canvas-container');
      if (!container) return;

      const containerWidth = container.clientWidth - 40; // Padding
      const containerHeight = container.clientHeight - 40;

      const scale = Math.min(
        containerWidth / GAME_CONFIG.CANVAS_WIDTH,
        containerHeight / GAME_CONFIG.CANVAS_HEIGHT,
        1
      );

      if (this.pixiApp.canvas instanceof HTMLCanvasElement) {
        this.pixiApp.canvas.style.width = `${GAME_CONFIG.CANVAS_WIDTH * scale}px`;
        this.pixiApp.canvas.style.height = `${GAME_CONFIG.CANVAS_HEIGHT * scale}px`;
      }
    };

    window.addEventListener('resize', resize);
    resize();
  }

  /**
   * Show game over screen
   */
  showGameOverScreen(finalScore: number): void {
    const modal = document.getElementById('game-over-modal');
    const scoreElement = document.getElementById('final-score');

    if (modal && scoreElement) {
      scoreElement.textContent = `Final Score: ${finalScore}`;
      modal.classList.add('active');
    }
  }

  /**
   * Hide game over screen
   */
  hideGameOverScreen(): void {
    const modal = document.getElementById('game-over-modal');
    if (modal) {
      modal.classList.remove('active');
    }
  }

  /**
   * Get dice renderer
   */
  getDiceRenderer(): DiceRenderer | null {
    return this.diceRenderer;
  }

  /**
   * Get score sheet UI
   */
  getScoreSheetUI(): ScoreSheetUI | null {
    return this.scoreSheetUI;
  }

  /**
   * Get HUD
   */
  getHUD(): HUD | null {
    return this.hud;
  }

  /**
   * Reset the game screen
   */
  reset(): void {
    if (this.diceRenderer) {
      this.diceRenderer.reset();
    }

    if (this.scoreSheetUI) {
      this.scoreSheetUI.reset();
    }

    if (this.hud) {
      this.hud.reset();
    }

    this.hideGameOverScreen();
  }

  /**
   * Destroy the game screen
   */
  destroy(): void {
    if (this.diceRenderer) {
      this.diceRenderer.destroy();
    }

    if (this.pixiApp) {
      this.pixiApp.destroy(true);
    }
  }
}
