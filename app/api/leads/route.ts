import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const CRM_URL = process.env.NEXT_PUBLIC_CRM_API_URL || 'http://localhost:3001'
const SHEETS_URL = process.env.GOOGLE_APPS_SCRIPT_URL
const TELEGRAM_TOKEN = process.env.TELEGRAM_BOT_TOKEN
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '@mini_mh_bot'

// ============================================
// Types (по ТЗ)
export type LeadInput = {
  specialist_id?: string
  mh_segment_code: string
  issue_type: string
  video_id?: string
  hook_id?: string
  campaign_id?: string
  contact_channel: string
  contact_value: string
  name?: string
  helped?: boolean
  time_on_page_sec?: number
  utm_source?: string
}

export type LeadFull = LeadInput & {
  crm_lead_id?: string
  created_at: string
}

type ChannelStatus = 'ok' | 'error'

// ============================================
// Input Schema
const leadSchema = z.object({
  specialist_id: z.string().uuid().optional(),
  mh_segment_code: z.string().min(1),
  issue_type: z.enum(['sleep', 'anxiety', 'overload', 'other']),
  video_id: z.string().optional(),
  hook_id: z.string().optional(),
  campaign_id: z.string().optional(),
  contact_channel: z.enum(['telegram', 'vk', 'email', 'phone', 'in_app', 'other']),
  contact_value: z.string().min(1),
  name: z.string().optional(),
  helped: z.boolean().optional(),
  time_on_page_sec: z.number().optional(),
  utm_source: z.string().optional(),
})

// ============================================
// 1. Google Sheets (критический резерв)
async function appendToSheets(lead: LeadFull): Promise<ChannelStatus> {
  if (!SHEETS_URL) {
    console.error('❌ GOOGLE_APPS_SCRIPT_URL not configured')
    return 'error'
  }

  try {
    const payload = [
      new Date(lead.created_at).toLocaleString('ru-RU'), // Timestamp RU
      lead.crm_lead_id || '', // CRM ID (может быть пустым)
      lead.video_id || '',
      lead.hook_id || '',
      lead.campaign_id || '',
      lead.issue_type,
      lead.name || '',
      lead.contact_value,
      lead.contact_channel,
      lead.helped ? 'Да' : 'Нет',
      lead.time_on_page_sec || 0,
      lead.utm_source || '',
      lead.specialist_id || '',
      `crm_${lead.crm_lead_id ? 'ok' : 'error'}` // Каналы статус
    ]

    const res = await fetch(SHEETS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: payload })
    })

    if (res.ok) {
      console.log('✅ Lead saved to Google Sheets')
      return 'ok'
    } else {
      console.error('❌ Sheets error:', await res.text())
      return 'error'
    }
  } catch (error) {
    console.error('❌ Sheets append failed:', error)
    return 'error'
  }
}

// ============================================
// 2. Mini CRM (основной канал)
async function createInCrm(input: LeadInput): Promise<{ crm_lead_id: string } | null> {
  try {
    const res = await fetch(`${CRM_URL}/api/public/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    })

    if (res.ok) {
      const result = await res.json()
      console.log('✅ Lead saved to CRM:', result.id)
      return { crm_lead_id: result.id }
    } else {
      console.error('❌ CRM error:', res.status, await res.text())
      return null
    }
  } catch (error) {
    console.error('❌ CRM request failed:', error)
    return null
  }
}

// ============================================
// 3. Telegram notify (best-effort)
async function notifyTelegram(lead: LeadFull): Promise<ChannelStatus> {
  if (!TELEGRAM_TOKEN) {
    console.log('⚠️ No TELEGRAM_BOT_TOKEN - skipping')
    return 'error'
  }

  try {
    const message = `🧠 *Новый лид*

*Тип:* ${lead.issue_type}
*Протокол:* ${lead.mh_segment_code}
${lead.video_id ? `*Видео:* ${lead.video_id}` : ''}
${lead.hook_id ? `*Хук:* ${lead.hook_id}` : ''}
${lead.campaign_id ? `*Кампания:* ${lead.campaign_id}` : ''}
*Имя:* ${lead.name || 'Не указано'}
*Контакт:* ${lead.contact_value} (${lead.contact_channel})
${lead.helped !== undefined ? `*Помогло:* ${lead.helped ? 'Да' : 'Нет'}` : ''}
*Время:* ${lead.time_on_page_sec || 0} сек
*Источник:* ${lead.utm_source || 'organic'}
${lead.specialist_id ? `*Специалист:* ${lead.specialist_id}` : ''}
${lead.crm_lead_id ? `*CRM ID:* ${lead.crm_lead_id}` : ''}`

    await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: 'Markdown'
      })
    })

    console.log('✅ Telegram notification sent')
    return 'ok'
  } catch (error) {
    console.error('❌ Telegram error:', error)
    return 'error'
  }
}

// ============================================
// MAIN: POST /api/leads
export async function POST(request: NextRequest) {
  try {
    // Валидация
    const body = await request.json()
    const validated = leadSchema.safeParse(body)
    if (!validated.success) {
      return NextResponse.json({ error: validated.error.errors }, { status: 400 })
    }

    const input = validated.data
    const created_at = new Date().toISOString()
    const leadBase: LeadFull = { ...input, created_at }

    console.log('📥 New lead:', input)

    // 1. Google Sheets (резерв)
    const sheetsStatus = await appendToSheets(leadBase)

    // 2. CRM
    const crmResult = await createInCrm(input)
    const fullLead: LeadFull = { ...leadBase, crm_lead_id: crmResult?.crm_lead_id }

    // 3. Telegram
    const telegramStatus = await notifyTelegram(fullLead)

    // 4. Финальный статус
    const crmStatus = crmResult ? 'ok' : 'error'
    const atLeastOneMainOk = sheetsStatus === 'ok' || crmStatus === 'ok'

    const result = {
      lead: atLeastOneMainOk ? fullLead : null,
      channels: {
        sheets: sheetsStatus,
        crm: crmStatus,
        telegram: telegramStatus
      }
    }

    console.log('📤 Lead processed:', result.channels)
    return NextResponse.json(result)

  } catch (error) {
    console.error('💥 Fatal error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

