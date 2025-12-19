// DiceRenderer - PixiJS visualization for dice

import * as PIXI from 'pixi.js';
import { DiceTray } from './DiceTray';
import { GAME_CONFIG } from '../config/game-config';
import { eventBus } from '../utils/events';
import { easeOutCubic } from '../utils/helpers';

export class DiceRenderer {
  private app: PIXI.Application;
  private diceTray: DiceTray;
  private diceSprites: PIXI.Container[];
  private isAnimating: boolean;
  private isEnabled: boolean;

  constructor(app: PIXI.Application, diceTray: DiceTray) {
    this.app = app;
    this.diceTray = diceTray;
    this.diceSprites = [];
    this.isAnimating = false;
    this.isEnabled = false; // Start disabled

    this.initialize();
  }

  /**
   * Initialize dice sprites
   */
  private initialize(): void {
    const { DICE_COUNT, DICE_SIZE, DICE_SPACING } = GAME_CONFIG;
    const totalWidth = DICE_COUNT * DICE_SIZE + (DICE_COUNT - 1) * DICE_SPACING;
    const startX = (this.app.screen.width - totalWidth) / 2;
    const centerY = this.app.screen.height / 2;

    for (let i = 0; i < DICE_COUNT; i++) {
      const container = new PIXI.Container();
      const x = startX + i * (DICE_SIZE + DICE_SPACING) + DICE_SIZE / 2;

      container.x = x;
      container.y = centerY;
      container.eventMode = 'static';
      container.cursor = 'pointer';

      // Create die visual
      this.createDieVisual(container, 1);

      // Add click handler
      container.on('pointerdown', () => this.handleDieClick(i));

      this.diceSprites.push(container);
      this.app.stage.addChild(container);
    }

    // Listen for dice roll events
    eventBus.on('dice:rolled', () => this.updateDisplay());
    eventBus.on('die:toggled', () => this.updateDisplay());
  }

  /**
   * Create visual representation of a die using PixiJS Graphics
   */
  private createDieVisual(container: PIXI.Container, value: number): void {
    // Clear previous contents
    container.removeChildren();

    const { DICE_SIZE } = GAME_CONFIG;
    const radius = 8;

    // Die background (rounded rectangle)
    const background = new PIXI.Graphics();
    background.beginFill(0xffffff);
    background.drawRoundedRect(-DICE_SIZE / 2, -DICE_SIZE / 2, DICE_SIZE, DICE_SIZE, radius);
    background.endFill();

    // Add border
    background.lineStyle(2, 0x333333, 1);
    background.drawRoundedRect(-DICE_SIZE / 2, -DICE_SIZE / 2, DICE_SIZE, DICE_SIZE, radius);

    container.addChild(background);

    // Draw dots based on value
    this.drawDots(container, value);
  }

  /**
   * Draw dots on die based on value
   */
  private drawDots(container: PIXI.Container, value: number): void {
    const dotSize = 6;
    const offset = 18; // Distance from center

    const dotPositions: { x: number; y: number }[][] = [
      [], // 0 - not used
      [{ x: 0, y: 0 }], // 1 - center
      [
        { x: -offset, y: -offset },
        { x: offset, y: offset },
      ], // 2 - diagonal
      [
        { x: -offset, y: -offset },
        { x: 0, y: 0 },
        { x: offset, y: offset },
      ], // 3 - diagonal + center
      [
        { x: -offset, y: -offset },
        { x: offset, y: -offset },
        { x: -offset, y: offset },
        { x: offset, y: offset },
      ], // 4 - corners
      [
        { x: -offset, y: -offset },
        { x: offset, y: -offset },
        { x: 0, y: 0 },
        { x: -offset, y: offset },
        { x: offset, y: offset },
      ], // 5 - corners + center
      [
        { x: -offset, y: -offset },
        { x: offset, y: -offset },
        { x: -offset, y: 0 },
        { x: offset, y: 0 },
        { x: -offset, y: offset },
        { x: offset, y: offset },
      ], // 6 - two columns
    ];

    const positions = dotPositions[value] || [];

    positions.forEach((pos) => {
      const dot = new PIXI.Graphics();
      dot.beginFill(0x333333);
      dot.drawCircle(pos.x, pos.y, dotSize);
      dot.endFill();
      container.addChild(dot);
    });
  }

  /**
   * Handle die click (toggle lock)
   */
  private handleDieClick(index: number): void {
    if (this.isAnimating) return;
    if (!this.isEnabled) return; // Prevent locking before first roll
    this.diceTray.toggleDie(index);
  }

