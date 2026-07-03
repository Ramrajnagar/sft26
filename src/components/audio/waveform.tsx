import { useRef, useEffect } from 'react'

interface WaveformProps {
  data: Float32Array | null
  width?: number
  height?: number
  color?: string
  isActive?: boolean
}

export function Waveform({ data, width = 300, height = 80, color = '#3b82f6', isActive = false }: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = window.devicePixelRatio || 1
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.scale(dpr, dpr)

    ctx.clearRect(0, 0, width, height)

    if (!data || data.length === 0) {
      ctx.strokeStyle = '#e2e8f0'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, height / 2)
      ctx.lineTo(width, height / 2)
      ctx.stroke()
      return
    }

    const step = Math.max(1, Math.floor(data.length / width))
    const gradient = ctx.createLinearGradient(0, 0, width, 0)
    gradient.addColorStop(0, color)
    gradient.addColorStop(0.5, isActive ? '#22c55e' : color)
    gradient.addColorStop(1, color)
    ctx.strokeStyle = gradient
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    ctx.beginPath()
    for (let x = 0; x < width; x++) {
      const idx = Math.min(Math.floor(x * step), data.length - 1)
      const y = ((data[idx] + 1) / 2) * height
      if (x === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    }
    ctx.stroke()

    const fillGradient = ctx.createLinearGradient(0, 0, 0, height)
    fillGradient.addColorStop(0, `${color}33`)
    fillGradient.addColorStop(1, `${color}05`)
    ctx.fillStyle = fillGradient
    ctx.lineTo(width, height / 2)
    ctx.lineTo(0, height / 2)
    ctx.closePath()
    ctx.fill()
  }, [data, width, height, color, isActive])

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height }}
      className="rounded-lg"
      aria-label="Voice waveform visualization"
    />
  )
}
