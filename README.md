# Yahtzee Classic

A modern browser-based implementation of the classic Yahtzee dice game built with TypeScript, PixiJS, and Vite.

## Features

- **Classic Yahtzee Gameplay**
  - 13 turns with 3 rolls per turn
  - All 13 traditional scoring categories
  - Dice locking and selection mechanics
  - Animated dice rolling with PixiJS

- **Scoring System**
  - Upper Section: Ones, Twos, Threes, Fours, Fives, Sixes
  - Upper Section Bonus: 35 points for 63+ points
  - Lower Section: 3 of a Kind, 4 of a Kind, Full House, Small Straight, Large Straight, Yahtzee, Chance
  - Yahtzee Bonus: 100 points for additional Yahtzees

- **Modern UI**
  - Responsive design with viewport-fitted layout
  - Interactive score sheet with hover effects
  - Real-time score preview for available categories
  - Cyberpunk-inspired gradient styling
  - Game over modal with final score display

- **Technical Features**
  - WebGL-accelerated rendering with PixiJS 8.0
  - Type-safe codebase with TypeScript
  - Event-driven architecture
  - Modular component design
  - Fast development with Vite HMR

## Tech Stack

- **TypeScript 5.3.3** - Type-safe JavaScript
- **PixiJS 8.0** - 2D WebGL rendering engine
- **Vite 5.0** - Fast build tool and dev server
- **HTML5 Canvas** - Game rendering

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd yahtzee2
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser to `http://localhost:5173`

## Development

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production (TypeScript + Vite)
- `npm run preview` - Preview production build locally
- `npm run changelog` - Add entry to changelog (interactive)
- `npm run changelog:release` - Release a new version with changelog

### Project Structure

```
src/
├── config/
│   └── game-config.ts          # Game constants and scoring rules
├── core/
│   ├── GameManager.ts          # Main game orchestration
│   └── TurnManager.ts          # Turn and roll management
├── dice/
│   ├── Die.ts                  # Individual die logic
│   ├── DiceTray.ts             # Collection of 5 dice
│   └── DiceRenderer.ts         # PixiJS rendering for dice
├── scoring/
│   ├── ScoreCalculator.ts      # Pure scoring functions
│   ├── ScoreSheet.ts           # Score state management
│   └── ScoreSheetUI.ts         # Score sheet UI rendering
├── types/
│   └── index.ts                # TypeScript type definitions
├── ui/
│   ├── GameScreen.ts           # Main game screen
│   └── HUD.ts                  # Header/HUD display
├── utils/
│   ├── events.ts               # Event bus system
│   └── helpers.ts              # Utility functions
└── main.ts                     # Application entry point
```

## Game Rules

### Objective
Score the most points by rolling five dice to make certain combinations. The game consists of 13 turns.

### Gameplay
1. Roll all five dice (3 rolls maximum per turn)
2. After each roll, select which dice to keep
3. Choose a scoring category after your final roll
4. Each category can only be used once per game

### Scoring Categories

**Upper Section:**
- Ones through Sixes: Sum of matching dice
- Bonus: 35 points if upper section totals 63 or more

**Lower Section:**
- Three of a Kind: Sum of all dice (must have 3 matching)
- Four of a Kind: Sum of all dice (must have 4 matching)
- Full House: 25 points (3 of one kind + 2 of another)
- Small Straight: 30 points (sequence of 4)
- Large Straight: 40 points (sequence of 5)
- Yahtzee: 50 points (all 5 dice matching)
- Chance: Sum of all dice (any combination)

**Yahtzee Bonus:**
- Score additional Yahtzees for 100 points each

## Version

Current version: **0.0.1**

See [CHANGELOG.md](CHANGELOG.md) for version history.

## License

MIT License - feel free to use this project for learning or personal projects.

## Contributing

This is a personal project, but suggestions and bug reports are welcome! Feel free to open an issue if you find any problems.