  /**
   * Update display to match current dice state
   */
  updateDisplay(): void {
    const diceStates = this.diceTray.getDiceStates();

    diceStates.forEach((state, index) => {
      const container = this.diceSprites[index];

      // Update die value visual
      this.createDieVisual(container, state.value);

      // Update locked state visual
      if (state.locked) {
        container.alpha = 0.7;
        // Add lock indicator
        const lockBg = new PIXI.Graphics();
        lockBg.beginFill(0x667eea, 0.3);
        lockBg.drawRoundedRect(
          -GAME_CONFIG.DICE_SIZE / 2,
          -GAME_CONFIG.DICE_SIZE / 2,
          GAME_CONFIG.DICE_SIZE,
          GAME_CONFIG.DICE_SIZE,
          8
        );
        lockBg.endFill();
        container.addChildAt(lockBg, 1);

        // Add border highlight
        const border = new PIXI.Graphics();
        border.lineStyle(3, 0x667eea, 1);
        border.drawRoundedRect(
          -GAME_CONFIG.DICE_SIZE / 2,
          -GAME_CONFIG.DICE_SIZE / 2,
          GAME_CONFIG.DICE_SIZE,
          GAME_CONFIG.DICE_SIZE,
          8
        );
        container.addChild(border);
      } else {
        container.alpha = 1;
      }
    });
  }

  /**
   * Animate dice roll
   */
  async animateRoll(): Promise<void> {
    if (this.isAnimating) return;

    this.isAnimating = true;
    const duration = GAME_CONFIG.ANIMATION_DURATION;
    const startTime = Date.now();

    // Get dice that will be rolled (unlocked ones)
    const diceStates = this.diceTray.getDiceStates();
    const rollingIndices = diceStates.map((state, i) => (!state.locked ? i : -1)).filter((i) => i >= 0);

    // Animation loop
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutCubic(progress);

      rollingIndices.forEach((index) => {
        const container = this.diceSprites[index];

        // Rotation animation
        container.rotation = eased * Math.PI * 2;

        // Scale animation (bounce)
        const scale = 1 + Math.sin(progress * Math.PI) * 0.2;
        container.scale.set(scale);

        // Show random values during animation
        if (Math.random() > 0.7) {
          const randomValue = Math.floor(Math.random() * 6) + 1;
          this.createDieVisual(container, randomValue);
        }
      });

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        // Animation complete - reset transforms and show final values
        rollingIndices.forEach((index) => {
          const container = this.diceSprites[index];
          container.rotation = 0;
          container.scale.set(1);
        });

        this.updateDisplay();
        this.isAnimating = false;
      }
    };

    // Start animation
    requestAnimationFrame(animate);

    // Return promise that resolves when animation is done
    return new Promise((resolve) => {
      setTimeout(resolve, duration);
    });
  }

  /**
   * Highlight dice that are not locked
   */
  highlightUnlocked(): void {
    const diceStates = this.diceTray.getDiceStates();

    diceStates.forEach((state, index) => {
      const container = this.diceSprites[index];
      if (!state.locked) {
        // Add subtle glow
        container.filters = [new PIXI.BlurFilter(2, 4)];
        container.alpha = 1;
      }
    });

    // Remove filters after a moment
    setTimeout(() => {
      this.diceSprites.forEach((container) => {
        container.filters = [];
      });
    }, 500);
  }

  /**
   * Reset all dice visuals
   */
  reset(): void {
    this.diceSprites.forEach((container, index) => {
      container.rotation = 0;
      container.scale.set(1);
      container.alpha = 1;
      container.filters = [];
      this.createDieVisual(container, 1);
    });
    this.isEnabled = false; // Disable dice after reset
  }

  /**
   * Enable dice interaction (allow locking/unlocking)
   */
  enable(): void {
    this.isEnabled = true;
    // Update cursor to show dice are clickable
    this.diceSprites.forEach((container) => {
      container.cursor = 'pointer';
    });
  }

  /**
   * Disable dice interaction (prevent locking/unlocking)
   */
  disable(): void {
    this.isEnabled = false;
    // Update cursor to show dice are not clickable
    this.diceSprites.forEach((container) => {
      container.cursor = 'default';
    });
  }

  /**
   * Destroy renderer and clean up
   */
  destroy(): void {
    this.diceSprites.forEach((container) => {
      container.destroy({ children: true });
    });
    this.diceSprites = [];
  }
}
