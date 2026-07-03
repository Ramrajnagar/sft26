import { motion } from 'framer-motion'
import { Mic, MicOff } from 'lucide-react'
import { cn } from '@/utils/cn'

interface MicButtonProps {
  isRecording: boolean
  isInitialized: boolean
  onClick: () => void
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export function MicButton({ isRecording, isInitialized, onClick, disabled, size = 'md' }: MicButtonProps) {
  const sizeMap = { sm: 'w-12 h-12', md: 'w-16 h-16', lg: 'w-24 h-24' }
  const iconMap = { sm: 'w-5 h-5', md: 'w-7 h-7', lg: 'w-10 h-10' }

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'relative rounded-full flex items-center justify-center transition-all',
        sizeMap[size],
        isRecording
          ? 'bg-danger text-white animate-pulse-glow shadow-lg shadow-red-500/20'
          : isInitialized
            ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/10'
            : 'bg-zinc-600 text-white hover:bg-zinc-700'
      )}
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.05 }}
      aria-label={isRecording ? 'Stop recording' : 'Start recording'}
      role="button"
      aria-pressed={isRecording}
    >
      {isRecording ? (
        <MicOff className={iconMap[size]} />
      ) : (
        <Mic className={iconMap[size]} />
      )}
    </motion.button>
  )
}
