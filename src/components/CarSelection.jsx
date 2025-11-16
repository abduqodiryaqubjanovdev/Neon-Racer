/**
 * CarSelection Component
 * Displays available cars for selection
 */

// Car types configuration
const CAR_TYPES = [
  {
    id: 1,
    name: 'Neon Flash',
    color: '#00ffff',
    speed: 1.0,
    handling: 1.0,
  },
  {
    id: 2,
    name: 'Cyber Blaze',
    color: '#ff00ff',
    speed: 1.2,
    handling: 0.9,
  },
  {
    id: 3,
    name: 'Quantum Rush',
    color: '#ffff00',
    speed: 0.9,
    handling: 1.2,
  },
  {
    id: 4,
    name: 'Plasma Drift',
    color: '#00ff00',
    speed: 1.1,
    handling: 1.1,
  },
]

function CarSelection({ selectedCar, onSelectCar, onBack }) {
  return (
    <div className="w-screen h-screen flex flex-col items-center justify-center bg-dark-bg p-4">
      {/* Title */}
      <h1 className="text-4xl md:text-6xl font-bold neon-text-cyan mb-8">
        SELECT YOUR CAR
      </h1>

      {/* Car Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-4xl w-full mb-8 px-4">
        {CAR_TYPES.map((car) => (
          <button
            key={car.id}
            onClick={() => onSelectCar(car.id)}
            className={`p-4 rounded-lg transition-all duration-300 ${
              selectedCar === car.id
                ? 'neon-border-pink neon-glow-pink bg-neon-pink/10 scale-105'
                : 'neon-border-cyan bg-neon-cyan/5 hover:bg-neon-cyan/10 hover:scale-105'
            }`}
          >
            {/* Car Preview */}
            <div
              className="w-full h-24 md:h-32 mb-3 rounded"
              style={{
                background: `linear-gradient(135deg, ${car.color}22, ${car.color}44)`,
              }}
            >
              {/* Simple car representation */}
              <div
                className="w-full h-full flex items-center justify-center text-4xl"
                style={{ color: car.color }}
              >
                🚗
              </div>
            </div>

            {/* Car Name */}
            <div
              className="font-bold text-lg mb-2"
              style={{ color: car.color }}
            >
              {car.name}
            </div>

            {/* Car Stats */}
            <div className="text-xs text-gray-400 space-y-1">
              <div>Speed: {car.speed}x</div>
              <div>Handling: {car.handling}x</div>
            </div>
          </button>
        ))}
      </div>

      {/* Back Button */}
      <button onClick={onBack} className="neon-button px-8 py-4">
        BACK
      </button>
    </div>
  )
}

export { CAR_TYPES }
export default CarSelection

