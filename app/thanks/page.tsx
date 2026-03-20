'use client'

import { useRouter } from 'next/navigation'

export default function ThanksPage() {
  const router = useRouter()

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
      <h2 className="text-2xl font-bold mb-4">Спасибо!</h2>
      <p className="mb-6">
        Вы сделали важный шаг. Наш специалист скоро с вами свяжется.
      </p>
      <button
        onClick={() => router.push('/')}
        className="px-6 py-3 bg-black text-white rounded-xl"
      >
        Вернуться на главную
      </button>
    </div>
  )
}
