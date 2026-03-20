'use client'

import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()

  const handleStart = () => {
    // Новый flow с упражнением для конвертации лидов
    router.push('/sleep-exercise')
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
      <div className="mb-8">
        <span className="text-6xl">🌙</span>
      </div>
      
      <h1 className="text-3xl font-bold mb-4">
        Не можешь уснуть?
      </h1>

      <p className="mb-8 text-gray-600 max-w-md leading-relaxed">
        Попробуй упражнение, которое помогает снизить тревогу и улучшить засыпание за 2 минуты.
      </p>

      <button
        onClick={handleStart}
        className="px-8 py-4 bg-black text-white text-lg rounded-xl hover:bg-gray-800 transition-colors"
      >
        👉 Попробовать бесплатно
      </button>

      <div className="mt-12 bg-gray-100 rounded-xl p-4 max-w-sm">
        <p className="text-sm text-gray-600">
          <span className="text-green-600 font-semibold">83%</span> людей чувствуют облегчение
        </p>
      </div>
    </div>
  )
}
