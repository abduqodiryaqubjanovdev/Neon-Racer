import { useState, useEffect } from 'react'
import Menu from './components/Menu'
import CarSelection from './components/CarSelection'
import Game from './components/Game'
import ScoreBoard from './components/ScoreBoard'
import PauseScreen from './components/PauseScreen'
import GameOverScreen from './components/GameOverScreen'

/**
 * Main App Component
 * Manages screen navigation and global game state
 */
function App() {
  const [currentScreen, setCurrentScreen] = useState('menu')
  const [selectedCar, setSelectedCar] = useState(() => {
    // Load saved car selection from localStorage
    const saved = localStorage.getItem('neonRacer_selectedCar')
    return saved ? parseInt(saved) : 1
  })
  const [gameState, setGameState] = useState(null)
  const [isPaused, setIsPaused] = useState(false)

  // Save car selection when it changes
  useEffect(() => {
    localStorage.setItem('neonRacer_selectedCar', selectedCar.toString())
  }, [selectedCar])

  // Handle navigation between screens
  const navigateTo = (screen) => {
    setCurrentScreen(screen)
    setIsPaused(false)
  }

  // Handle game start
  const handleStartGame = () => {
    setGameState({
      score: 0,
      distance: 0,
      multiplier: 1.0,
    })
    navigateTo('game')
  }

  // Handle game over
  const handleGameOver = (finalState) => {
    setGameState(finalState)
    navigateTo('gameOver')
  }

  // Handle pause toggle
  const handlePause = () => {
    setIsPaused(!isPaused)
  }

  // Render current screen based on state
  return (
    <div className="w-screen h-screen bg-dark-bg overflow-hidden">
      {currentScreen === 'menu' && (
        <Menu
          onStartGame={handleStartGame}
          onCarSelect={() => navigateTo('carSelect')}
          onShowLeaderboard={() => navigateTo('leaderboard')}
        />
      )}

      {currentScreen === 'carSelect' && (
        <CarSelection
          selectedCar={selectedCar}
          onSelectCar={setSelectedCar}
          onBack={() => navigateTo('menu')}
        />
      )}

      {currentScreen === 'game' && (
        <>
          <Game
            selectedCar={selectedCar}
            onGameOver={handleGameOver}
            onPause={handlePause}
            isPaused={isPaused}
          />
          {isPaused && (
            <PauseScreen
              onResume={handlePause}
              onQuit={() => navigateTo('menu')}
            />
          )}
        </>
      )}

      {currentScreen === 'gameOver' && gameState && (
        <GameOverScreen
          finalScore={gameState.score}
          finalDistance={gameState.distance}
          onMenu={() => navigateTo('menu')}
        />
      )}

      {currentScreen === 'leaderboard' && (
        <ScoreBoard onBack={() => navigateTo('menu')} />
      )}
    </div>
  )
}

export default App

