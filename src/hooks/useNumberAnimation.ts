import { useState, useEffect, useRef } from 'react'

export function useNumberAnimation(target: number, duration = 1500) {
  const [value, setValue] = useState(0)
  const startTime = useRef<number>(0)
  const raf = useRef<number>(0)

  useEffect(() => {
    startTime.current = 0
    const animate = (timestamp: number) => {
      if (!startTime.current) startTime.current = timestamp
      const progress = Math.min((timestamp - startTime.current) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(eased * target))
      if (progress < 1) {
        raf.current = requestAnimationFrame(animate)
      }
    }
    raf.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(raf.current)
  }, [target, duration])

  return value
}
