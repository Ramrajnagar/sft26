import { useState, useCallback } from 'react'

type MicState = 'prompt' | 'granted' | 'denied' | 'unavailable'

export function useMicPermission() {
  const [state, setState] = useState<MicState>('prompt')

  const request = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setState('unavailable')
      return false
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach((t) => t.stop())
      setState('granted')
      return true
    } catch {
      setState('denied')
      return false
    }
  }, [])

  return { micState: state, requestPermission: request }
}
