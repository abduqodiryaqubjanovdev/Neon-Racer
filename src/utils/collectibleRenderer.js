/**
 * Collectible Renderer Utility
 * Renders visually appealing collectibles with neon aesthetic
 */

/**
 * Render a coin collectible
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {number} x - X position (center)
 * @param {number} y - Y position (center)
 * @param {number} size - Size of collectible
 * @param {number} rotation - Rotation angle
 */
export function renderCoin(ctx, x, y, size, rotation) {
  const radius = size / 2

  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rotation)

  // Outer glow
  const outerGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 1.5)
  outerGradient.addColorStop(0, 'rgba(255, 255, 0, 0.4)')
  outerGradient.addColorStop(1, 'rgba(255, 255, 0, 0)')

  ctx.fillStyle = outerGradient
  ctx.beginPath()
  ctx.arc(0, 0, radius * 1.5, 0, Math.PI * 2)
  ctx.fill()

  // Coin shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
  ctx.beginPath()
  ctx.arc(1, 1, radius, 0, Math.PI * 2)
  ctx.fill()

  // Main coin body with gradient
  const coinGradient = ctx.createLinearGradient(-radius, -radius, radius, radius)
  coinGradient.addColorStop(0, '#ffeb3b')
  coinGradient.addColorStop(0.3, '#ffc107')
  coinGradient.addColorStop(0.7, '#ff9800')
  coinGradient.addColorStop(1, '#f57c00')

  ctx.fillStyle = coinGradient
  ctx.shadowBlur = 20
  ctx.shadowColor = '#ffeb3b'
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, Math.PI * 2)
  ctx.fill()

  // Neon border
  ctx.strokeStyle = '#ffeb3b'
  ctx.lineWidth = 3
  ctx.shadowBlur = 15
  ctx.shadowColor = '#ffeb3b'
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, Math.PI * 2)
  ctx.stroke()

  // Inner highlight circle
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
  ctx.shadowBlur = 0
  ctx.beginPath()
  ctx.arc(-radius * 0.3, -radius * 0.3, radius * 0.4, 0, Math.PI * 2)
  ctx.fill()

  // Dollar sign
  ctx.fillStyle = '#fff'
  ctx.font = `bold ${radius * 0.8}px Arial`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.shadowBlur = 5
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)'
  ctx.fillText('$', 0, 0)

  // Rim details
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'
  ctx.lineWidth = 1
  ctx.shadowBlur = 0
  for (let i = 0; i < 8; i++) {
    ctx.beginPath()
    ctx.moveTo(
      Math.cos((i * Math.PI) / 4) * radius * 0.85,
      Math.sin((i * Math.PI) / 4) * radius * 0.85
    )
    ctx.lineTo(
      Math.cos((i * Math.PI) / 4) * radius * 0.95,
      Math.sin((i * Math.PI) / 4) * radius * 0.95
    )
    ctx.stroke()
  }

  ctx.restore()
}

/**
 * Render a shield collectible
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {number} x - X position (center)
 * @param {number} y - Y position (center)
 * @param {number} size - Size of collectible
 * @param {number} rotation - Rotation angle
 */
export function renderShield(ctx, x, y, size, rotation) {
  const width = size
  const height = size * 1.2

  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rotation)

  // Outer glow
  const outerGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size)
  outerGradient.addColorStop(0, 'rgba(0, 255, 0, 0.4)')
  outerGradient.addColorStop(1, 'rgba(0, 255, 0, 0)')

  ctx.fillStyle = outerGradient
  ctx.beginPath()
  ctx.arc(0, 0, size, 0, Math.PI * 2)
  ctx.fill()

  // Shield shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
  ctx.beginPath()
  drawShieldShape(ctx, width, height, 1, 1)
  ctx.fill()

  // Shield body gradient
  const shieldGradient = ctx.createLinearGradient(0, -height / 2, 0, height / 2)
  shieldGradient.addColorStop(0, '#66ff66')
  shieldGradient.addColorStop(0.5, '#00ff00')
  shieldGradient.addColorStop(1, '#00cc00')

  ctx.fillStyle = shieldGradient
  ctx.shadowBlur = 20
  ctx.shadowColor = '#00ff00'
  ctx.beginPath()
  drawShieldShape(ctx, width, height, 0, 0)
  ctx.fill()

  // Neon border
  ctx.strokeStyle = '#00ff00'
  ctx.lineWidth = 3
  ctx.shadowBlur = 15
  ctx.shadowColor = '#00ff00'
  ctx.beginPath()
  drawShieldShape(ctx, width, height, 0, 0)
  ctx.stroke()

  // Inner highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
  ctx.shadowBlur = 0
  ctx.beginPath()
  drawShieldShape(ctx, width * 0.7, height * 0.7, 0, 0)
  ctx.fill()

  // Shield symbol/cross
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 3
  ctx.shadowBlur = 5
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)'
  ctx.beginPath()
  // Vertical line
  ctx.moveTo(0, -height * 0.3)
  ctx.lineTo(0, height * 0.1)
  // Horizontal line
  ctx.moveTo(-width * 0.2, -height * 0.1)
  ctx.lineTo(width * 0.2, -height * 0.1)
  ctx.stroke()

  // Decorative corner accents
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
  ctx.lineWidth = 2
  ctx.shadowBlur = 0
  const corners = [
    [-width * 0.4, -height * 0.45],
    [width * 0.4, -height * 0.45],
  ]
  corners.forEach(([cx, cy]) => {
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + width * 0.15, cy)
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx, cy - height * 0.15)
    ctx.stroke()
  })

  ctx.restore()
}

