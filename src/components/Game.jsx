import { useEffect, useRef, useState, useCallback } from 'react'
import { useGameLoop } from '../hooks/useGameLoop'
import { useGameControls } from '../hooks/useGameControls'
import { CAR_TYPES } from './CarSelection'
import { GAME_CONFIG } from '../utils/gameConfig'
import { isColliding, getLaneX, createParticles, createExplosion, GAME_CONFIG as CONFIG } from '../utils/gameUtils'
import { renderFuturisticCar, renderEnemyCar, renderBarrier, renderSpike } from '../utils/carRenderer'
import { renderCoin, renderShield, renderNitro } from '../utils/collectibleRenderer'
import GameUI from './GameUI'

/**
 * Game Component
 * Main game component that handles all game logic and rendering
 */
function Game({ selectedCar, onGameOver, onPause, isPaused }) {
  const canvasRef = useRef(null)
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 })
  
  // Game state
  const gameStateRef = useRef({
    score: 0,
    distance: 0,
    multiplier: 1.0,
    currentLane: 1, // 0, 1, 2
    playerX: 0,
    targetX: 0,
    roadOffset: 0,
    speed: 0,
    nitroActive: false,
    nitroLevel: 100,
    shieldActive: false,
    shieldTime: 0,
    driftTime: 0,
    weatherType: 'clear',
    weatherIntensity: 0,
  })

  // Game objects
  const obstaclesRef = useRef([])
  const collectiblesRef = useRef([])
  const particlesRef = useRef([])

  // Get selected car properties
  const selectedCarData = CAR_TYPES[selectedCar - 1]

  // Initialize canvas size
  useEffect(() => {
    const updateCanvasSize = () => {
      setCanvasSize({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }

    updateCanvasSize()
    window.addEventListener('resize', updateCanvasSize)
    return () => window.removeEventListener('resize', updateCanvasSize)
  }, [])

  // Initialize player position
  useEffect(() => {
    if (canvasSize.width > 0 && canvasSize.height > 0) {
      const centerX = canvasSize.width / 2
      gameStateRef.current.playerX = centerX
      gameStateRef.current.targetX = centerX
    }
  }, [canvasSize])

  // Handle lane movement
  const moveLeft = useCallback(() => {
    if (gameStateRef.current.currentLane > 0) {
      gameStateRef.current.currentLane--
      const newTargetX = getLaneX(
        canvasSize.width,
        gameStateRef.current.currentLane,
        GAME_CONFIG.LANE_WIDTH
      )
      gameStateRef.current.targetX = newTargetX
    }
  }, [canvasSize.width])

  const moveRight = useCallback(() => {
    if (gameStateRef.current.currentLane < GAME_CONFIG.LANE_COUNT - 1) {
      gameStateRef.current.currentLane++
      const newTargetX = getLaneX(
        canvasSize.width,
        gameStateRef.current.currentLane,
        GAME_CONFIG.LANE_WIDTH
      )
      gameStateRef.current.targetX = newTargetX
    }
  }, [canvasSize.width])

  // Handle nitro activation
  const activateNitro = useCallback(() => {
    const state = gameStateRef.current
    if (state.nitroLevel >= GAME_CONFIG.NITRO_CONSUMPTION && !state.nitroActive) {
      state.nitroActive = true
      state.nitroLevel -= GAME_CONFIG.NITRO_CONSUMPTION

      // Create nitro particles
      for (let i = 0; i < 10; i++) {
        particlesRef.current.push({
          x: state.playerX,
          y: canvasSize.height - 150 + 100,
          vx: (Math.random() - 0.5) * 4,
          vy: Math.random() * 5 + 2,
          life: 500,
          maxLife: 500,
          color: '#ffaa00',
          alpha: 1,
          size: Math.random() * 4 + 2,
        })
      }

      // Auto-disable after duration
      setTimeout(() => {
        gameStateRef.current.nitroActive = false
      }, GAME_CONFIG.NITRO_DURATION)
    }
  }, [canvasSize.height])

  // Setup controls
  const { handleTouchStart, handleTouchEnd } = useGameControls(
    moveLeft,
    moveRight,
    activateNitro
  )

  // Setup mobile nitro button
  useEffect(() => {
    const nitroBtn = document.getElementById('mobileNitroBtn')
    if (nitroBtn) {
      nitroBtn.addEventListener('touchstart', (e) => {
        activateNitro()
        e.preventDefault()
      })
    }
  }, [activateNitro])

  // Game update function
  const update = useCallback(
    (deltaTime) => {
      const state = gameStateRef.current
      const canvasWidth = canvasSize.width
      const canvasHeight = canvasSize.height

      if (canvasWidth === 0 || canvasHeight === 0) return

      // Update player car position (smooth movement)
      const diff = state.targetX - state.playerX
      state.playerX += diff * 0.3 * selectedCarData.handling

      // Calculate speed
      const baseSpeed = GAME_CONFIG.BASE_SPEED * selectedCarData.speed
      const speedMultiplier = state.nitroActive ? GAME_CONFIG.NITRO_BOOST : 1.0
      state.speed = baseSpeed * speedMultiplier

      // Update nitro
      if (!state.nitroActive && state.nitroLevel < 100) {
        state.nitroLevel = Math.min(100, state.nitroLevel + GAME_CONFIG.NITRO_RECHARGE_RATE)
      }

      // Update shield
      if (state.shieldActive) {
        state.shieldTime -= deltaTime
        if (state.shieldTime <= 0) {
          state.shieldActive = false
        }
      }

      // Update drifting and multiplier
      const laneX = getLaneX(canvasWidth, state.currentLane, GAME_CONFIG.LANE_WIDTH)
      const driftAmount = Math.abs(state.playerX - laneX)

      if (driftAmount > GAME_CONFIG.DRIFT_THRESHOLD * 20) {
        state.driftTime += deltaTime
        const driftBonus = Math.min(state.driftTime / 1000, 2.0)
        state.multiplier = 1.0 + driftBonus
      } else {
        state.driftTime = Math.max(0, state.driftTime - deltaTime * 0.5)
        state.multiplier = Math.max(1.0, state.multiplier - GAME_CONFIG.DRIFT_DECAY_RATE)
      }

      // Update road
      state.roadOffset += state.speed
      if (state.roadOffset > 50) {
        state.roadOffset = 0
      }

      // Update obstacles
      obstaclesRef.current = obstaclesRef.current.filter((obstacle) => {
        obstacle.y += state.speed
        return obstacle.y < canvasHeight + 100
      })

      // Update collectibles
      collectiblesRef.current = collectiblesRef.current.filter((collectible) => {
        collectible.y += state.speed
        collectible.rotation += 0.1
        return collectible.y < canvasHeight + 100
      })

      // Update particles
      particlesRef.current = particlesRef.current.filter((particle) => {
        particle.x += particle.vx
        particle.y += particle.vy
        particle.life -= deltaTime
        particle.alpha = Math.max(0, particle.life / particle.maxLife)
        return particle.life > 0
      })

      // Spawn obstacles
      if (Math.random() < GAME_CONFIG.OBSTACLE_SPAWN_RATE) {
        const lane = Math.floor(Math.random() * GAME_CONFIG.LANE_COUNT)
        const x = getLaneX(canvasWidth, lane, GAME_CONFIG.LANE_WIDTH)
        obstaclesRef.current.push({
          x: x,
          y: -100,
          width: 50,
          height: 80,
          lane: lane,
          type: GAME_CONFIG.OBSTACLE_TYPES[
            Math.floor(Math.random() * GAME_CONFIG.OBSTACLE_TYPES.length)
          ],
        })
      }

      // Spawn collectibles
      if (Math.random() < GAME_CONFIG.COLLECTIBLE_SPAWN_RATE) {
        const lane = Math.floor(Math.random() * GAME_CONFIG.LANE_COUNT)
        const x = getLaneX(canvasWidth, lane, GAME_CONFIG.LANE_WIDTH)
        const collectibleTypes = ['coin', 'shield', 'nitro']
        const type = collectibleTypes[Math.random() < 0.6 ? 0 : Math.random() < 0.8 ? 1 : 2]
        collectiblesRef.current.push({
          x: x,
          y: -100,
          width: 30,
          height: 30,
          lane: lane,
          type: type,
          rotation: 0,
        })
      }

      // Update score and distance
      const baseScoreIncrease = state.speed * 0.1
      state.score += baseScoreIncrease * state.multiplier
      state.distance += state.speed * 0.1

      // Check collisions
      const playerRect = {
        x: state.playerX - 30,
        y: canvasHeight - 150,
        width: 60,
        height: 100,
      }

      // Check obstacle collisions
      for (let i = obstaclesRef.current.length - 1; i >= 0; i--) {
        const obstacle = obstaclesRef.current[i]
        const obstacleRect = {
          x: obstacle.x - obstacle.width / 2,
          y: obstacle.y - obstacle.height / 2,
          width: obstacle.width,
          height: obstacle.height,
        }

        if (isColliding(playerRect, obstacleRect)) {
          if (state.shieldActive) {
            // Shield protects from one hit
            state.shieldActive = false
            state.shieldTime = 0
            obstaclesRef.current.splice(i, 1)
            particlesRef.current.push(...createExplosion(obstacle.x, obstacle.y))
          } else {
            // Game over
            onGameOver({
              score: state.score,
              distance: state.distance,
              multiplier: state.multiplier,
            })
            return
          }
        }
      }

      // Check collectible collisions
      for (let i = collectiblesRef.current.length - 1; i >= 0; i--) {
        const collectible = collectiblesRef.current[i]
        const collectibleRect = {
          x: collectible.x - collectible.width / 2,
          y: collectible.y - collectible.height / 2,
          width: collectible.width,
          height: collectible.height,
        }

        if (isColliding(playerRect, collectibleRect)) {
          if (collectible.type === 'coin') {
            state.score += 100 * state.multiplier
            particlesRef.current.push(...createParticles(collectible.x, collectible.y, '#ffff00', 5))
          } else if (collectible.type === 'shield') {
            state.shieldActive = true
            state.shieldTime = 10000 // 10 seconds
            particlesRef.current.push(...createParticles(collectible.x, collectible.y, '#00ff00', 10))
          } else if (collectible.type === 'nitro') {
            state.nitroLevel = Math.min(100, state.nitroLevel + 30)
            particlesRef.current.push(...createParticles(collectible.x, collectible.y, '#ffaa00', 10))
          }
          collectiblesRef.current.splice(i, 1)
        }
      }
    },
    [canvasSize, selectedCarData, onGameOver]
  )

  // Render function
  const render = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const state = gameStateRef.current
    const canvasWidth = canvasSize.width
    const canvasHeight = canvasSize.height

    if (canvasWidth === 0 || canvasHeight === 0) return

    // Clear canvas
    ctx.fillStyle = '#0a0a0a'
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    // Draw background grid
    ctx.strokeStyle = '#001122'
    ctx.lineWidth = 1
    const gridSize = 50
    for (let x = 0; x < canvasWidth; x += gridSize) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, canvasHeight)
      ctx.stroke()
    }
    for (let y = 0; y < canvasHeight; y += gridSize) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(canvasWidth, y)
      ctx.stroke()
    }

    // Draw gradient horizon
    const gradient = ctx.createLinearGradient(0, 0, 0, canvasHeight)
    gradient.addColorStop(0, '#001122')
    gradient.addColorStop(1, '#0a0a0a')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    // Draw road
    const centerX = canvasWidth / 2
    const roadWidth = GAME_CONFIG.ROAD_WIDTH

    // Road surface
    ctx.fillStyle = '#1a1a2e'
    ctx.fillRect(centerX - roadWidth / 2, 0, roadWidth, canvasHeight)

    // Road edges with neon glow
    ctx.strokeStyle = '#00ffff'
    ctx.lineWidth = 3
    ctx.shadowBlur = 10
    ctx.shadowColor = '#00ffff'

    ctx.beginPath()
    ctx.moveTo(centerX - roadWidth / 2, 0)
    ctx.lineTo(centerX - roadWidth / 2, canvasHeight)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(centerX + roadWidth / 2, 0)
    ctx.lineTo(centerX + roadWidth / 2, canvasHeight)
    ctx.stroke()

    ctx.shadowBlur = 0

    // Draw lane dividers
    ctx.strokeStyle = '#444'
    ctx.lineWidth = 2
    ctx.setLineDash([20, 20])
    ctx.lineDashOffset = -state.roadOffset

    for (let i = 1; i < GAME_CONFIG.LANE_COUNT; i++) {
      const laneX = centerX + (i - GAME_CONFIG.LANE_COUNT / 2) * GAME_CONFIG.LANE_WIDTH
      ctx.beginPath()
      ctx.moveTo(laneX, 0)
      ctx.lineTo(laneX, canvasHeight)
      ctx.stroke()
    }

    ctx.setLineDash([])

    // Draw obstacles with enhanced rendering
    obstaclesRef.current.forEach((obstacle) => {
      if (obstacle.type === 'barrier') {
        renderBarrier(ctx, obstacle.x, obstacle.y, obstacle.width, obstacle.height)
      } else if (obstacle.type === 'spike') {
        renderSpike(ctx, obstacle.x, obstacle.y, obstacle.width, obstacle.height)
      } else {
        // Enemy car
        renderEnemyCar(ctx, obstacle.x, obstacle.y, obstacle.width, obstacle.height)
      }
    })

    // Draw collectibles with enhanced rendering
    collectiblesRef.current.forEach((collectible) => {
      if (collectible.type === 'coin') {
        renderCoin(ctx, collectible.x, collectible.y, collectible.width, collectible.rotation)
      } else if (collectible.type === 'shield') {
        renderShield(ctx, collectible.x, collectible.y, collectible.width, collectible.rotation)
      } else if (collectible.type === 'nitro') {
        renderNitro(ctx, collectible.x, collectible.y, collectible.width, collectible.rotation)
      }
    })

    // Draw particles
    particlesRef.current.forEach((particle) => {
      ctx.save()
      ctx.globalAlpha = particle.alpha
      ctx.fillStyle = particle.color
      ctx.shadowBlur = 10
      ctx.shadowColor = particle.color
      ctx.beginPath()
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    })

    // Draw player car with enhanced futuristic rendering
    renderFuturisticCar(
      ctx,
      state.playerX,
      canvasHeight - 150,
      60,
      100,
      selectedCarData.color,
      state.nitroActive
    )

    // Draw shield effect
    if (state.shieldActive) {
      ctx.strokeStyle = '#00ff00'
      ctx.lineWidth = 3
      ctx.shadowBlur = 30
      ctx.shadowColor = '#00ff00'
      ctx.globalAlpha = 0.5
      ctx.beginPath()
      ctx.arc(state.playerX, canvasHeight - 150, 55, 0, Math.PI * 2)
      ctx.stroke()
      ctx.globalAlpha = 1.0
    }

    // Draw weather effects
    if (state.weatherType === 'rain') {
      ctx.strokeStyle = `rgba(100, 150, 255, ${state.weatherIntensity})`
      ctx.lineWidth = 2
      for (let i = 0; i < 50; i++) {
        const x = (i * 80 + state.roadOffset) % canvasWidth
        const y = (i * 30 + state.roadOffset * 2) % canvasHeight
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x - 5, y + 20)
        ctx.stroke()
      }
    } else if (state.weatherType === 'fog') {
      const fogGradient = ctx.createRadialGradient(
        canvasWidth / 2,
        canvasHeight / 2,
        0,
        canvasWidth / 2,
        canvasHeight / 2,
        canvasHeight
      )
      fogGradient.addColorStop(0, `rgba(200, 200, 255, ${state.weatherIntensity * 0.3})`)
      fogGradient.addColorStop(1, `rgba(200, 200, 255, ${state.weatherIntensity * 0.5})`)
      ctx.fillStyle = fogGradient
      ctx.fillRect(0, 0, canvasWidth, canvasHeight)
    }
  }, [canvasSize, selectedCarData])

  // Game loop
  useGameLoop(
    (deltaTime) => {
      update(deltaTime)
      render()
    },
    isPaused,
    false
  )

  // Weather change timer
  useEffect(() => {
    const weatherInterval = setInterval(() => {
      const weathers = ['clear', 'rain', 'fog']
      gameStateRef.current.weatherType = weathers[Math.floor(Math.random() * weathers.length)]
      gameStateRef.current.weatherIntensity = Math.random() * 0.5 + 0.3
    }, GAME_CONFIG.WEATHER_CHANGE_INTERVAL)

    return () => clearInterval(weatherInterval)
  }, [])

  // State for UI updates
  const [uiState, setUiState] = useState({
    score: 0,
    multiplier: 1.0,
    distance: 0,
    nitroLevel: 100,
    shieldActive: false,
  })

  // Update UI state periodically
  useEffect(() => {
    const uiInterval = setInterval(() => {
      setUiState({
        score: gameStateRef.current.score,
        multiplier: gameStateRef.current.multiplier,
        distance: gameStateRef.current.distance,
        nitroLevel: gameStateRef.current.nitroLevel,
        shieldActive: gameStateRef.current.shieldActive,
      })
    }, 50) // Update UI 20 times per second

    return () => clearInterval(uiInterval)
  }, [])

  return (
    <div className="relative w-screen h-screen bg-dark-bg overflow-hidden">
      {/* Canvas */}
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        className="w-full h-full"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={{ touchAction: 'none' }}
      />

      {/* Game UI */}
      <GameUI
        score={uiState.score}
        multiplier={uiState.multiplier}
        distance={uiState.distance}
        nitroLevel={uiState.nitroLevel}
        shieldActive={uiState.shieldActive}
      />

      {/* Pause Button */}
      <button
        onClick={onPause}
        className="fixed top-4 right-4 md:top-4 md:right-4 bg-black/50 border-2 border-neon-cyan text-neon-cyan w-12 h-12 rounded-full text-xl font-bold hover:bg-neon-cyan/10 z-50 transition-all"
      >
        ⏸
      </button>
    </div>
  )
}

export default Game

