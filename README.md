# Neon Racer - Futuristic Racing Game

A competitive racing game built with React + Vite, featuring neon visuals, smooth animations, and responsive design for both desktop and mobile devices.

## Features

- 🚗 **Car Selection**: Choose from 4 futuristic cars with unique stats
- 🛣️ **Endless Track**: Procedurally generated endless neon racing track
- 🎮 **Dual Controls**: Arrow keys for desktop, swipe/tap for mobile
- 🌪️ **Drifting Mechanic**: Cornering increases score multiplier (up to 3x)
- ⚡ **Nitro Boost**: Temporary speed boost with visual effects
- 🎯 **Obstacles**: Randomly generated barriers, spikes, and enemy cars
- 💰 **Collectibles**: Coins, shields, and nitro power-ups
- 📊 **Leaderboard**: Local storage saves top 10 high scores
- 🌧️ **Dynamic Weather**: Rain and fog effects for immersive gameplay
- 🎨 **Neon Visual Style**: Modern neon aesthetics with smooth animations
- 📱 **Responsive Design**: Optimized for desktop and mobile devices

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

4. Preview production build:
```bash
npm run preview
```

## How to Play

### Desktop Controls
- **Arrow Left/Right**: Steer left/right
- **Spacebar**: Activate nitro boost
- **Pause Button**: Pause the game

### Mobile Controls
- **Swipe Left/Right**: Steer left/right
- **Swipe Up or Tap**: Activate nitro boost
- **Nitro Button**: Tap the nitro button at the bottom

## Game Mechanics

### Scoring
- Base score increases with speed
- Drifting increases multiplier (up to 3x)
- Collecting coins adds bonus points
- Score = (Base Score × Multiplier) + Coin Bonuses

### Power-Ups
- **🪙 Coins**: Increase score
- **🛡️ Shields**: Protect from one collision
- **⚡ Nitro**: Recharge nitro bar

### Obstacles
- **Barriers**: Red barriers with warning stripes
- **Spikes**: Triangular spike obstacles
- **Enemy Cars**: Moving enemy vehicles

### Weather Effects
- Weather changes every 30 seconds
- Rain: Decreases visibility with raindrop effects
- Fog: Creates atmospheric fog overlay

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **TailwindCSS** - Utility-first CSS framework
- **Canvas API** - 2D rendering for game graphics

## Project Structure

```
neon-racer/
├── src/
│   ├── components/       # React components
│   │   ├── Menu.jsx      # Main menu screen
│   │   ├── CarSelection.jsx  # Car selection screen
│   │   ├── Game.jsx      # Main game component
│   │   ├── GameUI.jsx    # Heads-up display
│   │   ├── ScoreBoard.jsx    # Leaderboard
│   │   ├── PauseScreen.jsx   # Pause overlay
│   │   └── GameOverScreen.jsx # Game over screen
│   ├── hooks/            # Custom React hooks
│   │   ├── useGameLoop.js    # Game loop hook
│   │   └── useGameControls.js # Controls hook
│   ├── utils/            # Utility functions
│   │   ├── gameConfig.js     # Game configuration
│   │   └── gameUtils.js      # Helper functions
│   ├── App.jsx           # Main app component
│   ├── main.jsx          # React entry point
│   └── index.css         # Global styles with Tailwind
├── index.html            # HTML entry point
├── vite.config.js        # Vite configuration
├── tailwind.config.js    # Tailwind configuration
└── package.json          # Dependencies

```

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance

The game is optimized for 60 FPS on desktop and mobile devices. Canvas rendering is optimized with requestAnimationFrame for smooth gameplay.

## License

MIT License - Feel free to use and modify as needed.

## Credits

Built with ❤️ using React and Vite.

