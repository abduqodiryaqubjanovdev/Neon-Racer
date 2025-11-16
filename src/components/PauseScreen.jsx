/**
 * PauseScreen Component
 * Overlay shown when game is paused
 */
function PauseScreen({ onResume, onQuit }) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-dark-bg/95 neon-border-cyan p-8 rounded-lg flex flex-col gap-6 items-center max-w-md w-[90%]">
        <h2 className="text-4xl md:text-5xl font-bold neon-text-cyan">
          PAUSED
        </h2>
        
        <div className="flex flex-col gap-4 w-full">
          <button onClick={onResume} className="neon-button w-full py-4">
            RESUME
          </button>
          <button onClick={onQuit} className="neon-button w-full py-4">
            QUIT
          </button>
        </div>
      </div>
    </div>
  )
}

export default PauseScreen

