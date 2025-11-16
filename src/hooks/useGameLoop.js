import { useEffect, useRef, useState } from 'react'

/**
 * Custom hook for game loop
 * Handles the main game animation loop
 * @param {Function} updateFn - Function to call on each frame
 * @param {boolean} isPaused - Whether the game is paused
 * @param {boolean} isGameOver - Whether the game is over
 */
export function useGameLoop(updateFn, isPaused, isGameOver) {
  const lastTimeRef = useRef(performance.now())
  const animationFrameRef = useRef(null)

  useEffect(() => {
    if (isPaused || isGameOver) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = null
      }
      return
    }

    function gameLoop(currentTime) {
      const deltaTime = currentTime - lastTimeRef.current
      lastTimeRef.current = currentTime

      if (updateFn) {
        updateFn(deltaTime)
      }

      animationFrameRef.current = requestAnimationFrame(gameLoop)
    }

    animationFrameRef.current = requestAnimationFrame(gameLoop)

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [isPaused, isGameOver, updateFn])
}

