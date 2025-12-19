// Main entry point for the Yahtzee game

import './style.css';
import { GameManager } from './core/GameManager';

console.log('🎲 Classic Yahtzee - Initializing...');

/**
 * Initialize the game
 */
async function initialize(): Promise<void> {
  const app = document.querySelector('#app');
  if (!app) {
    console.error('App container not found');
    return;
  }

  try {
    // Create and initialize game manager
    const gameManager = new GameManager();
    await gameManager.initialize();

    console.log('✅ Game initialized successfully!');
    console.log('🎮 Ready to play Classic Yahtzee!');

    // Make game manager globally accessible for debugging
    (window as any).game = gameManager;
  } catch (error) {
    console.error('❌ Failed to initialize game:', error);
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize);
} else {
  initialize();
}
