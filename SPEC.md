# Mini MH — Product Specification

## 1. Overview

### 1.1 Purpose
Mini MH is a lead conversion system for the mental health niche. The system provides instant value through exercises, captures contacts, and delivers warm leads to specialists.

### 1.2 Problem Statement
Users visiting mental health landing pages often leave without taking action or leaving contact details. Without providing immediate value, conversion rates suffer.

### 1.3 Solution
Micro-exercises that deliver instant relief (2-3 minutes) → User feels better → User is willing to share contact.

### 1.4 Target Audience
- Adults experiencing sleep issues, anxiety, stress
- People seeking mental health support
- Ages 25-55, Russian-speaking market

---

## 2. Product Overview

### 2.1 Core Features

| Feature | Status | Description |
|---------|--------|-------------|
| Sleep Exercise | ✅ Live | Breathing exercise 4-2-6 pattern |
| CRM Integration | ✅ Live | Lead capture to Mini CRM |
| Exercise Library | 🔄 Planned | 10+ exercises planned |
| User Dashboard | 📋 Backlog | Progress tracking |

### 2.2 User Flow

```
User visits landing page
       ↓
User starts exercise
       ↓
Exercise delivers instant value (2-3 min)
       ↓
"Feel better?" → User confirms
       ↓
Contact capture form
       ↓
Lead delivered to CRM
       ↓
Specialist receives notification
```

### 2.3 Exercise Flow (6 screens)

1. **Hook** — "Can't sleep? Try this. Works in 2 minutes."
2. **Context** — Explanation of nervous system
3. **Exercise** — Breathing with timer and animation
4. **Focus** — Body scan (25 seconds)
5. **Completion** — "Feeling calmer?"
6. **Lead Capture** — Contact form → CRM

---

## 3. Exercise Library

### 3.1 Current Exercises

| ID | Name | Slug | Pattern | Duration |
|----|------|------|---------|----------|
| 1 | Sleep | `/sleep-exercise` | 4-2-6 breathing | 6 cycles |

### 3.2 Planned Exercises

| ID | Name | Pattern | Target |
|----|------|---------|--------|
| 2 | Rewoga | 5-4-3-2-1 grounding | Anxiety |
| 3 | Focus | Pomodoro 25-5 | Productivity |
| 4 | Procrastination | 2-minute rule | Motivation |
| 5 | Relations | I-messages | Couples |
| 6 | Panic | Box breathing | Acute anxiety |
| 7 | Self-esteem | Wheel of life | Self-worth |
| 8 | Grief | - | Loss processing |
| 9 | Anger | - | Emotional regulation |
| 10 | Loneliness | - | Connection |

---

## 4. Technical Specifications

### 4.1 Technology Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Frontend | Next.js | 16.2.0 |
| Language | TypeScript | 5.x |
| Styling | Tailwind CSS | 4.x |
| Database | Supabase | - |
| CRM | Mini CRM API | - |

### 4.2 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Mini MH System                         │
├─────────────┬─────────────────┬───────────────────────────┤
│   Frontend  │    Backend      │         CRM               │
│   (Next.js) │   (Mini API)    │      (Mini CRM)           │
│             │                 │                           │
│   Port:3002 │   Port:3001    │   Port:3000              │
└─────────────┴─────────────────┴───────────────────────────┘
```

### 4.3 API Integration

**Endpoint:** `POST /api/public/leads`

```typescript
interface LeadPayload {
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

---

## 5. Segment Codes

| Exercise | Segment Code | Score Range |
|----------|--------------|-------------|
| Sleep | `sleep_exercise_converter` | 5-8 |
| Future | `{slug}_converter` | TBD |

---

## 6. Success Metrics

### 6.1 MVP Metrics

| Metric | Target | Current |
|--------|--------|---------|
| Exercise → Lead conversion | 20-30% | TBD |
| Time on exercise | 2-3 min | TBD |
| Bounce rate | <50% | TBD |

### 6.2 Growth Metrics (Phase 2+)

- User retention (7-day return)
- Lead quality score
- Cost per lead (CPL)
- Return on investment (ROI)

---

## 7. Compliance

- [ ] Privacy Policy
- [ ] Terms of Service
- [ ] Cookie consent (GDPR)
- [ ] Data retention policy

---

*Document Version: 1.0*
*Last Updated: 2026-03-21*
