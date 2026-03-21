# Mini MH — Product Specification (Updated 2026-03-21)

## 1. Overview

### 1.1 Purpose
Mini MH is a lead conversion system in the mental health niche. The system provides instant value through exercises, captures contacts, and delivers warm leads to specialists.

### 1.2 Problem
Users visiting mental health landing pages often leave without leaving contact details. Without instant value, conversion suffers.

### 1.3 Solution
Micro-exercises providing instant relief (2-3 minutes) → User feels better → User is ready to leave contact.

### 1.4 Target Audience
- Adults with sleep, anxiety, stress issues
- People seeking mental health support
- Age 25-55, Russian-speaking market

---

## 2. Product Overview

### 2.1 Core Features

| Feature | Status | Description |
|---------|--------|-------------|
| Sleep Exercise | ✅ Done | Breathing exercise 4-2-6 |
| CRM Integration | ✅ Done | Lead capture to Mini CRM |
| Event Analytics | ✅ Done | Track key steps |
| UTM Parameters | ✅ Done | Source tracking |
| Session ID | ✅ Done | Anonymous tracking |
| Retry Logic | ✅ Done | Retry on failure |
| Rate Limiting | 🔄 Backend | API protection |
| Exercise Library | 🔄 Planned | 10+ exercises |
| User Dashboard | 📋 Backlog | Progress tracking |

### 2.2 User Flow

```
User lands (with or without UTM)
       ↓
User starts exercise → event: exercise_started
       ↓
Exercise provides instant value (2-3 min)
       ↓
Exercise completed → event: exercise_completed
       ↓
"Feeling better?" → User confirms
       ↓
Lead form → event: lead_form_opened
       ↓
Lead sent to CRM → event: lead_submitted
       ↓
Specialist receives notification
```

### 2.3 Exercise Flow (6 Screens)

1. **Hook** — "Can't sleep? Try this. Works in 2 minutes."
2. **Context** — Explanation about nervous system
3. **Exercise** — Breathing with timer and animation
4. **Focus** — Body scan (25 seconds)
5. **Completion** — "Feeling calmer?"
6. **Lead Capture** — Contact form → CRM

---

## 3. Exercise Library

### 3.1 Current Exercises

| ID | Name | Slug | Pattern | Issue Type |
|----|------|------|---------|------------|
| 1 | Sleep | `/sleep-exercise` | 4-2-6 breathing | sleep |

### 3.2 Planned Exercises

| ID | Name | Issue Type | Pattern |
|----|------|-----------|---------|
| 2 | Anxiety | anxiety | 5-4-3-2-1 grounding |
| 3 | Focus | overload | Pomodoro 25-5 |
| 4 | Procrastination | overload | 2-minute rule |
| 5 | Relations | other | I-messages |
| 6 | Panic | anxiety | Box breathing |

---

## 4. Technical Specifications

### 4.1 Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Frontend | Next.js | 16.2.0 |
| Language | TypeScript | 5.x |
| Styles | Tailwind CSS | 4.x |
| Database | Supabase | — |
| CRM | Mini CRM API | — |

### 4.2 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Mini MH System                          │
├─────────────┬─────────────────┬─────────────────────────────┤
│   Frontend │    Backend      │           CRM               │
│  (Next.js) │  (Mini API)    │       (Mini CRM)            │
│             │                 │                             │
│   Port:3002│   Port:3001    │     Port:3000              │
└─────────────┴─────────────────┴─────────────────────────────┘
```

### 4.3 API Endpoints

#### POST /api/public/leads
Lead capture to CRM.

#### POST /api/public/events
Event analytics.

---

## 5. Data Structures

### 5.1 Lead Payload (Updated)

```typescript
{
  specialist_id: string;
  mh_segment_code: string;           // 'sleep_exercise_converter'
  issue_type: 'sleep' | 'anxiety' | 'overload' | 'other'; // NEW
  contact_channel: 'telegram' | 'email' | 'phone' | 'in_app';
  contact_value: string;
  meta: {
    name?: string;
    score: number;
    note?: string;
    source: string;                  // 'reel_1', 'tiktok_1', 'organic'
    campaign_id?: string;            // NEW
    utm_source?: string;             // NEW
    utm_medium?: string;             // NEW
    utm_campaign?: string;           // NEW
  };
}
```

### 5.2 Events

| Event | Description |
|-------|-------------|
| exercise_started | User started exercise |
| exercise_completed | Exercise completed |
| lead_form_opened | Contact form opened |
| lead_submitted | Lead successfully submitted |

### 5.3 Event Payload

```typescript
{
  name: 'exercise_started' | 'exercise_completed' | 'lead_form_opened' | 'lead_submitted';
  exercise_code: string;           // 'sleep_exercise'
  issue_type: string;              // 'sleep'
  source?: string;                 // 'reel_1'
  campaign_id?: string;
  timestamp?: string;
  session_id?: string;             // Anonymous UUID
  device_type?: string;            // 'mobile' | 'desktop' | 'tablet'
  browser?: string;                // 'chrome' | 'safari' | 'firefox'
  language?: string;               // 'ru-RU'
  referrer?: string;
  time_on_page?: number;           // seconds
}
```

---

## 6. Segments

| Exercise | Segment Code | Issue Type | Score Range |
|----------|--------------|------------|-------------|
| Sleep | `sleep_exercise_converter` | sleep | 5-8 |
| Anxiety | `anxiety_converter` | anxiety | TBD |
| Future | `{slug}_converter` | other | TBD |

---

## 7. Success Metrics

### 7.1 MVP Metrics

| Metric | Goal | Current |
|--------|------|---------|
| Conversion exercise → lead | 20-30% | TBD |
| Time on exercise | 2-3 min | TBD |
| Bounce rate | <50% | TBD |

### 7.2 Analytics Metrics

| Metric | Description |
|--------|-------------|
| exercise_started_count | Exercises started |
| exercise_completed_count | Exercises completed |
| lead_form_opened_count | Forms opened |
| lead_submitted_count | Leads submitted |
| conversion_rate | lead / started |
| avg_time_on_page | Average time on page |

---

## 8. Security

- [x] PII cleanup after submission
- [x] Retry logic (3 attempts)
- [x] Rate limiting (planned)
- [x] Backend validation

---

## 9. Compliance

- [ ] Privacy Policy
- [ ] Terms of Service
- [ ] Cookie Consent (GDPR)
- [ ] Data Storage Policy

---

*Document Version: 2.0*
*Last Updated: 2026-03-21*
