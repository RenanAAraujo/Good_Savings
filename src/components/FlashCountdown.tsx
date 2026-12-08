'use client'

import { useState, useEffect } from 'react'

export default function FlashCountdown() {
  const [secondsLeft, setSecondsLeft] = useState(3 * 3600 + 42 * 60 + 18)

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 3 * 3600))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0')
  const minutes = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0')
  const seconds = String(secondsLeft % 60).padStart(2, '0')

  return (
    <div className="flex items-center gap-1 font-mono text-xs font-bold text-white">
      <span className="rounded bg-slate-900 px-1.5 py-1">{hours}</span>
      <span className="text-slate-900">:</span>
      <span className="rounded bg-slate-900 px-1.5 py-1">{minutes}</span>
      <span className="text-slate-900">:</span>
      <span className="rounded bg-slate-900 px-1.5 py-1">{seconds}</span>
    </div>
  )
}