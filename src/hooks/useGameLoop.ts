import { useRef, useEffect, useCallback } from 'react'

export function useGameLoop(callback: (dt: number) => void, isRunning: boolean) {
  const callbackRef = useRef(callback)
  const frameRef = useRef<number | null>(null)
  const lastTimeRef = useRef(0)

  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  const loop = useCallback((time: number) => {
    if (!lastTimeRef.current) lastTimeRef.current = time
    const dt = Math.min((time - lastTimeRef.current) / 1000, 0.05)
    lastTimeRef.current = time
    callbackRef.current(dt)
    frameRef.current = requestAnimationFrame(loop)
  }, [])

  useEffect(() => {
    if (isRunning) {
      lastTimeRef.current = 0
      frameRef.current = requestAnimationFrame(loop)
    }
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
    }
  }, [isRunning, loop])
}
