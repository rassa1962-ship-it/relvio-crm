/**
 * CRM API client for Mini MH
 * Sends leads to Mini CRM via /api/public/leads
 */

// Используем прокси на фронтенде для rate limiting
// В продакшне это будет работать через Vercel API
const CRM_API_URL = process.env.NEXT_PUBLIC_CRM_API_URL || '/api/public/leads'

// Твой specialist_id в Mini CRM
const DEFAULT_SPECIALIST_ID = '3a955f0f-d419-46df-bf97-a116d12fadf1'

// mini-mh/lib/crmApi.ts

const CRM_BACKEND_URL = process.env.NEXT_PUBLIC_CRM_API_URL || 'http://localhost:3001';

export type CreateLeadPayload = {
  name: string;
  phone?: string;
  email?: string;
  source?: string;
  comment?: string;
};

export type LeadDto = {
  id: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  source?: string | null;
  comment?: string | null;
  createdAt: string;
};

export async function createLead(payload: CreateLeadPayload): Promise<LeadDto> {
  const res = await fetch(`${CRM_BACKEND_URL}/api/public/leads`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Failed to create lead: ${res.status} ${text}`);
  }

  return res.json();
}
// ============================================
// Types
// ============================================

export type IssueType = 'sleep' | 'anxiety' | 'overload' | 'other'

export interface LeadData {
  name: string
  contact: string
  mh_segment_code: string
  issue_type: IssueType
  score: number
  note?: string
  source?: string
  campaign_id?: string
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
}

export interface CRMSendResult {
  id: string
  specialist_id: string
  mh_segment_code: string
  contact_channel: string
  contact_value: string
  status: string
  created_at: string
}

// ============================================
// Channel Detection
// ============================================

function detectChannel(contact: string): { channel: string; value: string } {
  const lower = contact.toLowerCase().trim()
  
  if (lower.startsWith('@') || lower.includes('telegram')) {
    return { channel: 'telegram', value: contact.trim() }
  }
  if (lower.includes('@')) {
    return { channel: 'email', value: contact.trim() }
  }
  if (/^[\d\s\-\+\(\)]+$/.test(lower)) {
    return { channel: 'phone', value: contact.replace(/\s/g, '') }
  }
  
  return { channel: 'in_app', value: contact.trim() }
}

// ============================================
// Retry Logic
// ============================================

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retries: number = 3,
  delay: number = 1000
): Promise<Response> {
  let lastError: Error | null = null
  
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, options)
      return res
    } catch (err) {
      lastError = err as Error
      console.warn(`⚠️ Attempt ${attempt}/${retries} failed:`, err)
      
      if (attempt < retries) {
        await new Promise(resolve => setTimeout(resolve, delay * attempt))
      }
    }
  }
  
  throw lastError
}

// ============================================
// Send Lead to CRM
// ============================================

export async function sendLeadToCRM(data: LeadData): Promise<CRMSendResult | null> {
  try {
    const { channel, value } = detectChannel(data.contact)
    
    const payload = {
      specialist_id: DEFAULT_SPECIALIST_ID,
      mh_segment_code: data.mh_segment_code,
      issue_type: data.issue_type,
      contact_channel: channel,
      contact_value: value,
      meta: {
        name: data.name,
        score: data.score,
        note: data.note || null,
        source: data.source || 'organic',
        campaign_id: data.campaign_id || null,
        utm_source: data.utm_source || null,
        utm_medium: data.utm_medium || null,
        utm_campaign: data.utm_campaign || null,
      }
    }

    console.log('📤 Sending lead to CRM:', payload)

    const res = await fetchWithRetry(CRM_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    }, 3, 1000)

    if (!res.ok) {
      const errorText = await res.text()
      console.error('❌ CRM API error:', res.status, errorText)
      throw new Error(`CRM API returned ${res.status}`)
    }

    const result = await res.json()
    console.log('✅ Lead saved to CRM:', result)
    
    return result as CRMSendResult
  } catch (err) {
    console.error('❌ Failed to send lead to CRM:', err)
    return null
  }
}
