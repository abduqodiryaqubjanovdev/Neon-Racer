/**
 * Car Renderer Utility
 * Renders stylized 2D futuristic cars with neon effects
 */

/**
 * Render a futuristic car with neon styling
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {number} x - X position (center)
 * @param {number} y - Y position (center)
 * @param {number} width - Car width
 * @param {number} height - Car height
 * @param {string} color - Primary car color (hex)
 * @param {boolean} nitroActive - Whether nitro is active
 */
export function renderFuturisticCar(ctx, x, y, width, height, color, nitroActive = false) {
  const halfWidth = width / 2
  const halfHeight = height / 2

  ctx.save()
  ctx.translate(x, y)

  // Parse color to RGB for glow effects
  const rgb = hexToRgb(color)

  // Car body shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
  ctx.beginPath()
  drawCarBody(ctx, halfWidth, halfHeight, 2, 2)
  ctx.fill()

  // Car body gradient
  const bodyGradient = ctx.createLinearGradient(
    -halfWidth,
    -halfHeight,
    -halfWidth,
    halfHeight
  )
  bodyGradient.addColorStop(0, lightenColor(color, 30))
  bodyGradient.addColorStop(0.5, color)
  bodyGradient.addColorStop(1, darkenColor(color, 20))

  ctx.fillStyle = bodyGradient
  ctx.shadowBlur = 20
  ctx.shadowColor = color

  // Main car body
  ctx.beginPath()
  drawCarBody(ctx, halfWidth, halfHeight)
  ctx.fill()

  // Neon outline
  ctx.strokeStyle = color
  ctx.lineWidth = 3
  ctx.shadowBlur = 15
  ctx.shadowColor = color
  ctx.beginPath()
  drawCarBody(ctx, halfWidth, halfHeight)
  ctx.stroke()

  // Inner glow lines
  ctx.strokeStyle = lightenColor(color, 50)
  ctx.lineWidth = 1.5
  ctx.shadowBlur = 10
  ctx.beginPath()
  drawCarBody(ctx, halfWidth * 0.85, halfHeight * 0.85)
  ctx.stroke()

  // Windows (tinted)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)'
  ctx.beginPath()
  // Front window
  ctx.moveTo(-halfWidth * 0.3, -halfHeight * 0.7)
  ctx.quadraticCurveTo(0, -halfHeight * 0.4, halfWidth * 0.3, -halfHeight * 0.7)
  ctx.lineTo(halfWidth * 0.2, -halfHeight * 0.5)
  ctx.quadraticCurveTo(0, -halfHeight * 0.3, -halfWidth * 0.2, -halfHeight * 0.5)
  ctx.closePath()
  ctx.fill()

  // Back window
  ctx.beginPath()
  ctx.moveTo(-halfWidth * 0.3, halfHeight * 0.7)
  ctx.quadraticCurveTo(0, halfHeight * 0.4, halfWidth * 0.3, halfHeight * 0.7)
  ctx.lineTo(halfWidth * 0.2, halfHeight * 0.5)
  ctx.quadraticCurveTo(0, halfHeight * 0.3, -halfWidth * 0.2, halfHeight * 0.5)
  ctx.closePath()
  ctx.fill()

  // Window highlights
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(-halfWidth * 0.2, -halfHeight * 0.6)
  ctx.lineTo(0, -halfHeight * 0.35)
  ctx.stroke()

  // Side details/trim
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.shadowBlur = 8
  // Side accent line
  ctx.beginPath()
  ctx.moveTo(-halfWidth * 0.6, -halfHeight * 0.3)
  ctx.quadraticCurveTo(0, 0, halfWidth * 0.6, -halfHeight * 0.3)
  ctx.stroke()

  // Wheels
  const wheelRadius = height * 0.15
  const wheelY = halfHeight * 0.7

  // Left front wheel
  drawWheel(ctx, -halfWidth * 0.5, -wheelY, wheelRadius, color)
  // Right front wheel
  drawWheel(ctx, halfWidth * 0.5, -wheelY, wheelRadius, color)
  // Left back wheel
  drawWheel(ctx, -halfWidth * 0.5, wheelY, wheelRadius, color)
  // Right back wheel
  drawWheel(ctx, halfWidth * 0.5, wheelY, wheelRadius, color)

  // Neon exhaust/nitro flames
  if (nitroActive) {
    drawNitroFlame(ctx, 0, halfHeight, halfWidth * 0.3, color)
  }

  // Headlights
  ctx.fillStyle = '#ffffff'
  ctx.shadowBlur = 20
  ctx.shadowColor = '#ffffff'
  ctx.beginPath()
  ctx.arc(-halfWidth * 0.7, -halfHeight * 0.9, 8, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(halfWidth * 0.7, -halfHeight * 0.9, 8, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

/**
 * Draw car body shape with smooth curves
 */
function drawCarBody(ctx, halfWidth, halfHeight, offsetX = 0, offsetY = 0) {
  const w = halfWidth - Math.abs(offsetX)
  const h = halfHeight - Math.abs(offsetY)

  ctx.moveTo(-w * 0.8, -h * 0.9)
  // Front curve
  ctx.quadraticCurveTo(-w * 0.4, -h, 0, -h * 0.95)
  ctx.quadraticCurveTo(w * 0.4, -h, w * 0.8, -h * 0.9)
  // Right side
  ctx.lineTo(w, -h * 0.7)
  ctx.quadraticCurveTo(w, 0, w * 0.9, h * 0.3)
  // Back curve
  ctx.quadraticCurveTo(w * 0.5, h, 0, h * 0.95)
  ctx.quadraticCurveTo(-w * 0.5, h, -w * 0.9, h * 0.3)
  // Left side
  ctx.quadraticCurveTo(-w, 0, -w, -h * 0.7)
  ctx.closePath()
}

/**
 * Draw a wheel with neon rim
 */
function drawWheel(ctx, x, y, radius, carColor) {
  ctx.save()
  ctx.translate(x, y)

  // Wheel shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
  ctx.beginPath()
  ctx.arc(1, 1, radius, 0, Math.PI * 2)
  ctx.fill()

  // Wheel body
  ctx.fillStyle = '#222'
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, Math.PI * 2)
  ctx.fill()

  // Neon rim
  ctx.strokeStyle = carColor
  ctx.lineWidth = 2
  ctx.shadowBlur = 10
  ctx.shadowColor = carColor
  ctx.beginPath()
  ctx.arc(0, 0, radius * 0.9, 0, Math.PI * 2)
  ctx.stroke()

  // Wheel spokes
  ctx.strokeStyle = '#444'
  ctx.lineWidth = 1.5
  ctx.shadowBlur = 0
  for (let i = 0; i < 6; i++) {
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(
      Math.cos((i * Math.PI) / 3) * radius * 0.7,
      Math.sin((i * Math.PI) / 3) * radius * 0.7
    )
    ctx.stroke()
  }

  // Center hub
  ctx.fillStyle = carColor
  ctx.shadowBlur = 8
  ctx.shadowColor = carColor
  ctx.beginPath()
  ctx.arc(0, 0, radius * 0.3, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

/**
 * Draw nitro flame effect
 */
function drawNitroFlame(ctx, x, y, width, carColor) {
  const flameColors = ['#ffaa00', '#ff6600', '#ff0000', '#ffffff']
  const numFlames = 5

  for (let i = 0; i < numFlames; i++) {
    const offsetX = (Math.random() - 0.5) * width * 0.8
    const flameHeight = 20 + Math.random() * 15
    const flameWidth = 8 + Math.random() * 6

    const gradient = ctx.createLinearGradient(x + offsetX, y, x + offsetX, y + flameHeight)
    gradient.addColorStop(0, flameColors[i % flameColors.length])
    gradient.addColorStop(0.5, '#ff6600')
    gradient.addColorStop(1, 'rgba(255, 102, 0, 0)')

    ctx.fillStyle = gradient
    ctx.shadowBlur = 25
    ctx.shadowColor = '#ffaa00'

    ctx.beginPath()
    ctx.moveTo(x + offsetX - flameWidth / 2, y)
    ctx.quadraticCurveTo(x + offsetX, y + flameHeight * 0.7, x + offsetX + flameWidth / 2, y)
    ctx.quadraticCurveTo(x + offsetX, y + flameHeight, x + offsetX - flameWidth / 2, y)
    ctx.closePath()
    ctx.fill()
  }
}

/**
 * Helper: Convert hex to RGB
 */
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 255, b: 255 }
}

/**
 * Helper: Lighten color
 */
function lightenColor(hex, percent) {
  const rgb = hexToRgb(hex)
  const r = Math.min(255, rgb.r + (255 - rgb.r) * (percent / 100))
  const g = Math.min(255, rgb.g + (255 - rgb.g) * (percent / 100))
  const b = Math.min(255, rgb.b + (255 - rgb.b) * (percent / 100))
  return `rgb(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)})`
}

/**
 * Helper: Darken color
 */
function darkenColor(hex, percent) {
  const rgb = hexToRgb(hex)
  const r = Math.max(0, rgb.r * (1 - percent / 100))
  const g = Math.max(0, rgb.g * (1 - percent / 100))
  const b = Math.max(0, rgb.b * (1 - percent / 100))
  return `rgb(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)})`
}

/**
 * Render an enemy car obstacle
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {number} x - X position (center)
 * @param {number} y - Y position (center)
 * @param {number} width - Car width
 * @param {number} height - Car height
 */
export function renderEnemyCar(ctx, x, y, width, height) {
  const halfWidth = width / 2
  const halfHeight = height / 2
  const color = '#ff0066' // Enemy car color

  ctx.save()
  ctx.translate(x, y)

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
  ctx.beginPath()
  drawCarBody(ctx, halfWidth, halfHeight, 2, 2)
  ctx.fill()

  // Body gradient
  const bodyGradient = ctx.createLinearGradient(
    -halfWidth,
    -halfHeight,
    -halfWidth,
    halfHeight
  )
  bodyGradient.addColorStop(0, '#ff3399')
  bodyGradient.addColorStop(0.5, color)
  bodyGradient.addColorStop(1, '#cc0055')

  ctx.fillStyle = bodyGradient
  ctx.shadowBlur = 15
  ctx.shadowColor = color

  ctx.beginPath()
  drawCarBody(ctx, halfWidth, halfHeight)
  ctx.fill()

  // Neon outline
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.shadowBlur = 10
  ctx.shadowColor = color
  ctx.beginPath()
  drawCarBody(ctx, halfWidth, halfHeight)
  ctx.stroke()

  // Windows
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
  ctx.beginPath()
  ctx.moveTo(-halfWidth * 0.3, -halfHeight * 0.7)
  ctx.quadraticCurveTo(0, -halfHeight * 0.4, halfWidth * 0.3, -halfHeight * 0.7)
  ctx.lineTo(halfWidth * 0.2, -halfHeight * 0.5)
  ctx.quadraticCurveTo(0, -halfHeight * 0.3, -halfWidth * 0.2, -halfHeight * 0.5)
  ctx.closePath()
  ctx.fill()

  ctx.beginPath()
  ctx.moveTo(-halfWidth * 0.3, halfHeight * 0.7)
  ctx.quadraticCurveTo(0, halfHeight * 0.4, halfWidth * 0.3, halfHeight * 0.7)
  ctx.lineTo(halfWidth * 0.2, halfHeight * 0.5)
  ctx.quadraticCurveTo(0, halfHeight * 0.3, -halfWidth * 0.2, halfHeight * 0.5)
  ctx.closePath()
  ctx.fill()

  // Wheels
  const wheelRadius = height * 0.12
  drawWheel(ctx, -halfWidth * 0.5, -halfHeight * 0.7, wheelRadius, color)
  drawWheel(ctx, halfWidth * 0.5, -halfHeight * 0.7, wheelRadius, color)
  drawWheel(ctx, -halfWidth * 0.5, halfHeight * 0.7, wheelRadius, color)
  drawWheel(ctx, halfWidth * 0.5, halfHeight * 0.7, wheelRadius, color)

  // Threatening detail - red glow
  ctx.fillStyle = 'rgba(255, 0, 0, 0.3)'
  ctx.shadowBlur = 20
  ctx.shadowColor = '#ff0000'
  ctx.beginPath()
  ctx.arc(0, -halfHeight * 0.2, halfWidth * 0.4, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

/**
 * Render a barrier obstacle
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {number} x - X position (center)
 * @param {number} y - Y position (center)
 * @param {number} width - Barrier width
 * @param {number} height - Barrier height
 */
export function renderBarrier(ctx, x, y, width, height) {
  const halfWidth = width / 2
  const halfHeight = height / 2

  ctx.save()
  ctx.translate(x, y)

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
  ctx.fillRect(-halfWidth / 2 + 1, -halfHeight / 2 + 1, width, height)

  // Main body gradient
  const barrierGradient = ctx.createLinearGradient(0, -halfHeight, 0, halfHeight)
  barrierGradient.addColorStop(0, '#ff6666')
  barrierGradient.addColorStop(0.5, '#ff4444')
  barrierGradient.addColorStop(1, '#cc3333')

  ctx.fillStyle = barrierGradient
  ctx.shadowBlur = 15
  ctx.shadowColor = '#ff4444'
  ctx.fillRect(-halfWidth / 2, -halfHeight / 2, width, height)

  // Warning stripes
  ctx.fillStyle = '#ffff00'
  ctx.shadowBlur = 10
  ctx.shadowColor = '#ffff00'
  for (let i = 0; i < height; i += 10) {
    ctx.fillRect(-halfWidth / 2, -halfHeight / 2 + i, width, 5)
  }

  // Neon border
  ctx.strokeStyle = '#ff4444'
  ctx.lineWidth = 3
  ctx.shadowBlur = 12
  ctx.shadowColor = '#ff4444'
  ctx.strokeRect(-halfWidth / 2, -halfHeight / 2, width, height)

  // Warning symbol
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 20px Arial'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.shadowBlur = 5
  ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'
  ctx.fillText('⚠', 0, 0)

  ctx.restore()
}

/**
 * Render a spike obstacle
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {number} x - X position (center)
 * @param {number} y - Y position (center)
 * @param {number} width - Spike width
 * @param {number} height - Spike height
 */
export function renderSpike(ctx, x, y, width, height) {
  const halfWidth = width / 2
  const halfHeight = height / 2

  ctx.save()
  ctx.translate(x, y)

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
  ctx.beginPath()
  ctx.moveTo(1, -halfHeight + 1)
  ctx.lineTo(-halfWidth + 1, halfHeight + 1)
  ctx.lineTo(halfWidth + 1, halfHeight + 1)
  ctx.closePath()
  ctx.fill()

  // Spike gradient
  const spikeGradient = ctx.createLinearGradient(0, -halfHeight, 0, halfHeight)
  spikeGradient.addColorStop(0, '#ff0066')
  spikeGradient.addColorStop(0.5, '#cc0055')
  spikeGradient.addColorStop(1, '#990044')

  ctx.fillStyle = spikeGradient
  ctx.shadowBlur = 20
  ctx.shadowColor = '#ff0066'

  ctx.beginPath()
  ctx.moveTo(0, -halfHeight)
  ctx.lineTo(-halfWidth, halfHeight)
  ctx.lineTo(halfWidth, halfHeight)
  ctx.closePath()
  ctx.fill()

  // Neon outline
  ctx.strokeStyle = '#ff0066'
  ctx.lineWidth = 3
  ctx.shadowBlur = 15
  ctx.shadowColor = '#ff0066'
  ctx.beginPath()
  ctx.moveTo(0, -halfHeight)
  ctx.lineTo(-halfWidth, halfHeight)
  ctx.lineTo(halfWidth, halfHeight)
  ctx.closePath()
  ctx.stroke()

  // Sharp edge highlight
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
  ctx.lineWidth = 2
  ctx.shadowBlur = 0
  ctx.beginPath()
  ctx.moveTo(0, -halfHeight)
  ctx.lineTo(0, halfHeight * 0.3)
  ctx.stroke()

  ctx.restore()
}

