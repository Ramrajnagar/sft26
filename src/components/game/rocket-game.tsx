import { useRef, useEffect, useCallback, useState } from 'react'
import { useGameStore } from '@/store/gameStore'
import { useTherapyStore } from '@/store/therapyStore'
import type { AudioAnalysis } from '@/types'

interface Obstacle {
  x: number
  y: number
  width: number
  height: number
  type: 'rock' | 'satellite'
  passed: boolean
}

interface Coin {
  x: number
  y: number
  radius: number
  collected: boolean
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  alpha: number
  life: number
}

const GRAVITY = 0.22
const THRUST = -0.45
const GAME_SPEED = 3.5
const OBSTACLE_SPACING = 280
const ROCKET_WIDTH = 34
const ROCKET_HEIGHT = 46

// Web Audio API Synthesizer for game sound effects
function playSound(type: 'coin' | 'crash' | 'thrust' | 'levelup') {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    
    if (type === 'coin') {
      // Arpeggio chime
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(523.25, now) // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08) // E5
      osc.frequency.setValueAtTime(783.99, now + 0.16) // G5
      osc.frequency.setValueAtTime(1046.50, now + 0.24) // C6
      gain.gain.setValueAtTime(0.08, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(now + 0.4)
    } else if (type === 'crash') {
      // Low noise explosion
      const now = ctx.currentTime
      const bufferSize = ctx.sampleRate * 0.4
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1
      }
      const noise = ctx.createBufferSource()
      noise.buffer = buffer
      
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(400, now)
      filter.frequency.exponentialRampToValueAtTime(10, now + 0.4)
      
      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.15, now)
      gain.gain.linearRampToValueAtTime(0.01, now + 0.4)
      
      noise.connect(filter)
      filter.connect(gain)
      gain.connect(ctx.destination)
      noise.start()
      noise.stop(now + 0.4)
    } else if (type === 'thrust') {
      // Low pitch hum
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(110, now) // A2
      gain.gain.setValueAtTime(0.04, now)
      gain.gain.linearRampToValueAtTime(0.001, now + 0.15)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(now + 0.15)
    } else if (type === 'levelup') {
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(300, now)
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.3)
      gain.gain.setValueAtTime(0.05, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(now + 0.3)
    }
  } catch {
    // Fail silently if audio context blocked
  }
}

interface LeaderboardEntry {
  name: string
  score: number
  date: string
}