/**
 * Render a nitro collectible
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {number} x - X position (center)
 * @param {number} y - Y position (center)
 * @param {number} size - Size of collectible
 * @param {number} rotation - Rotation angle
 */
export function renderNitro(ctx, x, y, size, rotation) {
  const radius = size / 2

  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rotation)

  // Outer glow
  const outerGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 1.5)
  outerGradient.addColorStop(0, 'rgba(255, 170, 0, 0.4)')
  outerGradient.addColorStop(1, 'rgba(255, 170, 0, 0)')

  ctx.fillStyle = outerGradient
  ctx.beginPath()
  ctx.arc(0, 0, radius * 1.5, 0, Math.PI * 2)
  ctx.fill()

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
  ctx.beginPath()
  ctx.arc(1, 1, radius, 0, Math.PI * 2)
  ctx.fill()

  // Main body gradient
  const nitroGradient = ctx.createLinearGradient(-radius, -radius, radius, radius)
  nitroGradient.addColorStop(0, '#ffeb3b')
  nitroGradient.addColorStop(0.3, '#ffaa00')
  nitroGradient.addColorStop(0.7, '#ff6600')
  nitroGradient.addColorStop(1, '#ff3300')

  ctx.fillStyle = nitroGradient
  ctx.shadowBlur = 20
  ctx.shadowColor = '#ffaa00'
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, Math.PI * 2)
  ctx.fill()

  // Neon border
  ctx.strokeStyle = '#ffaa00'
  ctx.lineWidth = 3
  ctx.shadowBlur = 15
  ctx.shadowColor = '#ffaa00'
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, Math.PI * 2)
  ctx.stroke()

  // Lightning bolt
  ctx.fillStyle = '#fff'
  ctx.shadowBlur = 5
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)'
  ctx.beginPath()
  // Draw lightning bolt shape
  ctx.moveTo(0, -radius * 0.5)
  ctx.lineTo(radius * 0.2, -radius * 0.2)
  ctx.lineTo(-radius * 0.15, 0)
  ctx.lineTo(radius * 0.15, 0)
  ctx.lineTo(-radius * 0.2, radius * 0.2)
  ctx.lineTo(0, radius * 0.5)
  ctx.lineTo(-radius * 0.15, radius * 0.15)
  ctx.lineTo(radius * 0.15, 0)
  ctx.lineTo(-radius * 0.15, 0)
  ctx.lineTo(radius * 0.2, -radius * 0.2)
  ctx.closePath()
  ctx.fill()

  // Inner highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
  ctx.shadowBlur = 0
  ctx.beginPath()
  ctx.arc(-radius * 0.3, -radius * 0.3, radius * 0.4, 0, Math.PI * 2)
  ctx.fill()

  // Animated energy particles (optional static representation)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
  ctx.shadowBlur = 5
  ctx.shadowColor = '#ffaa00'
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2
    const px = Math.cos(angle) * radius * 0.7
    const py = Math.sin(angle) * radius * 0.7
    ctx.beginPath()
    ctx.arc(px, py, 2, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.restore()
}

/**
 * Draw shield shape with smooth curves
 */
function drawShieldShape(ctx, width, height, offsetX = 0, offsetY = 0) {
  const w = width / 2
  const h = height / 2

  // Start from top center, curve to top left
  ctx.moveTo(offsetX, offsetY - h * 0.95)
  
  // Top left curve
  ctx.quadraticCurveTo(offsetX - w * 0.4, offsetY - h, offsetX - w * 0.8, offsetY - h * 0.9)
  
  // Left side
  ctx.lineTo(offsetX - w * 0.9, offsetY - h * 0.7)
  ctx.quadraticCurveTo(offsetX - w, offsetY - h * 0.4, offsetX - w * 0.95, offsetY - h * 0.2)
  ctx.lineTo(offsetX - w, offsetY)
  ctx.lineTo(offsetX - w * 0.95, offsetY + h * 0.2)
  ctx.quadraticCurveTo(offsetX - w * 0.9, offsetY + h * 0.4, offsetX - w * 0.7, offsetY + h * 0.7)
  
  // Bottom left curve to point
  ctx.quadraticCurveTo(offsetX - w * 0.5, offsetY + h * 0.9, offsetX - w * 0.2, offsetY + h * 0.92)
  
  // Bottom point
  ctx.lineTo(offsetX, offsetY + h * 0.95)
  
  // Bottom right curve
  ctx.lineTo(offsetX + w * 0.2, offsetY + h * 0.92)
  ctx.quadraticCurveTo(offsetX + w * 0.5, offsetY + h * 0.9, offsetX + w * 0.7, offsetY + h * 0.7)
  
  // Right side
  ctx.quadraticCurveTo(offsetX + w * 0.9, offsetY + h * 0.4, offsetX + w * 0.95, offsetY + h * 0.2)
  ctx.lineTo(offsetX + w, offsetY)
  ctx.lineTo(offsetX + w * 0.95, offsetY - h * 0.2)
  ctx.quadraticCurveTo(offsetX + w, offsetY - h * 0.4, offsetX + w * 0.9, offsetY - h * 0.7)
  
  // Top right curve
  ctx.lineTo(offsetX + w * 0.8, offsetY - h * 0.9)
  ctx.quadraticCurveTo(offsetX + w * 0.4, offsetY - h, offsetX, offsetY - h * 0.95)
  
  ctx.closePath()
}

