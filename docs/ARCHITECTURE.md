# Mini MH — Architecture

## 1. System Overview

### 1.1 High-Level Architecture

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                              Mini MH System                                    │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────┐    ┌──────────────────┐    ┌───────────────────────┐     │
│  │   Frontend   │    │      Backend     │    │         CRM           │     │
│  │  (Next.js)  │───▶│  (Mini API)     │───▶│     (Mini CRM)       │     │
│  │              │    │                  │    │                       │     │
│  │  Port: 3002 │    │   Port: 3001    │    │     Port: 3000       │     │
│  └──────────────┘    └──────────────────┘    └───────────────────────┘     │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Component Responsibilities

| Component | Responsibility | Tech |
|-----------|----------------|------|
| Frontend | Exercise delivery, UI | Next.js 16 |
| Backend | Business logic, validation | Node.js / Mini API |
| CRM | Lead storage, specialist assignment | Mini CRM |

---

## 2. Frontend Architecture

### 2.1 Directory Structure

```
app/
├── page.tsx              # Landing page
├── layout.tsx           # Root layout
├── globals.css           # Global styles
│
├── exercises/            # Exercise pages
│   ├── sleep-exercise/
│   │   └── page.tsx    # Sleep exercise (MVP)
│   └── [slug]/          # Dynamic exercise routes (future)
│       ├── page.tsx
│       └── config.ts
│
├── lead/                # Lead capture (legacy)
├── signal/              # Signal/score page (legacy)
└── thanks/              # Thank you page
```

### 2.2 Component Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    ExercisePage (app/exercises/[slug])          │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐     │
│  │  HookScreen │  │ContextScreen│  │ ExerciseScreen  │     │
│  └─────────────┘  └─────────────┘  └─────────────────┘     │
│          │                │                   │                │
│          └────────────────┴───────────────────┘                │
│                           │                                   │
│                    ┌──────▼──────┐                           │
│                    │ ScreenRouter │                           │
│                    └──────┬──────┘                           │
│                           │                                   │
│  ┌───────────────────────┼───────────────────────────────┐    │
│  │                       ▼                               │    │
│  │  ┌──────────┐  ┌──────────┐  ┌────────────────┐  │    │
│  │  │Breathing │  │  Timer   │  │ ProgressDots   │  │    │
│  │  │ Circle   │  │          │  │                │  │    │
│  │  └──────────┘  └──────────┘  └────────────────┘  │    │
│  │                                                       │    │
│  └───────────────────────────────────────────────────────┘    │
│                           │                                   │
│                           ▼                                   │
│                    ┌──────────────┐                        │
│                    │  LeadForm    │                        │
│                    └──────────────┘                        │
│                                                               │
└───────────────────────────────────────────────────────────────┘
```

### 2.3 State Management

| State | Type | Purpose |
|-------|------|---------|
| `screen` | enum | Current exercise screen |
| `phase` | enum | Breathing phase (inhale/hold/exhale) |
| `currentCycle` | number | Current cycle number |
| `secondsLeft` | number | Countdown timer |
| `circleScale` | number | Animation state |
| `feelBetter` | boolean/null | User feedback |
| `focusSeconds` | number | Focus timer |

---

## 3. Data Flow

### 3.1 Lead Capture Flow

```
1. User completes exercise
        ↓
2. User clicks "Feel better? → Yes"
        ↓
3. Navigate to lead screen
        ↓
4. User enters contact info
        ↓
5. Form submission (handleSubmitLead)
        ↓
6. Call sendLeadToCRM()
        ↓
7. POST to /api/public/leads
        ↓
8. Backend validates & stores
        ↓
9. Redirect to /thanks
```

### 3.2 Exercise Timer Flow

```
useEffect [exercise screen]
        ↓
setInterval (1000ms)
        ↓
secondsLeft - 1
        ↓
secondsLeft <= 1?
        ├─ YES → transition to next phase
        │         setPhase()
        │         reset secondsLeft
        └─ NO → continue countdown
```

---

## 4. API Design

### 4.1 Lead Submission

**Endpoint:** `POST /api/public/leads`

**Request:**
```typescript
{
  specialist_id: string;
  mh_segment_code: string;
  contact_channel: 'telegram' | 'email' | 'phone' | 'in_app';
  contact_value: string;
  meta: {
    name?: string;
    score: number;
    note?: string;
    source: string;
  };
}
```

**Response (Success):**
```json
{
  "id": "uuid",
  "specialist_id": "uuid",
  "mh_segment_code": "sleep_exercise_converter",
  "contact_channel": "telegram",
  "contact_value": "@username",
  "status": "new",
  "created_at": "2026-03-21T12:00:00Z"
}
```

**Response (Error):**
```json
{
  "error": "Validation error message"
}
```

---

## 5. Environment Configuration

### 5.1 Port Configuration

| Service | Port | Description |
|---------|------|-------------|
| Frontend | 3002 | Next.js dev server |
| Backend | 3001 | Mini API |
| CRM | 3000 | Mini CRM UI |

### 5.2 Environment Variables

```env
# CRM API URL
NEXT_PUBLIC_CRM_API_URL=http://localhost:3001/api/public/leads

# Supabase (future)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# Analytics (future)
NEXT_PUBLIC_GA_ID=
NEXT_PUBLIC_YM_ID=
```

---

## 6. Security Considerations

### 6.1 Client-Side Security
- Environment variables prefixed with `NEXT_PUBLIC_` are exposed to browser
- Sensitive keys must not use this prefix

### 6.2 API Security
- CORS configuration for allowed origins
- Rate limiting on lead submission
- Input validation on all fields

### 6.3 Data Protection
- No PII stored in frontend state after submission
- Contact data encrypted in transit (HTTPS)

---

## 7. Performance

### 7.1 Bundle Optimization
- Dynamic imports for exercise components
- Image optimization with Next.js Image
- Font optimization with next/font

### 7.2 Core Web Vitals Targets
| Metric | Target |
|--------|--------|
| LCP | < 2.5s |
| FID | < 100ms |
| CLS | < 0.1 |

### 7.3 Caching Strategy
- Static assets: `Cache-Control: public, max-age=31536000, immutable`
- API responses: `Cache-Control: no-store`

---

*Document Version: 1.0*
*Last Updated: 2026-03-21*
