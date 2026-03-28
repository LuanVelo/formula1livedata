import { useState, useEffect, useCallback } from 'react'

/**
 * Manages replay playback state over an array of frames.
 *
 * @param {Array} frames  [{timestamp, positions: {driverNumber: {nx, ny}}}]
 * @returns replay controls and current frame
 */
export function useReplay(frames) {
  const [frameIndex, setFrameIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)

  // Reset when a new session is loaded
  useEffect(() => {
    setFrameIndex(0)
    setIsPlaying(false)
  }, [frames])

  // Playback engine: runs every 50ms, advances frames based on elapsed wall time
  useEffect(() => {
    if (!isPlaying || !frames.length) return

    const msPerFrame = 500 / speed // 500ms bucket ÷ speed multiplier
    let lastAdvance = Date.now()

    const id = setInterval(() => {
      const now = Date.now()
      const elapsed = now - lastAdvance

      if (elapsed >= msPerFrame) {
        const steps = Math.floor(elapsed / msPerFrame)
        lastAdvance = now - (elapsed % msPerFrame)

        setFrameIndex(prev => {
          const next = prev + steps
          if (next >= frames.length - 1) {
            setIsPlaying(false)
            return frames.length - 1
          }
          return next
        })
      }
    }, 50)

    return () => clearInterval(id)
  }, [isPlaying, speed, frames.length])

  const play = useCallback(() => setIsPlaying(true), [])
  const pause = useCallback(() => setIsPlaying(false), [])
  const reset = useCallback(() => {
    setIsPlaying(false)
    setFrameIndex(0)
  }, [])
  const seek = useCallback(
    index => setFrameIndex(Math.max(0, Math.min(index, (frames.length || 1) - 1))),
    [frames.length]
  )

  return {
    currentFrame: frames[frameIndex] ?? null,
    frameIndex,
    totalFrames: frames.length,
    isPlaying,
    speed,
    play,
    pause,
    reset,
    setSpeed,
    seek,
  }
}
