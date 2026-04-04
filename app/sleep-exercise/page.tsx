'use client'

export const dynamic = 'force-dynamic';

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { sendLead } from '../../lib/leadApi'
import { 
  getSessionId, 
  parseUTMs, 
  getDeviceInfo, 
  logEvent,
  useTimeOnPage,
  EXERCISE_CONFIG 
} from '../../lib/analytics'

type Screen = 'hook' | 'context' | 'exercise' | 'focus' | 'complete' | 'lead'

// Дыхательный паттерн: вдох 4с, задержка 2с, выдох 6с
const BREATH_CYCLE = {
  inhale: 4,
  hold: 2,
  exhale: 6,
}

const TOTAL_CYCLES = 6

// Конфиг для сна
const SLEEP_CONFIG = EXERCISE_CONFIG.sleep

export default function SleepExercisePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const timeOnPage = useTimeOnPage()
  
  // Состояние экрана
  const [screen, setScreen] = useState<Screen>('hook')
  
  // Состояние дыхания
  const [isInhaling, setIsInhaling] = useState(false)
  const [isExhaling, setIsExhaling] = useState(false)
  const [isHolding, setIsHolding] = useState(false)
  const [circleScale, setCircleScale] = useState(0.6)
  const [currentCycle, setCurrentCycle] = useState(0)
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale')
  const [secondsLeft, setSecondsLeft] = useState(BREATH_CYCLE.inhale)
  const [feelBetter, setFeelBetter] = useState<boolean | null>(null)
  const [focusSeconds, setFocusSeconds] = useState(25)
  
  // Форма лида
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // UTM параметры из URL
  const utms = useMemo(() => parseUTMs(searchParams.toString()), [searchParams])
  
  // Время начала (для замера времени на странице)
  const [pageStartTime] = useState(() => Date.now())

  // Логирование события начала упражнения
  const logExerciseStarted = useCallback(() => {
    logEvent({
      name: 'exercise_started',
      exercise_code: SLEEP_CONFIG.exercise_code,
      issue_type: SLEEP_CONFIG.issue_type,
      source: utms.utm_source,
      campaign_id: utms.campaign_id,
      time_on_page: Math.floor((Date.now() - pageStartTime) / 1000),
    })
  }, [utms, pageStartTime])

  // Логирование завершения упражнения
  const logExerciseCompleted = useCallback(() => {
    logEvent({
      name: 'exercise_completed',
      exercise_code: SLEEP_CONFIG.exercise_code,
      issue_type: SLEEP_CONFIG.issue_type,
      source: utms.utm_source,
      campaign_id: utms.campaign_id,
      time_on_page: Math.floor((Date.now() - pageStartTime) / 1000),
    })
  }, [utms, pageStartTime])

  // Логирование открытия формы лида
  const logLeadFormOpened = useCallback(() => {
    logEvent({
      name: 'lead_form_opened',
      exercise_code: SLEEP_CONFIG.exercise_code,
      issue_type: SLEEP_CONFIG.issue_type,
      source: utms.utm_source,
      campaign_id: utms.campaign_id,
    })
  }, [utms])

  // Логирование отправки лида
  const logLeadSubmitted = useCallback(() => {
    logEvent({
      name: 'lead_submitted',
      exercise_code: SLEEP_CONFIG.exercise_code,
      issue_type: SLEEP_CONFIG.issue_type,
      source: utms.utm_source,
      campaign_id: utms.campaign_id,
    })
  }, [utms])

  // Инициализация - запуск сессии
  useEffect(() => {
    getSessionId()
  }, [])

  // Запуск упражнения
  const startExercise = useCallback(() => {
    setCurrentCycle(1)
    setPhase('inhale')
    setSecondsLeft(BREATH_CYCLE.inhale)
    setScreen('exercise')
    logExerciseStarted()
  }, [logExerciseStarted])

  // Таймер дыхания — счет: вдох 1-2-3-4, пауза 1-2, выдох 6-5-4-3-2-1
  useEffect(() => {
    if (screen !== 'exercise') return

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          // Переход к следующей фазе
          if (phase === 'inhale') {
            setPhase('hold')
            setIsInhaling(false)
            setIsHolding(true)
            return BREATH_CYCLE.hold
          } else if (phase === 'hold') {
            setPhase('exhale')
            setIsHolding(false)
            setIsExhaling(true)
            return BREATH_CYCLE.exhale
          } else {
            // Завершение цикла
            if (currentCycle >= TOTAL_CYCLES) {
              clearInterval(timer)
              logExerciseCompleted()
              setScreen('focus')
              return 0
            }
            setCurrentCycle((c) => c + 1)
            setPhase('inhale')
            setIsExhaling(false)
            setIsInhaling(true)
            return BREATH_CYCLE.inhale
          }
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [screen, phase, currentCycle, logExerciseCompleted])

  // Форматирование отображения секунд
  const displaySeconds = (): number => {
    if (phase === 'inhale') {
      return BREATH_CYCLE.inhale - secondsLeft + 1
    } else if (phase === 'hold') {
      return BREATH_CYCLE.hold - secondsLeft + 1
    } else {
      return secondsLeft
    }
  }

  // Анимация круга
  useEffect(() => {
    if (screen !== 'exercise') return
    
    let animation: number
    let startTime: number | null = null
    
    const duration = phase === 'inhale' 
      ? BREATH_CYCLE.inhale * 1000 
      : phase === 'hold' 
        ? BREATH_CYCLE.hold * 1000 
        : BREATH_CYCLE.exhale * 1000
    
    const startScale = phase === 'inhale' ? 0.6 : 1
    const endScale = phase === 'exhale' ? 0.6 : 1
    
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const elapsed = timestamp - startTime
      const progress = Math.min(elapsed / duration, 1)
      
      const eased = easeInOutCubic(progress)
      const currentScale = startScale + (endScale - startScale) * eased
      
      setCircleScale(currentScale)
      
      if (progress < 1) {
        animation = requestAnimationFrame(animate)
      }
    }
    
    animation = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animation)
  }, [screen, phase])

  const easeInOutCubic = (t: number): number => {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  }

  // Таймер фокуса внимания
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

  // Очистка PII данных формы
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
        mh_segment_code: SLEEP_CONFIG.exercise_code,
        issue_type: SLEEP_CONFIG.issue_type,
        score: feelBetter ? 8 : 5,
        note: `Упражнение: ${feelBetter ? 'помогло' : 'не помогло'}. Время на странице: ${Math.floor((Date.now() - pageStartTime) / 1000)} сек.`,
        source: utms.utm_source || 'organic',
        campaign_id: utms.campaign_id,
        utm_source: utms.utm_source,
        utm_medium: utms.utm_medium,
        utm_campaign: utms.utm_campaign,
      })

      if (result.lead) {
        logLeadSubmitted()
        // Очищаем PII после успешной отправки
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

  // Обработчик перехода на экран лида
  const handleGoToLead = () => {
    logLeadFormOpened()
    setScreen('lead')
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
      {/* ===== ЭКРАН 1: ХУК ===== */}
      {screen === 'hook' && (
        <div className="flex flex-col items-center animate-fade-in">
          <div className="mb-8">
            <span className="text-5xl">🌙</span>
          </div>
          <h1 className="text-2xl font-bold mb-4 max-w-md">
            Не можешь уснуть?
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            Попробуй это.
          </p>
          <p className="text-lg text-green-600 font-medium mb-8">
            Работает за 2 минуты.
          </p>
          
          {/* Социальное доказательство */}
          <div className="bg-gray-100 rounded-xl p-4 mb-8 max-w-sm">
            <p className="text-sm text-gray-600">
              <span className="text-green-600 font-semibold">83%</span> людей чувствуют облегчение после этого упражнения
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
            <span className="text-5xl">🧠</span>
          </div>
          <p className="text-lg mb-4 max-w-md leading-relaxed">
            Твоя нервная система сейчас в напряжении.
          </p>
          <p className="text-lg mb-8 max-w-md leading-relaxed">
            Мы её <span className="text-green-600 font-semibold">"выключим"</span> через дыхание и внимание.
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
            Цикл {Math.min(currentCycle, TOTAL_CYCLES)} из {TOTAL_CYCLES}
          </p>
          
          {/* Анимированный круг */}
          <div 
            className={`w-48 h-48 rounded-full mb-8 flex items-center justify-center transition-all duration-300 ${
              isInhaling ? 'bg-green-400' : isExhaling ? 'bg-blue-400' : isHolding ? 'bg-yellow-400' : 'bg-gray-300'
            }`}
            style={{ 
              transform: `scale(${circleScale})`,
              transition: 'background-color 0.5s ease'
            }}
          >
            <span className="text-2xl font-bold text-white">
              {displaySeconds()}
            </span>
          </div>

          {/* Инструкция */}
          <p className="text-xl font-medium mb-2">
            {phase === 'inhale' && '👆 Вдох'}
            {phase === 'hold' && '⏸ Задержка'}
            {phase === 'exhale' && '👇 Выдох'}
          </p>
          
          {/* Прогресс */}
          <div className="flex gap-1 mt-4">
            {Array.from({ length: TOTAL_CYCLES }).map((_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-full ${
                  i < currentCycle - 1 ? 'bg-green-500' : i === currentCycle - 1 ? 'bg-green-500 animate-pulse' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* ===== ЭКРАН 4: ФОКУС ВНИМАНИЯ ===== */}
      {screen === 'focus' && (
        <div className="flex flex-col items-center animate-fade-in">
          <div className="mb-8">
            <span className="text-5xl">🔍</span>
          </div>
          <p className="text-lg mb-4 max-w-md leading-relaxed">
            Теперь обрати внимание на тело.
          </p>
          <p className="text-lg mb-8 max-w-md leading-relaxed">
            Где есть напряжение — просто наблюдай.
          </p>
          
          {/* Таймер */}
          <div className="text-4xl font-bold text-green-600 mb-8">
            {focusSeconds} сек
          </div>

          {/* Прогресс-бар */}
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
            Стало немного спокойнее?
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
            Хочешь, чтобы специалист помог тебе уснуть уже сегодня?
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

      {/* CSS для анимаций */}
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