export function RocketGame({ analysis }: { analysis: AudioAnalysis | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  const playerY = useRef(200)
  const playerX = useRef(100) // Added X control
  const playerVel = useRef(0)
  const obstacles = useRef<Obstacle[]>([])
  const coins = useRef<Coin[]>([])
  const particles = useRef<Particle[]>([])
  
  const bgOffset = useRef(0)
  const gameTime = useRef(0)
  const lastObstacle = useRef(0)
  const stars = useRef<{ x: number; y: number; size: number; speed: number }[]>([])
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])

  const {
    isPlaying, isGameOver, score, level, lives, coins: coinCount,
    addScore, addCoin, loseLife, levelUp
  } = useGameStore()
  
  const { patients, selectedPatientId } = useTherapyStore()
  const activePatientName = patients.find(p => p.id === selectedPatientId)?.name.split(' ')[0] ?? 'Player'

  // Load and seed leaderboard from localStorage
  const loadLeaderboard = useCallback(() => {
    const cached = localStorage.getItem('voicebridge_leaderboard')
    if (cached) {
      setLeaderboard(JSON.parse(cached))
    } else {
      const initial: LeaderboardEntry[] = [
        { name: 'Priya', score: 480, date: '07/01' },
        { name: 'Aarav', score: 390, date: '07/02' },
        { name: 'Vihaan', score: 310, date: '06/28' },
        { name: 'Rohan', score: 260, date: '06/30' },
        { name: 'Ananya', score: 120, date: '07/03' }
      ]
      localStorage.setItem('voicebridge_leaderboard', JSON.stringify(initial))
      setLeaderboard(initial)
    }
  }, [])

  useEffect(() => {
    loadLeaderboard()
    // Parallax stars
    const s = Array.from({ length: 60 }, () => ({
      x: Math.random() * 600,
      y: Math.random() * 500,
      size: 0.8 + Math.random() * 1.8,
      speed: 0.5 + Math.random() * 1.5 // varying speed for parallax
    }))
    stars.current = s
  }, [loadLeaderboard])

  // Save score to leaderboard on game over
  useEffect(() => {
    if (isGameOver && score > 0) {
      const cached = localStorage.getItem('voicebridge_leaderboard')
      let list: LeaderboardEntry[] = cached ? JSON.parse(cached) : []
      
      // Check if this score is already recorded
      const alreadyHas = list.some(item => item.name === activePatientName && item.score === score)
      if (!alreadyHas) {
        list.push({
          name: activePatientName,
          score,
          date: new Date().toLocaleDateString('en', { month: '2-digit', day: '2-digit' })
        })
        list.sort((a, b) => b.score - a.score)
        list = list.slice(0, 5) // Keep top 5
        localStorage.setItem('voicebridge_leaderboard', JSON.stringify(list))
        setLeaderboard(list)
      }
    }
  }, [isGameOver, score, activePatientName])

  // Generate thruster particles
  const spawnFlameParticles = (x: number, y: number, amplitude: number) => {
    const count = Math.ceil(2 + amplitude * 5)
    for (let i = 0; i < count; i++) {
      particles.current.push({
        x: x - 5,
        y: y + ROCKET_HEIGHT / 2,
        vx: -3 - Math.random() * 3,
        vy: (Math.random() - 0.5) * 2,
        size: 2 + Math.random() * 4,
        color: Math.random() > 0.4 ? '#f97316' : '#ef4444', // Orange / Red
        alpha: 1,
        life: 1.0
      })
    }
  }

  // Generate coin dust particles
  const spawnCoinParticles = (x: number, y: number) => {
    for (let i = 0; i < 10; i++) {
      particles.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        size: 1.5 + Math.random() * 2,
        color: '#fbbf24', // Gold
        alpha: 1,
        life: 1.0
      })
    }
  }

  const update = useCallback(() => {
    if (!isPlaying || isGameOver) return
    
    const amplitude = analysis?.amplitude ?? 0
    const pitch = analysis?.pitch ?? 0
    const isSpeaking = analysis?.isSpeaking ?? false

    // 1. Amplitude controls Thrust
    if (isSpeaking) {
      playerVel.current += THRUST * (0.5 + amplitude * 2.2)
      spawnFlameParticles(playerX.current, playerY.current, amplitude)
      if (Math.random() < 0.15) {
        playSound('thrust')
      }
    }
    
    // Gravity influence
    playerVel.current += GRAVITY
    playerY.current += playerVel.current
    playerY.current = Math.max(0, Math.min(500 - ROCKET_HEIGHT, playerY.current))
    playerVel.current *= 0.98 // Air resistance

    // 2. Pitch controls steering
    // Pitch ranges between 75 and 850 Hz.
    // Higher pitches (>220 Hz) steer right/forward.
    // Lower pitches (<160 Hz) steer left/backwards.
    // Silence slowly slides rocket back to nominal center (x=100)
    if (isSpeaking && pitch > 0) {
      if (pitch > 220) {
        playerX.current += 3.5 // Steer right
      } else if (pitch < 160) {
        playerX.current -= 3.5 // Steer left
      }
    } else {
      // Return to nominal center position
      const center = 100
      playerX.current += (center - playerX.current) * 0.05
    }
    playerX.current = Math.max(40, Math.min(300, playerX.current)) // Constrain to left side of viewport

    // Scroll Background Parallax
    bgOffset.current = (bgOffset.current + GAME_SPEED + level * 0.4) % 600

    // Procedural Obstacle Spawning
    gameTime.current += 1
    const currentSpeed = GAME_SPEED + level * 0.4
    if (gameTime.current - lastObstacle.current > OBSTACLE_SPACING / (currentSpeed * 0.25)) {
      const gap = 110 + Math.random() * 80
      const gapY = 60 + Math.random() * 260
      
      obstacles.current.push(
        { x: 600, y: 0, width: 30 + Math.random() * 15, height: gapY, type: 'rock', passed: false },
        { x: 600, y: gapY + gap, width: 30 + Math.random() * 15, height: 500 - gapY - gap, type: 'rock', passed: false }
      )
      lastObstacle.current = gameTime.current
    }

    // Procedural Coin Spawning
    if (Math.random() < 0.025) {
      coins.current.push({ x: 600, y: 80 + Math.random() * 340, radius: 9, collected: false })
    }

    // Level progression based on score
    const targetLevel = Math.floor(score / 150) + 1
    if (targetLevel > level) {
      levelUp()
      playSound('levelup')
    }

    const rocketRect = {
      x: playerX.current,
      y: playerY.current,
      width: ROCKET_WIDTH,
      height: ROCKET_HEIGHT,
    }

    // Process particles
    particles.current.forEach(p => {
      p.x += p.vx
      p.y += p.vy
      p.life -= 0.04
      p.alpha = Math.max(0, p.life)
    })
    particles.current = particles.current.filter(p => p.life > 0)

    // Process Obstacles Collision
    obstacles.current = obstacles.current.filter((obs) => {
      if (obs.x + obs.width < 0) return false
      obs.x -= currentSpeed

      if (!obs.passed && obs.x + obs.width < rocketRect.x) {
        obs.passed = true
        if (obs.y === 0) addScore(5) // Award points once per obstacle set
      }

      // Check crash collision
      if (
        rocketRect.x < obs.x + obs.width &&
        rocketRect.x + rocketRect.width > obs.x &&
        rocketRect.y < obs.y + obs.height &&
        rocketRect.y + rocketRect.height > obs.y
      ) {
        loseLife()
        playSound('crash')
        // Spawn debris explosion
        for (let i = 0; i < 15; i++) {
          particles.current.push({
            x: obs.x,
            y: rocketRect.y + ROCKET_HEIGHT / 2,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8,
            size: 3 + Math.random() * 5,
            color: '#64748b',
            alpha: 1,
            life: 1.0
          })
        }
        return false
      }
      return true
    })

    // Process Coins Collision
    coins.current = coins.current.filter((c) => {
      if (c.x < 0) return false
      c.x -= currentSpeed

      const dx = (rocketRect.x + ROCKET_WIDTH / 2) - c.x
      const dy = (rocketRect.y + ROCKET_HEIGHT / 2) - c.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      
      if (dist < c.radius + 18) {
        addCoin()
        addScore(10)
        playSound('coin')
        spawnCoinParticles(c.x, c.y)
        return false
      }
      return true
    })
  }, [isPlaying, isGameOver, analysis, addScore, addCoin, loseLife, level, levelUp, score])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId: number

    const render = () => {
      update()

      // Canvas background
      ctx.fillStyle = '#0b0f19'
      ctx.fillRect(0, 0, 600, 500)

      // Parallax scroll stars
      stars.current.forEach((s) => {
        s.x -= s.speed
        if (s.x < 0) s.x = 600
        ctx.fillStyle = `rgba(255, 255, 255, ${0.25 + s.size * 0.3})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
        ctx.fill()
      })

      // Draw obstacle rock caves
      obstacles.current.forEach((obs) => {
        // Gradient for rock textures
        const grad = ctx.createLinearGradient(obs.x, 0, obs.x + obs.width, 0)
        grad.addColorStop(0, '#334155')
        grad.addColorStop(1, '#1e293b')
        ctx.fillStyle = grad
        
        ctx.beginPath()
        ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 4)
        ctx.fill()
        
        // Rocky cracks
        ctx.strokeStyle = '#475569'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(obs.x + 2, obs.y + obs.height / 2)
        ctx.lineTo(obs.x + obs.width - 2, obs.y + obs.height / 2 + 10)
        ctx.stroke()
      })

      // Draw particles
      particles.current.forEach((p) => {
        ctx.save()
        ctx.globalAlpha = p.alpha
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      })

      // Draw Coins
      coins.current.forEach((c) => {
        ctx.save()
        // Pulsing glow
        const glow = 2 + Math.sin(Date.now() * 0.01) * 2
        ctx.shadowBlur = glow
        ctx.shadowColor = '#fbbf24'
        
        ctx.fillStyle = '#fbbf24'
        ctx.beginPath()
        ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2)
        ctx.fill()
        
        // Inner circle
        ctx.fillStyle = '#f59e0b'
        ctx.beginPath()
        ctx.arc(c.x, c.y, c.radius * 0.6, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      })

      // Draw rocket ship
      const rx = playerX.current
      const ry = playerY.current

      ctx.save()
      ctx.translate(rx + ROCKET_WIDTH / 2, ry + ROCKET_HEIGHT / 2)
      
      // Tilt animation on speaking / pitch steering
      let tilt = 0
      if (analysis?.isSpeaking) {
        const pitch = analysis?.pitch ?? 0
        if (pitch > 220) tilt = 0.18
        else if (pitch < 160 && pitch > 0) tilt = -0.18
        else tilt = Math.sin(Date.now() * 0.015) * 0.04
      }
      ctx.rotate(tilt)

      // Draw rocket body (Linear metallic gradient)
      const rGrad = ctx.createLinearGradient(-ROCKET_WIDTH / 2, 0, ROCKET_WIDTH / 2, 0)
      rGrad.addColorStop(0, '#f8fafc')
      rGrad.addColorStop(0.5, '#cbd5e1')
      rGrad.addColorStop(1, '#94a3b8')
      
      ctx.fillStyle = rGrad
      ctx.beginPath()
      // Nose cone
      ctx.moveTo(0, -ROCKET_HEIGHT / 2)
      // Right wing side
      ctx.lineTo(ROCKET_WIDTH / 2 - 2, ROCKET_HEIGHT / 2 - 10)
      ctx.lineTo(ROCKET_WIDTH / 2, ROCKET_HEIGHT / 2)
      // Bottom exhaust
      ctx.lineTo(-ROCKET_WIDTH / 2, ROCKET_HEIGHT / 2)
      ctx.lineTo(-ROCKET_WIDTH / 2 + 2, ROCKET_HEIGHT / 2 - 10)
      ctx.closePath()
      ctx.fill()

      // Cockpit window
      ctx.fillStyle = '#38bdf8'
      ctx.beginPath()
      ctx.arc(0, -5, 6, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#0284c7'
      ctx.lineWidth = 1.5
      ctx.stroke()

      // Accent fin lines
      ctx.fillStyle = '#ef4444' // Stripe red
      ctx.fillRect(-2, ROCKET_HEIGHT / 2 - 12, 4, 10)

      ctx.restore()

      // Text UI Elements
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.font = '600 13px Inter, system-ui, sans-serif'
      ctx.fillText(`SCORE: ${score}`, 18, 30)
      ctx.fillText(`LEVEL: ${level}`, 18, 50)
      ctx.fillText(`COINS: ${coinCount}`, 18, 70)
      
      // Hearts
      ctx.fillStyle = '#ef4444'
      ctx.fillText(`LIVES: ${'♥'.repeat(Math.max(0, lives))}`, 18, 90)

      // Pitch control hint dashboard on screen
      if (analysis?.isSpeaking && analysis.pitch > 0) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.45)'
        ctx.fillRect(400, 20, 180, 25)
        ctx.fillStyle = 'white'
        ctx.font = '500 11px Inter, sans-serif'
        ctx.fillText(`Steer: ${analysis.pitch > 220 ? 'RIGHT ➔' : analysis.pitch < 160 ? '◀ LEFT' : 'Center'} (${Math.round(analysis.pitch)}Hz)`, 412, 36)
      }

      animId = requestAnimationFrame(render)
    }

    render()
    return () => cancelAnimationFrame(animId)
  }, [update, score, level, lives, coinCount, analysis])

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={600}
        height={500}
        className="rounded-2xl border border-zinc-800 bg-[#0b0f19] w-full max-w-[600px] mx-auto shadow-2xl block"
        aria-label="Voice-controlled rocket game"
      />
      {isGameOver && (
        <div className="absolute inset-0 bg-[#0f172a]/95 rounded-2xl flex flex-col items-center justify-center p-6 text-white animate-fade-in">
          <h3 className="text-2xl font-bold mb-6 text-indigo-400">High Scores Leaderboard</h3>
          <div className="w-full max-w-[280px] space-y-2 mb-6">
            {leaderboard.map((item, index) => (
              <div key={index} className={`flex justify-between items-center text-[13px] px-3 py-2 rounded-lg ${item.name === activePatientName && item.score === score ? 'bg-indigo-600/30 border border-indigo-500' : 'bg-white/5'}`}>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-zinc-500">{index + 1}.</span>
                  <span className="font-medium">{item.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-amber-400 font-bold">{item.score} pts</span>
                  <span className="text-[10px] text-zinc-500">{item.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
