'use client'

import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()

  const handleSleep = () => {
    router.push('/sleep-exercise')
  }

  const handleAnxiety = () => {
    router.push('/anxiety-exercise')
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
      <div className="mb-8">
        <span className="text-6xl">🧘</span>
      </div>
      
      <h1 className="text-3xl font-bold mb-4">
        Mini MH — Упражнения для ментального здоровья
      </h1>

      <p className="mb-8 text-gray-600 max-w-md leading-relaxed">
        Бесплатные упражнения, которые помогают справиться с тревогой, стрессом и проблемами со сном.
      </p>

      {/* Карточки упражнений */}
      <div className="flex flex-col gap-4 w-full max-w-md">
        {/* Упражнение для сна */}
        <button
          onClick={handleSleep}
          className="flex items-center gap-4 p-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl hover:from-indigo-600 hover:to-purple-700 transition-all text-left"
        >
          <span className="text-4xl">🌙</span>
          <div>
            <h3 className="text-lg font-bold">Проблемы со сном</h3>
            <p className="text-sm opacity-90">Дыхательное упражнение 4-2-6</p>
          </div>
        </button>

        {/* Упражнение для тревоги */}
        <button
          onClick={handleAnxiety}
          className="flex items-center gap-4 p-4 bg-gradient-to-r from-green-500 to-teal-600 text-white rounded-xl hover:from-green-600 hover:to-teal-700 transition-all text-left"
        >
          <span className="text-4xl">🧠</span>
          <div>
            <h3 className="text-lg font-bold">Тревога и стресс</h3>
            <p className="text-sm opacity-90">Техника 5-4-3-2-1 заземления</p>
          </div>
        </button>
      </div>

      <div className="mt-12 bg-gray-100 rounded-xl p-4 max-w-sm">
        <p className="text-sm text-gray-600">
          <span className="text-green-600 font-semibold">83%</span> людей чувствуют облегчение после первого упражнения
        </p>
      </div>
    </div>
  )
}
