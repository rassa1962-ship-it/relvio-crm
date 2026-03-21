# Mini MH — API Documentation

## Base URL

```
Development: http://localhost:3001/api
Production:  https://api.mini-mh.com/api (future)
```

---

## Endpoints

### POST /leads

Create a new lead from exercise conversion.

#### Request

```http
POST /leads
Content-Type: application/json
```

```typescript
interface CreateLeadRequest {
  specialist_id: string;        // UUID of assigned specialist
  mh_segment_code: string;    // Exercise segment (e.g., "sleep_exercise_converter")
  contact_channel: ContactChannel;
  contact_value: string;
  meta?: {
    name?: string;
    score?: number;           // 1-10 rating of exercise effectiveness
    note?: string;
    source?: string;
  };
}

type ContactChannel = 'telegram' | 'email' | 'phone' | 'in_app';
```

#### Response

**Success (201 Created):**
```json
{
  "id": "a60332b3-3d74-4711-bd14-073af804cc3e",
  "specialist_id": "671ea27d-4566-4690-bbbb-580d7f5e7c12",
  "client_id": null,
  "campaign_id": null,
  "mh_segment_code": "sleep_exercise_converter",
  "contact_channel": "telegram",
  "contact_value": "@username",
  "status": "new",
  "created_at": "2026-03-20T22:13:51.937271+00:00",
  "updated_at": "2026-03-20T22:13:51.937271+00:00",
  "meta": {
    "name": "Test User",
    "score": 8
  },
  "assigned_at": "2026-03-20T22:13:51.244+00:00",
  "first_contact_at": null,
  "price": null,
  "paid_at": null
}
```

**Error (400 Bad Request):**
```json
{
  "error": "Validation error: specialist_id is required"
}
```

**Error (500 Internal Server Error):**
```json
{
  "error": "Internal error"
}
```

---

## Channel Detection

The frontend uses automatic channel detection:

```typescript
function detectChannel(contact: string): { channel: ContactChannel; value: string } {
  const lower = contact.toLowerCase().trim();
  
  if (lower.startsWith('@') || lower.includes('telegram')) {
    return { channel: 'telegram', value: contact.trim() };
  }
  if (lower.includes('@')) {
    return { channel: 'email', value: contact.trim() };
  }
  if (/^[\d\s\-\+\(\)]+$/.test(lower)) {
    return { channel: 'phone', value: contact.replace(/\s/g, '') };
  }
  
  return { channel: 'in_app', value: contact.trim() };
}
```

---

## Segment Codes

| Exercise | Segment Code | Description |
|----------|--------------|-------------|
| Sleep | `sleep_exercise_converter` | 4-2-6 breathing |
| Future | `{slug}_converter` | Dynamic based on exercise |

---

## Frontend Integration

### Installation

```typescript
// lib/crmApi.ts
import { sendLeadToCRM } from './crmApi';
```

### Usage

```typescript
import { sendLeadToCRM } from '@/lib/crmApi';

async function handleSubmit(e: React.FormEvent) {
  e.preventDefault();
  
  const result = await sendLeadToCRM({
    name: 'User Name',           // Optional
    contact: '@telegram',        // Required
    mh_segment_code: 'sleep_exercise_converter',
    score: 8,                    // 1-10
    note: 'Exercise helped me relax'
  });
  
  if (result) {
    // Success - redirect to thanks
    router.push('/thanks');
  } else {
    // Error - show message
    setError('Failed to submit');
  }
}
```

### Error Handling

```typescript
try {
  const result = await sendLeadToCRM(data);
  
  if (result) {
    // Success
    console.log('Lead created:', result.id);
  }
} catch (error) {
  // Handle error
  console.error('Failed:', error);
}
```

---

## Rate Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| POST /leads | 100 requests | 1 minute |

---

## Authentication

Currently no authentication required for lead submission (public endpoint).

**Future:** API key authentication for admin endpoints.

---

## Webhooks (Future)

```typescript
interface WebhookPayload {
  event: 'lead.created' | 'lead.assigned' | 'lead.status_changed';
  data: {
    id: string;
    status: string;
    // ... other fields
  };
  timestamp: string;
}
```

---

## Changelog

### 2026-03-21
- Initial API documentation
- Lead submission endpoint documented
- Channel detection logic documented

---

*Document Version: 1.0*
*Last Updated: 2026-03-21*
