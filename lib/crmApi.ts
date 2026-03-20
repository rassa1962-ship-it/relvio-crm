/**
 * CRM API client for Mini MH
 * Sends leads to Mini CRM via /api/public/leads
 */

const CRM_API_URL = process.env.NEXT_PUBLIC_CRM_API_URL || 'http://localhost:3001/api/public/leads'

// Твой specialist_id в Mini CRM
const DEFAULT_SPECIALIST_ID = '3a955f0f-d419-46df-bf97-a116d12fadf1'

export interface LeadData {
  name: string
  contact: string
  mh_segment_code: string
  score: number
  note?: string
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

/**
 * Determine contact channel from contact string
 */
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

/**
 * Send lead to Mini CRM
 */
export async function sendLeadToCRM(data: LeadData): Promise<CRMSendResult | null> {
  try {
    const { channel, value } = detectChannel(data.contact)
    
    const payload = {
      specialist_id: DEFAULT_SPECIALIST_ID,
      mh_segment_code: data.mh_segment_code || 'ai_bridge_insomnia',
      contact_channel: channel,
      contact_value: value,
      meta: {
        name: data.name,
        score: data.score,
        note: data.note || null,
        source: 'mini_mh_app'
      }
    }

    console.log('📤 Sending lead to CRM:', payload)

    const res = await fetch(CRM_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })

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
