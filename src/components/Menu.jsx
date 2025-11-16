/**
 * Menu Component
 * Main menu screen with game options
 */
function Menu({ onStartGame, onCarSelect, onShowLeaderboard }) {
  return (
    <div className="w-screen h-screen flex flex-col items-center justify-center bg-dark-bg">
      {/* Neon Title */}
      <h1 className="text-6xl md:text-8xl font-bold neon-text-cyan mb-12 animate-pulse-neon">
        NEON RACER
      </h1>

      {/* Menu Buttons */}
      <div className="flex flex-col gap-6 mb-8">
        <button
          onClick={onStartGame}
          className="neon-button text-lg md:text-xl px-12 py-6"
        >
          START RACE
        </button>
        
        <button
          onClick={onCarSelect}
          className="neon-button text-lg md:text-xl px-12 py-6"
        >
          SELECT CAR
        </button>
        
        <button
          onClick={onShowLeaderboard}
          className="neon-button text-lg md:text-xl px-12 py-6"
        >
          LEADERBOARD
        </button>
      </div>

      {/* Controls Info */}
      <div className="mt-8 text-center text-gray-400 text-sm md:text-base px-4">
        <p className="mb-2">🕹️ Desktop: Arrow Keys | Space = Nitro</p>
        <p>📱 Mobile: Swipe to steer | Tap = Nitro</p>
      </div>
    </div>
  )
}

export default Menu

