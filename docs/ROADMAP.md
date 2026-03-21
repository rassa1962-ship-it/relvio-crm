# Mini MH — Roadmap

## Overview

This roadmap outlines the development phases for Mini MH, a lead conversion system for the mental health niche.

## Phase Timeline

```
Phase 1: MVP          ─────────────────────────────── Now
Phase 2: Growth       ────────────────────────────────── 1-2 months
Phase 3: Scale        ──────────────────────────────────── 3-6 months
Phase 4: Product      ─────────────────────────────────── 6-12 months
```

---

## Phase 1: MVP ✅ Complete

**Goal:** Validate the concept with a single exercise.

### Completed
- [x] Sleep exercise implementation
- [x] CRM integration
- [x] Lead capture flow

### In Progress
- [ ] Bug fixes
- [ ] Deploy to Vercel

### Blockers
- Backend (port 3001) must be running for lead capture

---

## Phase 2: Growth (1-2 months)

**Goal:** Expand exercise library and add basic automation.

### 2.1 Exercise Library Expansion
- [ ] Add 5 new exercises:
  - [ ] Rewoga (5-4-3-2-1 grounding)
  - [ ] Focus (Pomodoro)
  - [ ] Procrastination (2-minute rule)
  - [ ] Relations (I-messages)
  - [ ] Panic (box breathing)

### 2.2 Unified Exercise Component
- [ ] Create `ExerciseBase` component
- [ ] Create `ExerciseConfig` interface
- [ ] Refactor sleep-exercise to use base

### 2.3 Telegram Bot
- [ ] Bot setup with BotFather
- [ ] `/start` command
- [ ] Inline keyboard for exercise selection
- [ ] Interactive exercise flow
- [ ] Lead capture integration

### 2.4 Analytics
- [ ] Google Analytics 4 integration
- [ ] Conversion tracking
- [ ] Funnel visualization
- [ ] UTM parameter handling

### 2.5 Email Automation
- [ ] Welcome sequence (3 emails)
- [ ] Follow-up for non-converters
- [ ] SendGrid or Amazon SES setup

---

## Phase 3: Scale (3-6 months)

**Goal:** Multi-platform presence and user dashboard.

### 3.1 Additional Bots
- [ ] WhatsApp Business bot
- [ ] VK bot
- [ ] Instagram Direct automation

### 3.2 User Dashboard
- [ ] User authentication (Supabase Auth)
- [ ] Exercise history
- [ ] Progress tracking (streaks)
- [ ] Notification settings

### 3.3 Specialist Platform
- [ ] Psychologist registration
- [ ] Lead dashboard
- [ ] Calendar integration
- [ ] Payment processing

### 3.4 A/B Testing
- [ ] Text variation testing
- [ ] Exercise flow optimization
- [ ] CTA button testing

---

## Phase 4: Product (6-12 months)

**Goal:** Full-featured product with AI personalization.

### 4.1 AI Features
- [ ] Exercise recommendations based on responses
- [ ] Adaptive difficulty
- [ ] Churn prediction

### 4.2 Mobile App
- [ ] React Native or Expo app
- [ ] Push notifications
- [ ] Offline exercises

### 4.3 Marketplace
- [ ] User-submitted exercises
- [ ] Rating system
- [ ] Moderation workflow

### 4.4 Affiliate Program
- [ ] Partner dashboard
- [ ] Commission tracking
- [ ] Payment automation

---

## Feature Priority Matrix

```
                    High Impact
                         │
         ┌───────────────┼───────────────┐
         │               │               │
    Easy │   Quick Wins  │   Strategic   │
         │               │    Moves     │
         │               │               │
─────────┼───────────────┼───────────────┼───────────────
         │               │               │
    Hard │    Fill-ins   │   Big Bets   │
         │               │               │
         └───────────────┴───────────────┘
                         │
                    Low Impact
```

### Quick Wins (Easy + High Impact)
1. Add more exercises (refactor first!)
2. UTM tracking
3. Error tracking (Sentry)

### Strategic Moves (Hard + High Impact)
1. Telegram bot
2. User dashboard
3. A/B testing infrastructure

### Fill-ins (Easy + Low Impact)
1. SEO optimization
2. Accessibility audit
3. Documentation

### Big Bets (Hard + Low Impact)
1. Mobile app
2. AI personalization
3. Marketplace

---

## Resource Requirements

### Phase 2
| Resource | Quantity |
|----------|----------|
| Developer | 1 |
| Designer | 0.5 |
| Time | 1-2 months |

### Phase 3
| Resource | Quantity |
|----------|----------|
| Developer | 1-2 |
| Designer | 1 |
| PM | 0.5 |
| Time | 3-6 months |

### Phase 4
| Resource | Quantity |
|----------|----------|
| Developer | 2-3 |
| Designer | 1 |
| PM | 1 |
| Marketing | 1 |
| Time | 6-12 months |

---

## Success Criteria

### Phase 1 (MVP)
- [ ] Exercise completes without errors
- [ ] Leads captured in CRM
- [ ] Deployed to production

### Phase 2
- [ ] 5+ exercises available
- [ ] Telegram bot with 100+ users
- [ ] 20% exercise-to-lead conversion
- [ ] Email sequence operational

### Phase 3
- [ ] 3 bot platforms active
- [ ] User dashboard with 500+ users
- [ ] 10 specialists on platform
- [ ] Positive unit economics

### Phase 4
- [ ] AI recommendations live
- [ ] Mobile app launched
- [ ] 5000+ monthly active users
- [ ] Revenue growth sustainable

---

## Dependencies

### External Dependencies
| Dependency | Impact | Mitigation |
|------------|--------|-----------|
| Mini CRM API | Critical | Keep backend running |
| Telegram Bot API | High | Follow rate limits |
| Vercel | Medium | Free tier sufficient |
| Supabase | Low | Can defer |

### Internal Dependencies
| Dependency | Blocks |
|------------|--------|
| Unified Exercise Component | New exercises |
| Analytics Setup | A/B testing |
| Auth Implementation | User dashboard |

---

*Document Version: 1.0*
*Last Updated: 2026-03-21*
