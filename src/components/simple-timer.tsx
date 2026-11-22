import { useEffect, useState } from "react"

interface SimpleTimerProps {
  totalDuration: number
  initialRemainingTime: number
  onComplete?: () => void
}

export function SimpleTimer({
  initialRemainingTime,
  onComplete,
}: SimpleTimerProps) {
  const [remaining, setRemaining] = useState(initialRemainingTime)

  useEffect(() => {
    if (remaining <= 0) {
      onComplete?.()
      return
    }

    const interval = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval)
          onComplete?.()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [remaining, onComplete])

  const hours = Math.floor(remaining / 3600)
  const minutes = Math.floor((remaining % 3600) / 60)
  const seconds = remaining % 60

  const formattedTime = [
    hours.toString().padStart(2, "0"),
    minutes.toString().padStart(2, "0"),
    seconds.toString().padStart(2, "0"),
  ].join(":")

  return (
    <div className="flex flex-col gap-1">
      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
        Time to 15:30 IST Cutoff
      </div>
      <div className="font-mono text-4xl font-semibold tracking-tight tabular-nums text-foreground">
        {formattedTime}
      </div>
    </div>
  )
}

export default SimpleTimer
