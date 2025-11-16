import { useEffect, useState, useRef } from 'react'

/**
 * Custom hook for game controls
 * Handles keyboard and touch controls
 */
export function useGameControls(onMoveLeft, onMoveRight, onNitro) {
  const [keys, setKeys] = useState({
    left: false,
    right: false,
    space: false,
  })

  // Touch controls
  const touchStartRef = useRef({ x: 0, y: 0 })
  const minSwipeDistance = 30

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'ArrowLeft':
          setKeys((prev) => ({ ...prev, left: true }))
          onMoveLeft()
          e.preventDefault()
          break
        case 'ArrowRight':
          setKeys((prev) => ({ ...prev, right: true }))
          onMoveRight()
          e.preventDefault()
          break
        case ' ':
        case 'Space':
          setKeys((prev) => ({ ...prev, space: true }))
          onNitro()
          e.preventDefault()
          break
      }
    }

    const handleKeyUp = (e) => {
      switch (e.key) {
        case 'ArrowLeft':
          setKeys((prev) => ({ ...prev, left: false }))
          break
        case 'ArrowRight':
          setKeys((prev) => ({ ...prev, right: false }))
          break
        case ' ':
        case 'Space':
          setKeys((prev) => ({ ...prev, space: false }))
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [onMoveLeft, onMoveRight, onNitro])

  // Touch controls
  const handleTouchStart = (e) => {
    const touch = e.touches[0]
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
    e.preventDefault()
  }

  const handleTouchEnd = (e) => {
    const touch = e.changedTouches[0]
    const deltaX = touch.clientX - touchStartRef.current.x
    const deltaY = touch.clientY - touchStartRef.current.y

    // Horizontal swipe for steering
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
      if (deltaX > 0) {
        onMoveRight()
      } else {
        onMoveLeft()
      }
    }
    // Vertical swipe up or tap for nitro
    else if (
      (Math.abs(deltaY) > Math.abs(deltaX) && deltaY < -minSwipeDistance) ||
      (Math.abs(deltaX) < minSwipeDistance && Math.abs(deltaY) < minSwipeDistance)
    ) {
      onNitro()
    }

    e.preventDefault()
  }

  return { handleTouchStart, handleTouchEnd, keys }
}

