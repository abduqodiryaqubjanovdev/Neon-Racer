/**
 * Game Configuration
 * Contains all game constants and settings
 */
export const GAME_CONFIG = {
  FPS: 60,
  ROAD_WIDTH: 300,
  LANE_COUNT: 3,
  LANE_WIDTH: 100,
  BASE_SPEED: 5,
  MAX_SPEED: 15,
  NITRO_BOOST: 3,
  NITRO_DURATION: 2000, // milliseconds
  NITRO_RECHARGE_RATE: 0.05, // per frame
  NITRO_CONSUMPTION: 20, // per activation
  DRIFT_THRESHOLD: 0.5,
  DRIFT_MULTIPLIER_MAX: 3.0,
  DRIFT_DECAY_RATE: 0.01,
  COLLECTIBLE_SPAWN_RATE: 0.02,
  OBSTACLE_SPAWN_RATE: 0.03,
  WEATHER_CHANGE_INTERVAL: 30000, // 30 seconds
  OBSTACLE_TYPES: ['barrier', 'car', 'spike'],
  COLLECTIBLE_TYPES: ['coin', 'shield', 'nitro'],
}

/**
 * Weather Types
 */
export const WEATHER_TYPES = {
  CLEAR: 'clear',
  RAIN: 'rain',
  FOG: 'fog',
}

