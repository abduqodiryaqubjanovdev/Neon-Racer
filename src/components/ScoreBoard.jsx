import { useEffect, useState } from 'react'

/**
 * ScoreBoard Component
 * Displays the leaderboard with top scores saved in localStorage
 */
function ScoreBoard({ onBack }) {
  const [leaderboard, setLeaderboard] = useState([])

  // Load leaderboard from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('neonRacer_leaderboard')
    if (saved) {
      try {
        const scores = JSON.parse(saved)
        // Sort by score descending
        const sorted = scores.sort((a, b) => b.score - a.score).slice(0, 10)
        setLeaderboard(sorted)
      } catch (error) {
        console.error('Error loading leaderboard:', error)
      }
    }
  }, [])

  return (
    <div className="w-screen h-screen flex flex-col items-center justify-center bg-dark-bg p-4">
      {/* Title */}
      <h1 className="text-4xl md:text-6xl font-bold neon-text-cyan mb-8">
        LEADERBOARD
      </h1>

      {/* Leaderboard List */}
      <div className="w-full max-w-2xl bg-black/50 neon-border-cyan p-4 md:p-6 rounded-lg max-h-[60vh] overflow-y-auto mb-8">
        {leaderboard.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            No scores yet. Be the first!
          </div>
        ) : (
          <div className="space-y-2">
            {leaderboard.map((entry, index) => (
              <div
                key={index}
                className={`flex justify-between items-center p-4 rounded ${
                  index === 0
                    ? 'bg-yellow-500/10 border-l-4 border-yellow-500'
                    : 'bg-neon-cyan/5 border-l-4 border-neon-cyan hover:bg-neon-cyan/10 transition-colors'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`font-bold ${
                      index === 0 ? 'text-yellow-500' : 'text-neon-cyan'
                    } min-w-[40px]`}
                  >
                    #{index + 1}
                  </span>
                  <span className="text-white">{entry.name}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-gray-400 text-sm">
                    {entry.distance}m
                  </span>
                  <span
                    className={`font-bold ${
                      index === 0 ? 'text-yellow-500' : 'text-neon-cyan'
                    } min-w-[100px] text-right`}
                  >
                    {entry.score.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Back Button */}
      <button onClick={onBack} className="neon-button px-8 py-4">
        BACK
      </button>
    </div>
  )
}

export default ScoreBoard

