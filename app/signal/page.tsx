'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'

export default function SignalPage() {
  const router = useRouter()
  const params = useSearchParams()

  const segment = params.get('segment')
  const [score, setScore] = useState(5)

  const handleNext = () => {
    router.push(`/lead?segment=${segment}&score=${score}`)
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
      <h2 className="text-xl font-bold mb-4">Насколько сейчас тяжело?</h2>

      <input
        type="range"
        min="0"
        max="10"
        value={score}
        onChange={(e) => setScore(Number(e.target.value))}
        className="w-80 mb-2"
      />

      <p className="mb-6">Оценка: {score}</p>

      <button
        onClick={handleNext}
        className="px-6 py-3 bg-black text-white rounded-xl"
      >
        Продолжить
      </button>
    </div>
  )
}