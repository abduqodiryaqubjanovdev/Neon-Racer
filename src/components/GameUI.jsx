/**
 * GameUI Component
 * Displays the HUD (Heads-Up Display) during gameplay
 */
function GameUI({ score, multiplier, distance, nitroLevel, shieldActive }) {
  return (
    <div className="fixed top-0 left-0 w-full p-4 pointer-events-none z-40">
      {/* Score Display - Top Left */}
      <div className="flex flex-col gap-2 text-lg md:text-xl font-bold text-neon-cyan">
        <div className="drop-shadow-[0_0_10px_rgba(0,255,255,0.8)]">
          Score: <span>{Math.floor(score).toLocaleString()}</span>
        </div>
        <div className="drop-shadow-[0_0_10px_rgba(0,255,255,0.8)]">
          Multiplier: <span>{multiplier.toFixed(1)}x</span>
        </div>
        <div className="drop-shadow-[0_0_10px_rgba(0,255,255,0.8)]">
          Distance: <span>{Math.floor(distance)}m</span>
        </div>
      </div>

      {/* Stats - Top Right */}
      <div className="fixed top-4 right-4 flex flex-col gap-4 items-end">
        {/* Nitro Bar */}
        <div className="w-32 md:w-40 bg-black/50 border-2 border-neon-orange p-2 rounded">
          <div className="text-xs text-neon-orange text-center mb-1">NITRO</div>
          <div className="w-full h-5 bg-neon-orange/20 rounded overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-neon-orange to-orange-600 transition-all duration-100"
              style={{ width: `${Math.min(100, Math.max(0, nitroLevel))}%` }}
            >
              <div className="h-full bg-white/20 animate-pulse" />
            </div>
          </div>
        </div>

        {/* Shield Indicator */}
        {shieldActive && (
          <div className="bg-green-500/20 border-2 border-green-500 px-4 py-2 rounded text-green-400 text-sm font-bold animate-glow">
            🛡️ Shield Active
          </div>
        )}
      </div>

      {/* Mobile Nitro Button - Bottom Center */}
      <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 pointer-events-auto z-50 md:hidden">
        <button
          id="mobileNitroBtn"
          className="bg-gradient-to-br from-neon-orange to-orange-600 border-2 border-neon-orange text-white px-8 py-4 rounded-full font-bold text-lg shadow-[0_0_20px_rgba(255,170,0,0.6)] active:scale-95 transition-transform"
        >
          ⚡ NITRO
        </button>
      </div>
    </div>
  )
}

export default GameUI

