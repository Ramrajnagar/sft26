import { useRef, useEffect } from 'react'

interface SpectrogramProps {
  frequencyData: Uint8Array | null
  width?: number
  height?: number
}

const HISTORY_LENGTH = 256
const history: Uint8Array[] = []

export function Spectrogram({ frequencyData, width = 300, height = 120 }: SpectrogramProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (frequencyData) {
      history.push(new Uint8Array(frequencyData))
      if (history.length > HISTORY_LENGTH) history.shift()
    }

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = window.devicePixelRatio || 1
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.scale(dpr, dpr)

    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(0, 0, width, height)

    const binHeight = height / 64
    for (let i = 0; i < history.length; i++) {
      const x = (i / HISTORY_LENGTH) * width
      const w = width / HISTORY_LENGTH
      for (let j = 0; j < 64; j++) {
        const val = history[i]?.[Math.floor(j * (history[i].length / 64))] ?? 0
        const intensity = val / 256
        const r = Math.round(37 + intensity * 180)
        const g = Math.round(99 + intensity * 156)
        const b = Math.round(235 - intensity * 100)
        ctx.fillStyle = `rgb(${r},${g},${b})`
        ctx.fillRect(x, height - j * binHeight, w + 1, binHeight + 1)
      }
    }
  }, [frequencyData, width, height])

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height }}
      className="rounded-lg"
      aria-label="Audio frequency spectrogram"
    />
  )
}
