'use client'

export const dynamic = 'force-dynamic';

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { sendLead } from '../../lib/leadApi'

export default function LeadPage() {
  const router = useRouter()
  const params = useSearchParams()
  const segment = params.get('segment') || 'ai_bridge_insomnia'
  const score = Number(params.get('score') || 5)

  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const result = await sendLead({
      name,
      contact,
      mh_segment_code: segment,
      issue_type: 'sleep',
      score,
      note
    })

    setLoading(false)

    if (result.lead) {
      router.push('/thanks')
    } else {
      setError('Что-то пошло не так. Попробуйте ещё раз.')
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
      <h2 className="text-xl font-bold mb-4">Оставьте свои данные</h2>
      <form className="flex flex-col gap-4 w-full max-w-md" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Как к вам обращаться?"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border rounded px-3 py-2"
          required
        />
        <input
          type="text"
          placeholder="Телеграм (@username), телефон или email"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          className="border rounded px-3 py-2"
          required
        />
        <textarea
          placeholder="Комментарий (по желанию)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="border rounded px-3 py-2"
        />
        {error && <p className="text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-black text-white rounded-xl disabled:opacity-50"
        >
          {loading ? 'Отправка...' : 'Отправить'}
        </button>
      </form>
    </div>
  )
}
