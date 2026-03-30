/**
 * Lead API client for Mini MH
 * Sends leads to /api/leads endpoint (CRM + Sheets + Telegram)
 */

export type LeadInput = {
  specialist_id?: string;
  mh_segment_code: string;
  issue_type: string;
  video_id?: string;
  hook_id?: string;
  campaign_id?: string;
  contact_channel: string;
  contact_value: string;
  name?: string;
  helped?: boolean;
  time_on_page_sec?: number;
  utm_source?: string;
};

export type LeadFull = LeadInput & {
  crm_lead_id?: string;
  created_at: string;
};

export type ChannelStatus = 'ok' | 'error';

export type LeadResponse = {
  lead: LeadFull | null;
  channels: {
    sheets: ChannelStatus;
    crm: ChannelStatus;
    telegram: ChannelStatus;
  };
};

/**
 * Определяет канал связи по контакту
 */
function detectChannel(contact: string): { channel: string; value: string } {
  const lower = contact.toLowerCase().trim();

  if (lower.startsWith('@') || lower.includes('telegram')) {
    return { channel: 'telegram', value: contact.trim() };
  }
  if (lower.includes('@') && !lower.startsWith('@')) {
    return { channel: 'email', value: contact.trim() };
  }
  if (/^[\d\s\-\+\(\)]+$/.test(lower)) {
    return { channel: 'phone', value: contact.replace(/\s/g, '') };
  }

  return { channel: 'in_app', value: contact.trim() };
}

/**
 * Отправляет лид через /api/leads endpoint
 * (CRM + Google Sheets + Telegram)
 */
export async function sendLead(data: {
  name: string;
  contact: string;
  mh_segment_code: string;
  issue_type: string;
  score: number;
  note?: string;
  source?: string;
  campaign_id?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}): Promise<LeadResponse> {
  const { channel, value } = detectChannel(data.contact);

  const payload: LeadInput = {
    specialist_id: undefined, // можно добавить при необходимости
    mh_segment_code: data.mh_segment_code,
    issue_type: data.issue_type,
    video_id: undefined,
    hook_id: undefined,
    campaign_id: data.campaign_id,
    contact_channel: channel,
    contact_value: value,
    name: data.name,
    helped: data.score >= 7, // score >= 7 считается "помогло"
    time_on_page_sec: undefined,
    utm_source: data.utm_source,
  };

  try {
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => '');
      console.error('❌ Leads API error:', res.status, errorText);
      return {
        lead: null,
        channels: { sheets: 'error', crm: 'error', telegram: 'error' },
      };
    }

    const result: LeadResponse = await res.json();
    console.log('✅ Lead processed:', result.channels);
    return result;
  } catch (err) {
    console.error('❌ Failed to send lead:', err);
    return {
      lead: null,
      channels: { sheets: 'error', crm: 'error', telegram: 'error' },
    };
  }
}