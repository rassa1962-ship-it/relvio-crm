'use client'

export const dynamic = 'force-dynamic';

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { sendLead } from '../../lib/leadApi'
import { 
  getSessionId, 
  parseUTMs, 
  logEvent,
  EXERCISE_CONFIG 
} from '../../lib/analytics'

type Screen = 'hook' | 'context' | 'exercise' | 'focus' | 'complete' | 'lead'

// 5-4-3-2-1 Grounding Protocol
const GROUNDING_STEPS = [
  { count: 5, label: 'SEE', instruction: 'Видишь' },
  { count: 4, label: 'HEAR', instruction: 'Слышишь' },
  { count: 3, label: 'TOUCH', instruction: 'Чувствуешь' },
  { count: 2, label: 'SMELL', instruction: 'Нюхаешь' },
  { count: 1, label: 'TASTE', instruction: 'Пробуешь' },
]

const TOTAL_STEPS = 5

// Конфиг для тревоги
const ANXIETY_CONFIG = EXERCISE_CONFIG.anxiety

export default function AnxietyExercisePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // Состояние экрана
  const [screen, setScreen] = useState<Screen>('hook')
  
  // Состояние упражнения
  const [currentStep, setCurrentStep] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(5)
  const [items, setItems] = useState<string[]>([])
  const [currentItem, setCurrentItem] = useState('')
  const [feelBetter, setFeelBetter] = useState<boolean | null>(null)
  const [focusSeconds, setFocusSeconds] = useState(25)
  
  // Форма лида
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // UTM параметры из URL
  const utms = useMemo(() => parseUTMs(searchParams.toString()), [searchParams])
  
  // Время начала
  const [pageStartTime] = useState(() => Date.now())

  // Логирование событий
  const logExerciseStarted = useCallback(() => {
    logEvent({
      name: 'exercise_started',
      exercise_code: ANXIETY_CONFIG.exercise_code,
      issue_type: ANXIETY_CONFIG.issue_type,
      source: utms.utm_source,
      campaign_id: utms.campaign_id,
      time_on_page: Math.floor((Date.now() - pageStartTime) / 1000),
    })
  }, [utms, pageStartTime])

  const logExerciseCompleted = useCallback(() => {
    logEvent({
      name: 'exercise_completed',
      exercise_code: ANXIETY_CONFIG.exercise_code,
      issue_type: ANXIETY_CONFIG.issue_type,
      source: utms.utm_source,
      campaign_id: utms.campaign_id,
      time_on_page: Math.floor((Date.now() - pageStartTime) / 1000),
    })
  }, [utms, pageStartTime])

  const logLeadFormOpened = useCallback(() => {
    logEvent({
      name: 'lead_form_opened',
      exercise_code: ANXIETY_CONFIG.exercise_code,
      issue_type: ANXIETY_CONFIG.issue_type,
      source: utms.utm_source,
      campaign_id: utms.campaign_id,
    })
  }, [utms])

  const logLeadSubmitted = useCallback(() => {
    logEvent({
      name: 'lead_submitted',
      exercise_code: ANXIETY_CONFIG.exercise_code,
      issue_type: ANXIETY_CONFIG.issue_type,
      source: utms.utm_source,
      campaign_id: utms.campaign_id,
    })
  }, [utms])

  // Инициализация
  useEffect(() => {
    getSessionId()
  }, [])

  // Запуск упражнения
  const startExercise = useCallback(() => {
    setCurrentStep(0)
    setSecondsLeft(5)
    setItems([])
    setScreen('exercise')
    logExerciseStarted()
  }, [logExerciseStarted])

  // Таймер шагов
  useEffect(() => {
    if (screen !== 'exercise') return

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          // Переход к следующему шагу или завершение
          if (currentStep >= TOTAL_STEPS - 1) {
            clearInterval(timer)
            logExerciseCompleted()
            setScreen('focus')
            return 0
          }
          setCurrentStep((s) => s + 1)
          return GROUNDING_STEPS[currentStep + 1].count
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [screen, currentStep, logExerciseCompleted])

  // Таймер фокуса
  useEffect(() => {
    if (screen !== 'focus') return

    const timer = setInterval(() => {
      setFocusSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          setScreen('complete')
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [screen])

  // Очистка PII
  const clearFormData = useCallback(() => {
    setName('')
    setContact('')
    setError('')
  }, [])

  // Отправка лида
  const handleSubmitLead = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const result = await sendLead({
        name: name || 'Неизвестно',
        contact: contact,
        mh_segment_code: ANXIETY_CONFIG.exercise_code,
        issue_type: ANXIETY_CONFIG.issue_type,
        score: feelBetter ? 8 : 5,
        note: `Упражнение: ${feelBetter ? 'помогло' : 'не помогло'}. Время: ${Math.floor((Date.now() - pageStartTime) / 1000)} сек.`,
        source: utms.utm_source || 'organic',
        campaign_id: utms.campaign_id,
        utm_source: utms.utm_source,
        utm_medium: utms.utm_medium,
        utm_campaign: utms.utm_campaign,
      })

      if (result.lead) {
        logLeadSubmitted()
        clearFormData()
        router.push('/thanks')
      } else {
        setError('Не удалось отправить. Попробуйте ещё раз.')
      }
    } catch {
      setError('Что-то пошло не так. Попробуйте ещё раз.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoToLead = () => {
    logLeadFormOpened()
    setScreen('lead')
  }

  const currentStepData = GROUNDING_STEPS[currentStep]

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
      {/* ===== ЭКРАН 1: ХУК ===== */}
      {screen === 'hook' && (
        <div className="flex flex-col items-center animate-fade-in">
          <div className="mb-8">
            <span className="text-5xl">🧠</span>
          </div>
          <h1 className="text-2xl font-bold mb-4 max-w-md">
            Чувствуешь тревогу?
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            Попробуй это.
          </p>
          <p className="text-lg text-green-600 font-medium mb-8">
            Работает за 3 минуты.
          </p>
          
          <div className="bg-gray-100 rounded-xl p-4 mb-8 max-w-sm">
            <p className="text-sm text-gray-600">
              <span className="text-green-600 font-semibold">5-4-3-2-1</span> — техника заземления
            </p>
          </div>

          <button
            onClick={() => setScreen('context')}
            className="px-8 py-4 bg-black text-white text-lg rounded-xl hover:bg-gray-800 transition-colors"
          >
            👉 Начать
          </button>
        </div>
      )}

      {/* ===== ЭКРАН 2: КОНТЕКСТ ===== */}
      {screen === 'context' && (
        <div className="flex flex-col items-center animate-fade-in">
          <div className="mb-8">
            <span className="text-5xl">🔬</span>
          </div>
          <p className="text-lg mb-4 max-w-md leading-relaxed">
            Тревога — это сигнал тела.
          </p>
          <p className="text-lg mb-4 max-w-md leading-relaxed">
            Мы <span className="text-green-600 font-semibold">заземлим</span> тебя через 5 органов чувств.
          </p>
          <p className="text-sm text-gray-500 mb-8 max-w-md">
            5 вещей, которые видишь → 4, которые слышишь → 3, которые чувствуешь → 2, которые нюхаешь → 1, которую пробуешь
          </p>

          <button
            onClick={startExercise}
            className="px-8 py-4 bg-black text-white text-lg rounded-xl hover:bg-gray-800 transition-colors"
          >
            Готов
          </button>
        </div>
      )}

      {/* ===== ЭКРАН 3: УПРАЖНЕНИЕ ===== */}
      {screen === 'exercise' && (
        <div className="flex flex-col items-center animate-fade-in">
          <p className="text-gray-500 mb-4">
            Шаг {currentStep + 1} из {TOTAL_STEPS}
          </p>
          
          {/* Номер шага */}
          <div className="text-6xl font-bold text-green-600 mb-4">
            {currentStepData.count}
          </div>

          {/* Метка */}
          <p className="text-2xl font-medium mb-2">
            {currentStepData.instruction}
          </p>
          <p className="text-xl text-gray-600 mb-8">
            {currentStepData.label}
          </p>

          {/* Счётчик */}
          <div className="w-32 h-32 rounded-full bg-green-100 flex items-center justify-center mb-4">
            <span className="text-4xl font-bold text-green-700">
              {secondsLeft}
            </span>
          </div>

          {/* Инструкция */}
          <p className="text-gray-500 text-sm max-w-xs">
            Назови {currentStepData.count} {currentStepData.label === 'SEE' ? 'вещей, которые видишь' : 
              currentStepData.label === 'HEAR' ? 'вещей, которые слышишь' :
              currentStepData.label === 'TOUCH' ? 'вещей, которые чувствуешь на ощупь' :
              currentStepData.label === 'SMELL' ? 'вещей, которые чувствуешь по запаху' :
              'вещь, которую пробуешь на вкус'}
          </p>
          
          {/* Прогресс */}
          <div className="flex gap-1 mt-8">
            {GROUNDING_STEPS.map((_, i) => (
              <div
                key={i}
                className={`w-4 h-4 rounded-full ${
                  i < currentStep ? 'bg-green-500' : i === currentStep ? 'bg-green-500 animate-pulse' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* ===== ЭКРАН 4: ФОКУС ===== */}
      {screen === 'focus' && (
        <div className="flex flex-col items-center animate-fade-in">
          <div className="mb-8">
            <span className="text-5xl">🌿</span>
          </div>
          <p className="text-lg mb-4 max-w-md leading-relaxed">
            Теперь почувствуй своё тело.
          </p>
          <p className="text-lg mb-8 max-w-md leading-relaxed">
            Ноги на полу, руки — на коленях. Дыши.
          </p>
          
          <div className="text-4xl font-bold text-green-600 mb-8">
            {focusSeconds} сек
          </div>

          <div className="w-64 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-green-500 transition-all duration-1000"
              style={{ width: `${((25 - focusSeconds) / 25) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* ===== ЭКРАН 5: ЗАВЕРШЕНИЕ ===== */}
      {screen === 'complete' && (
        <div className="flex flex-col items-center animate-fade-in">
          <div className="mb-8">
            <span className="text-5xl">{feelBetter ? '😊' : '🤔'}</span>
          </div>
          <h2 className="text-2xl font-bold mb-8">
            Стало спокойнее?
          </h2>

          <div className="flex gap-4">
            <button
              onClick={() => setFeelBetter(true)}
              className={`px-8 py-4 text-lg rounded-xl border-2 transition-all ${
                feelBetter === true 
                  ? 'bg-green-500 text-white border-green-500' 
                  : 'border-gray-300 hover:border-green-500'
              }`}
            >
              Да
            </button>
            <button
              onClick={() => setFeelBetter(false)}
              className={`px-8 py-4 text-lg rounded-xl border-2 transition-all ${
                feelBetter === false 
                  ? 'bg-orange-500 text-white border-orange-500' 
                  : 'border-gray-300 hover:border-orange-500'
              }`}
            >
              Нет
            </button>
          </div>

          {feelBetter !== null && (
            <div className="mt-8 animate-fade-in">
              {feelBetter ? (
                <button
                  onClick={handleGoToLead}
                  className="px-8 py-4 bg-black text-white text-lg rounded-xl hover:bg-gray-800 transition-colors"
                >
                  Отлично! Получить помощь →
                </button>
              ) : (
                <button
                  onClick={startExercise}
                  className="px-8 py-4 bg-orange-500 text-white text-lg rounded-xl hover:bg-orange-600 transition-colors"
                >
                  🔄 Попробовать ещё раз
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* ===== ЭКРАН 6: ЗАХВАТ КОНТАКТА ===== */}
      {screen === 'lead' && (
        <div className="flex flex-col items-center animate-fade-in max-w-md w-full">
          <div className="mb-6">
            <span className="text-4xl">💬</span>
          </div>
          <h2 className="text-xl font-bold mb-2">
            Хочешь, чтобы специалист помог тебе справиться с тревогой?
          </h2>
          <p className="text-gray-600 mb-6 text-sm">
            Оставь контакт — мы быстро свяжемся с тобой
          </p>

          <form className="flex flex-col gap-4 w-full" onSubmit={handleSubmitLead}>
            <input
              type="text"
              placeholder="Как тебя зовут? (по желанию)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border-2 border-gray-200 rounded-xl px-4 py-3 text-lg focus:border-green-500 focus:outline-none transition-colors"
            />
            <input
              type="text"
              placeholder="Телеграм, телефон или email"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="border-2 border-gray-200 rounded-xl px-4 py-3 text-lg focus:border-green-500 focus:outline-none transition-colors"
              required
            />
            
            {error && (
              <p className="text-red-600 text-sm">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading || !contact}
              className="px-6 py-4 bg-green-600 text-white text-lg rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Отправка...' : '💌 Получить помощь'}
            </button>
          </form>

          <p className="text-gray-400 text-xs mt-4">
            Нажимая кнопку, ты соглашаешься на обработку персональных данных
          </p>
        </div>
      )}

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
      `}</style>
    </div>
  )
}
