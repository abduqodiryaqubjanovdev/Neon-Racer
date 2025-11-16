/**
 * Game Utility Functions
 * Helper functions for game calculations and logic
 */
import { GAME_CONFIG } from './gameConfig'

/**
 * Check collision between two rectangles
 * @param {Object} rect1 - First rectangle with x, y, width, height
 * @param {Object} rect2 - Second rectangle with x, y, width, height
 * @returns {boolean} True if rectangles collide
 */
export function isColliding(rect1, rect2) {
  return (
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y
  )
}

/**
 * Calculate lane X position
 * @param {number} canvasWidth - Width of canvas
 * @param {number} lane - Lane index (0, 1, 2)
 * @param {number} laneWidth - Width of each lane
 * @returns {number} X position of lane center
 */
export function getLaneX(canvasWidth, lane, laneWidth) {
  const centerX = canvasWidth / 2
  const laneOffset = (lane - GAME_CONFIG.LANE_COUNT / 2 + 0.5) * laneWidth
  return centerX + laneOffset
}

/**
 * Create particles for visual effects
 * @param {number} x - X position
 * @param {number} y - Y position
 * @param {string} color - Particle color
 * @param {number} count - Number of particles
 * @returns {Array} Array of particle objects
 */
export function createParticles(x, y, color, count) {
  const particles = []
  for (let i = 0; i < count; i++) {
    particles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      life: 800,
      maxLife: 800,
      color: color,
      alpha: 1,
      size: Math.random() * 6 + 3,
    })
  }
  return particles
}

/**
 * Create explosion particles
 * @param {number} x - X position
 * @param {number} y - Y position
 * @returns {Array} Array of explosion particle objects
 */
export function createExplosion(x, y) {
  return createParticles(x, y, '#ff0000', 20)
}

// Re-export for convenience
export { GAME_CONFIG }

