import { NextRequest, NextResponse } from 'next/server'

// ============================================
// Rate Limiting (Simple In-Memory)
// ============================================

// Простая реализация rate limiting в памяти
// Для продакшна использовать Redis или external сервис

interface RateLimitEntry {
  count: number
  resetTime: number
}

const rateLimitStore = new Map<string, RateLimitEntry>()

// Лимиты
const RATE_LIMIT_WINDOW = 60 * 1000 // 1 минута в мс
const MAX_REQUESTS_LEADS = 5 // 5 запросов в минуту для лидов
const MAX_REQUESTS_EVENTS = 30 // 30 запросов в минуту для событий

// ============================================
// Helper: Get Client IP
// ============================================

function getClientIP(request: NextRequest): string {
  // Проверяем x-forwarded-for (для прокси/load balancer)
  const forwardedFor = request.headers.get('x-forwarded-for')
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim()
  }
  
  // Проверяем x-real-ip
  const realIP = request.headers.get('x-real-ip')
  if (realIP) {
    return realIP
  }
  
  // Fallback: используем IP из connection
  return request.headers.get('forwarded')?.split('=')[1] || 'unknown'
}

// ============================================
// Helper: Check Rate Limit
// ============================================

function checkRateLimit(ip: string, type: 'leads' | 'events'): boolean {
  const now = Date.now()
  const maxRequests = type === 'leads' ? MAX_REQUESTS_LEADS : MAX_REQUESTS_EVENTS
  
  const entry = rateLimitStore.get(ip)
  
  if (!entry) {
    // Перший запрос
    rateLimitStore.set(ip, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW
    })
    return true
  }
  
  if (now > entry.resetTime) {
    // Время истекло - сбрасываем
    rateLimitStore.set(ip, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW
    })
    return true
  }
  
  if (entry.count >= maxRequests) {
    // Лимит превышен
    return false
  }
  
  // Увеличиваем счётчик
  entry.count++
  rateLimitStore.set(ip, entry)
  return true
}

// ============================================
// POST /api/public/leads
// ============================================

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request)
    
    // Проверяем rate limit для лидов
    if (!checkRateLimit(ip, 'leads')) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      )
    }
    
    const body = await request.json()
    
    // Валидация обязательных полей
    if (!body.mh_segment_code || !body.contact_channel || !body.contact_value) {
      return NextResponse.json(
        { error: 'Missing required fields: mh_segment_code, contact_channel, contact_value' },
        { status: 400 }
      )
    }
    
    // Валидация issue_type
    const validIssueTypes = ['sleep', 'anxiety', 'overload', 'other']
    if (body.issue_type && !validIssueTypes.includes(body.issue_type)) {
      return NextResponse.json(
        { error: `Invalid issue_type. Must be one of: ${validIssueTypes.join(', ')}` },
        { status: 400 }
      )
    }
    
    // Пересылаем на Mini CRM API
    const crmUrl = process.env.NEXT_PUBLIC_CRM_API_URL || 'http://localhost:3001/api/public/leads'
    
    const crmResponse = await fetch(crmUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    })
    
    if (!crmResponse.ok) {
      const errorText = await crmResponse.text()
      console.error('❌ CRM API error:', crmResponse.status, errorText)
      return NextResponse.json(
        { error: 'Failed to save lead' },
        { status: crmResponse.status }
      )
    }
    
    const result = await crmResponse.json()
    console.log('✅ Lead saved via proxy:', result)
    
    return NextResponse.json(result)
  } catch (error) {
    console.error('❌ Error processing lead:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// ============================================
// Cleanup: Периодическая очистка старых записей
// ============================================

// Запускаем очистку каждые 5 минут
setInterval(() => {
  const now = Date.now()
  for (const [ip, entry] of rateLimitStore.entries()) {
    if (now > entry.resetTime) {
      rateLimitStore.delete(ip)
    }
  }
}, 5 * 60 * 1000)
