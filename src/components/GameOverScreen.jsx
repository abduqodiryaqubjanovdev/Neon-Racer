import { useState } from 'react'

/**
 * GameOverScreen Component
 * Shown when game ends, allows saving score to leaderboard
 */
function GameOverScreen({ finalScore, finalDistance, onMenu }) {
  const [playerName, setPlayerName] = useState('')
  const [saved, setSaved] = useState(false)

  // Save score to leaderboard
  const handleSaveScore = () => {
    const name = playerName.trim() || 'Anonymous'
    
    // Get existing leaderboard
    const savedScores = localStorage.getItem('neonRacer_leaderboard')
    let leaderboard = savedScores ? JSON.parse(savedScores) : []
    
    // Add new score
    leaderboard.push({
      name: name,
      score: Math.floor(finalScore),
      distance: Math.floor(finalDistance),
      date: new Date().toISOString(),
    })
    
    // Sort by score and keep top 10
    leaderboard.sort((a, b) => b.score - a.score)
    leaderboard = leaderboard.slice(0, 10)
    
    // Save to localStorage
    localStorage.setItem('neonRacer_leaderboard', JSON.stringify(leaderboard))
    
    setSaved(true)
    setTimeout(() => {
      onMenu()
    }, 1500)
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-dark-bg/95 neon-border-cyan p-8 rounded-lg flex flex-col gap-6 items-center max-w-md w-[90%]">
        <h2 className="text-4xl md:text-5xl font-bold neon-text-cyan">
          GAME OVER
        </h2>
        
        {/* Final Stats */}
        <div className="text-center space-y-2 text-xl text-neon-cyan">
          <div>
            Final Score: <span className="font-bold">{Math.floor(finalScore).toLocaleString()}</span>
          </div>
          <div>
            Distance: <span className="font-bold">{Math.floor(finalDistance)}m</span>
          </div>
        </div>

        {!saved ? (
          <>
            {/* Name Input */}
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSaveScore()}
              placeholder="Enter your name"
              maxLength={20}
              className="w-full bg-black/50 neon-border-cyan text-neon-cyan px-4 py-3 rounded text-center font-mono focus:outline-none focus:neon-glow-cyan"
            />

            {/* Buttons */}
            <div className="flex flex-col gap-4 w-full">
              <button
                onClick={handleSaveScore}
                className="neon-button w-full py-4"
              >
                SAVE SCORE
              </button>
              <button onClick={onMenu} className="neon-button w-full py-4">
                MAIN MENU
              </button>
            </div>
          </>
        ) : (
          <div className="text-2xl font-bold text-neon-green animate-pulse">
            Score Saved!
          </div>
        )}
      </div>
    </div>
  )
}

export default GameOverScreen

