/**
 * Analytics module for Mini MH
 * Handles session tracking, UTMs, device info, and event logging
 */

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

// ============================================
// Types
// ============================================

export interface LeadPayload {
  name: string
  contact: string
  mh_segment_code: string
  issue_type: 'sleep' | 'anxiety' | 'overload' | 'other'
  score: number
  note?: string
  source?: string
  campaign_id?: string
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
}

export interface EventData {
  name: string
  exercise_code: string
  issue_type: string
  source?: string
  campaign_id?: string
  timestamp: string
  session_id: string
  device_type?: string
  browser?: string
  language?: string
  referrer?: string
  time_on_page?: number
}

// ============================================
// Exercise Configuration
// ============================================

export const EXERCISE_CONFIG = {
  sleep: {
    exercise_code: 'sleep_exercise',
    issue_type: 'sleep' as const,
    name: 'Сон',
  },
  anxiety: {
    exercise_code: 'anxiety_exercise',
    issue_type: 'anxiety' as const,
    name: 'Тревога',
  },
  overload: {
    exercise_code: 'overload_exercise',
    issue_type: 'overload' as const,
    name: 'Перегруз',
  },
}

// ============================================
// Session ID (anonymous UUID)
// ============================================

const SESSION_KEY = 'mini_mh_session_id'

export function getSessionId(): string {
  if (typeof window === 'undefined') return ''

  let sessionId = localStorage.getItem(SESSION_KEY)
  if (!sessionId) {
    sessionId = crypto.randomUUID()
    localStorage.setItem(SESSION_KEY, sessionId)
  }
  return sessionId
}

// ============================================
// UTMs & Campaign from URL
// ============================================

export interface UTMPars {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  campaign_id?: string
}

export function parseUTMs(search: string = ''): UTMPars {
  if (typeof window === 'undefined') return {}
  
  const params = new URLSearchParams(search)
  
  return {
    utm_source: params.get('utm_source') || undefined,
    utm_medium: params.get('utm_medium') || undefined,
    utm_campaign: params.get('utm_campaign') || undefined,
    campaign_id: params.get('campaign_id') || params.get('utm_content') || undefined,
  }
}

// ============================================
// Device Info (non-PII)
// ============================================

export function getDeviceInfo(): {
  device_type: 'mobile' | 'desktop' | 'tablet'
  browser: string
  language: string
} {
  if (typeof window === 'undefined') {
    return { device_type: 'desktop', browser: 'unknown', language: 'unknown' }
  }

  const ua = navigator.userAgent.toLowerCase()
  
  let device_type: 'mobile' | 'desktop' | 'tablet' = 'desktop'
  if (/mobile|android|iphone|ipod|blackberry|windows phone/.test(ua)) {
    device_type = 'mobile'
  } else if (/ipad|tablet/.test(ua)) {
    device_type = 'tablet'
  }

  let browser = 'unknown'
  if (/chrome/.test(ua) && !/edge/.test(ua)) browser = 'chrome'
  else if (/safari/.test(ua) && !/chrome/.test(ua)) browser = 'safari'
  else if (/firefox/.test(ua)) browser = 'firefox'
  else if (/edge/.test(ua)) browser = 'edge'

  return {
    device_type,
    browser,
    language: navigator.language || 'unknown',
  }
}

// ============================================
// Event Logger
// ============================================

export async function logEvent(eventData: Omit<EventData, 'timestamp' | 'session_id' | 'device_type' | 'browser' | 'language' | 'referrer'>): Promise<void> {
  const deviceInfo = getDeviceInfo()
  const sessionId = getSessionId()
  
  const fullEvent: EventData = {
    ...eventData,
    timestamp: new Date().toISOString(),
    session_id: sessionId,
    device_type: deviceInfo.device_type,
    browser: deviceInfo.browser,
    language: deviceInfo.language,
    referrer: typeof document !== 'undefined' ? document.referrer : undefined,
  }

  // Log to console (dev mode)
  console.log('📊 Event:', fullEvent)

  // Send to API (if endpoint exists)
  try {
    await fetch('/api/public/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fullEvent),
    }).catch(() => {
      // Silently fail - analytics is non-blocking
    })
  } catch {
    // Ignore errors
  }
}

// ============================================
// Time on Page Tracker
// ============================================

export function useTimeOnPage(): number {
  const [time, setTime] = useState(0)

  useEffect(() => {
    const start = Date.now()
    const interval = setInterval(() => {
      setTime(Math.floor((Date.now() - start) / 1000))
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  return time
}

// ============================================
// Hook: Initialize Analytics
// ============================================

export function useAnalytics(exerciseCode: string, issueType: 'sleep' | 'anxiety' | 'overload' | 'other') {
  const [initialized, setInitialized] = useState(false)
  const [pageStartTime] = useState(() => Date.now())

  // Initialize on mount
  useEffect(() => {
    // Get session ID (creates if not exists)
    getSessionId()
    setInitialized(true)
  }, [])

  // Track time when leaving
  const getTimeOnPage = () => {
    return Math.floor((Date.now() - pageStartTime) / 1000)
  }

  return {
    initialized,
    getTimeOnPage,
    sessionId: getSessionId(),
    deviceInfo: getDeviceInfo(),
  }
}
