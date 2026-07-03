import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RocketGame } from './rocket-game'
import { Waveform } from '@/components/audio/waveform'
import { Spectrogram } from '@/components/audio/spectrogram'
import { MicButton } from '@/components/audio/mic-button'
import { useAudioEngine } from '@/hooks/useAudioEngine'
import { useGameStore } from '@/store/gameStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Volume2, Star, Trophy, RotateCcw } from 'lucide-react'

export function GameContainer() {
  const {
    isInitialized, isRecording, error, analysis,
    initialize, startRecording, stopRecording,
  } = useAudioEngine()
  const {
    isPlaying, isGameOver, score, level, coins, missions,
    startGame, endGame, reset,
  } = useGameStore()
  const [showInstructions, setShowInstructions] = useState(true)

  const handleMicToggle = () => {
    if (!isInitialized) {
      initialize().then(() => setShowInstructions(false))
      return
    }
    if (isRecording) {
      stopRecording()
      if (isPlaying) endGame()
    } else {
      startRecording()
      if (!isPlaying && !isGameOver) startGame()
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-surface-900">Speech Rocket</h2>
          <p className="text-surface-500">Control your rocket with your voice</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="success" className="text-sm px-3 py-1">
            <Star className="w-3.5 h-3.5 mr-1" /> Level {level}
          </Badge>
          <Badge variant="warning" className="text-sm px-3 py-1">
            <Trophy className="w-3.5 h-3.5 mr-1" /> {score}
          </Badge>
        </div>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="relative">
            <RocketGame analysis={analysis} />
            <AnimatePresence>
              {showInstructions && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-surface-900/80 rounded-xl flex items-center justify-center"
                >
                  <div className="text-center text-white p-8">
                    <Volume2 className="w-12 h-12 mx-auto mb-4 text-brand-400" />
                    <h3 className="text-xl font-bold mb-2">How to Play</h3>
                    <p className="text-surface-300 mb-4 max-w-sm">
                      Speak into your microphone to control the rocket. Louder voice = higher thrust.
                      Avoid obstacles and collect coins!
                    </p>
                    <Button onClick={handleMicToggle} size="lg">
                      {isInitialized ? 'Start Playing' : 'Enable Microphone'}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {isGameOver && !showInstructions && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="absolute inset-0 bg-surface-900/80 rounded-xl flex items-center justify-center"
                >
                  <div className="text-center text-white p-8">
                    <Trophy className="w-16 h-16 mx-auto mb-4 text-amber-400" />
                    <h3 className="text-2xl font-bold mb-2">Game Over</h3>
                    <p className="text-surface-300 mb-1">Score: {score}</p>
                    <p className="text-surface-300 mb-4">Coins Collected: {coins}</p>
                    <Button onClick={() => { reset(); setShowInstructions(true) }}>
                      <RotateCcw className="w-4 h-4 mr-2" /> Play Again
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Voice Control</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center gap-4">
                <MicButton
                  isRecording={isRecording}
                  isInitialized={isInitialized}
                  onClick={handleMicToggle}
                  size="lg"
                />
                <p className="text-xs text-surface-500 text-center">
                  {!isInitialized
                    ? 'Click to enable microphone'
                    : isRecording
                      ? 'Speaking... control the rocket!'
                      : 'Click to start'}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Waveform</CardTitle>
            </CardHeader>
            <CardContent>
              <Waveform
                data={analysis?.waveform ?? null}
                width={240}
                height={60}
                isActive={isRecording}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Spectrogram</CardTitle>
            </CardHeader>
            <CardContent>
              <Spectrogram
                frequencyData={analysis?.frequencyData ?? null}
                width={240}
                height={80}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-surface-500">Amplitude</span>
                <span className="font-medium">{Math.round((analysis?.amplitude ?? 0) * 100)}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-surface-500">Pitch</span>
                <span className="font-medium">{Math.round(analysis?.pitch ?? 0)} Hz</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-surface-500">Energy</span>
                <span className="font-medium">{Math.round((analysis?.energy ?? 0) * 100)}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-surface-500">Speaking</span>
                <span className="font-medium">{analysis?.isSpeaking ? 'Yes' : 'No'}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Missions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {missions.slice(0, 3).map((m) => (
                <div key={m.id} className="flex items-center gap-2 text-sm">
                  <div className={`w-2 h-2 rounded-full ${m.completed ? 'bg-success' : 'bg-surface-300'}`} />
                  <span className={m.completed ? 'text-surface-400 line-through' : 'text-surface-700'}>
                    {m.title}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
