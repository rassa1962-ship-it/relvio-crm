import { NextRequest, NextResponse } from 'next/server'

// ============================================
// Types
// ============================================

interface EventPayload {
  name: string
  exercise_code: string
  issue_type: string
  source?: string
  campaign_id?: string
  timestamp?: string
  session_id?: string
  device_type?: string
  browser?: string
  language?: string
  referrer?: string
  time_on_page?: number
}

// ============================================
// In-memory storage (for development)
// In production, this would go to Supabase
// ============================================

const events: EventPayload[] = []

// ============================================
// POST /api/public/events
// ============================================

export async function POST(request: NextRequest) {
  try {
    const body: EventPayload = await request.json()

    // Validate required fields
    if (!body.name || !body.exercise_code) {
      return NextResponse.json(
        { error: 'Missing required fields: name, exercise_code' },
        { status: 400 }
      )
    }

    // Validate event name
    const validEvents = [
      'exercise_started',
      'exercise_completed',
      'lead_form_opened',
      'lead_submitted'
    ]

    if (!validEvents.includes(body.name)) {
      return NextResponse.json(
        { error: `Invalid event name. Must be one of: ${validEvents.join(', ')}` },
        { status: 400 }
      )
    }

    // Add timestamp if not provided
    const event: EventPayload = {
      ...body,
      timestamp: body.timestamp || new Date().toISOString(),
    }

    // Store event (in memory for now)
    events.push(event)

    // Log to console (for debugging)
    console.log('📊 Event received:', event)

    return NextResponse.json({
      success: true,
      event_count: events.length
    })
  } catch (error) {
    console.error('❌ Error processing event:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// ============================================
// GET /api/public/events (for debugging)
// ============================================

export async function GET() {
  return NextResponse.json({
    events: events.slice(-50), // Last 50 events
    total: events.length
  })
}
