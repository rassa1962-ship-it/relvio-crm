# Mini MH — Exercise Library

## Overview

Each exercise follows a consistent 6-screen flow designed to maximize conversion while delivering value.

---

## Standard Exercise Flow

```
┌────────────────────────────────────────────────────────────────┐
│                         EXERCISE FLOW                              │
├────────────────────────────────────────────────────────────────┤
│                                                                    │
│   ┌─────────┐    ┌──────────┐    ┌────────────┐              │
│   │  HOOK   │───▶│ CONTEXT  │───▶│  EXERCISE  │              │
│   │ Screen  │    │  Screen  │    │   Screen   │              │
│   └─────────┘    └──────────┘    └────────────┘              │
│                                            │                      │
│                                            ▼                      │
│   ┌─────────┐    ┌──────────┐    ┌────────────┐              │
│   │  LEAD   │◀───│ COMPLETE │◀───│   FOCUS    │              │
│   │ Screen  │    │  Screen  │    │   Screen   │              │
│   └─────────┘    └──────────┘    └────────────┘              │
│                                                                    │
└────────────────────────────────────────────────────────────────┘
```

---

## Screen Specifications

### Screen 1: Hook
**Purpose:** Capture attention, promise value

| Element | Description |
|----------|-------------|
| Icon | Relevant emoji (🌙 for sleep, 🧠 for anxiety) |
| Headline | Problem statement ("Can't sleep?") |
| Subheadline | Promise ("Try this. Works in 2 minutes.") |
| CTA | "Start" button |

### Screen 2: Context
**Purpose:** Prepare user mentally, explain why it works

| Element | Description |
|----------|-------------|
| Icon | Brain/spirit emoji (🧠) |
| Body | Brief explanation of the mechanism |
| CTA | "Ready" button |

### Screen 3: Exercise
**Purpose:** Deliver the core value (breathing, technique)

| Element | Description |
|----------|-------------|
| Visual | Animated circle with timer |
| Counter | Current cycle / total cycles |
| Timer | Countdown with counting logic |
| Instruction | Current action (Inhale/Hold/Exhale) |
| Progress | Dot indicators for cycles |

### Screen 4: Focus
**Purpose:** Body scan, integration

| Element | Description |
|----------|-------------|
| Icon | Eye/focus emoji (🔍) |
| Body | "Notice your body" instruction |
| Timer | 25-30 second countdown |
| Progress | Progress bar |

### Screen 5: Completion
**Purpose:** Confirm value received

| Element | Description |
|----------|-------------|
| Icon | Dynamic (😊 or 🤔) |
| Question | "Feeling calmer?" |
| Options | Yes / No buttons |

### Screen 6: Lead Capture
**Purpose:** Convert satisfied user to lead

| Element | Description |
|----------|-------------|
| Icon | Chat emoji (💬) |
| Headline | Soft ask ("Want help sleeping tonight?") |
| Form | Name (optional), Contact (required) |
| CTA | "Get Help" button |
| Disclaimer | Data processing note |

---

## Exercise Library

### 1. Sleep Exercise ✅ Live

**Slug:** `/sleep-exercise`  
**Segment:** `sleep_exercise_converter`

**Breathing Pattern:**
- Inhale: 4 seconds
- Hold: 2 seconds
- Exhale: 6 seconds
- Total cycles: 6
- Total duration: ~72 seconds

**Counting Logic:**
- Inhale: 1 → 2 → 3 → 4 (ascending)
- Hold: 1 → 2 (ascending)
- Exhale: 6 → 5 → 4 → 3 → 2 → 1 (descending)

**Animation:**
- Circle scales 0.6 → 1.0 during inhale
- Circle stays at 1.0 during hold
- Circle scales 1.0 → 0.6 during exhale

---

### 2. Anxiety (Grounding) 📋 Planned

**Slug:** `/anxiety-exercise`  
**Segment:** `anxiety_converter`

**Pattern:** 5-4-3-2-1 Grounding

**Protocol:**
- 5 things you can SEE
- 4 things you can HEAR
- 3 things you can TOUCH
- 2 things you can SMELL
- 1 thing you can TASTE

**UI Changes:**
- List display for each category
- Tap to check off items
- Progress indicator per category

---

### 3. Focus (Pomodoro) 📋 Planned

**Slug:** `/focus-exercise`  
**Segment:** `focus_converter`

**Pattern:** Pomodoro Technique

**Protocol:**
- 25 minutes focused work
- 5 minutes break
- 4 cycles
- Total: ~2 hours

**UI Changes:**
- Larger timer display
- Start/Pause/Reset controls
- Session counter

---

### 4. Procrastination 📋 Planned

**Slug:** `/procrastination-exercise`  
**Segment:** `procrastination_converter`

**Pattern:** 2-Minute Rule

**Protocol:**
- Ask: "What's one thing you can do in 2 minutes?"
- User types task
- Timer: 2 minutes
- Encouragement message

**UI Changes:**
- Text input for task
- Motivational messaging
- Celebration on completion

---

### 5. Relations (Couples) 📋 Planned

**Slug:** `/relations-exercise`  
**Segment:** `relations_converter`

**Pattern:** I-Message Framework

**Protocol:**
- "When you [behavior], I feel [emotion]"
- "Because [reason]"
- "I would like [request]"

**UI Changes:**
- Multi-step form
- Template guidance
- Practice/review mode

---

### 6. Panic (Box Breathing) 📋 Planned

**Slug:** `/panic-exercise`  
**Segment:** `panic_converter`

**Pattern:** Box Breathing (4-4-4-4)

**Protocol:**
- Inhale: 4 seconds
- Hold: 4 seconds
- Exhale: 4 seconds
- Hold: 4 seconds
- Cycles: 6-8

**UI Changes:**
- Square visualization (box)
- Color-coded phases
- Soothing color palette

---

## Configuration Schema

```typescript
interface ExerciseConfig {
  slug: string;
  name: string;
  segment: string;
  icon: string;
  hook: {
    headline: string;
    subheadline: string;
  };
  context: {
    body: string;
  };
  exercise: {
    type: 'breathing' | 'grounding' | 'timer' | 'form';
    config: BreathingConfig | GroundingConfig | TimerConfig | FormConfig;
  };
  lead: {
    headline: string;
    channelTypes: ContactChannel[];
  };
}

interface BreathingConfig {
  pattern: {
    inhale: number;
    hold: number;
    exhale: number;
  };
  cycles: number;
  countingLogic: 'ascend' | 'descend' | 'both';
}
```

---

## Adding New Exercises

### 1. Create Exercise File
```bash
mkdir app/{slug}-exercise
touch app/{slug}-exercise/page.tsx
```

### 2. Copy Template
Base your exercise on `sleep-exercise/page.tsx`

### 3. Update Config
```typescript
const EXERCISE_CONFIG = {
  slug: 'your-exercise',
  segment: 'your_segment_converter',
  // ...
};
```

### 4. Update Lead Submission
```typescript
mh_segment_code: 'your_segment_converter'
```

### 5. Test Locally
```bash
npm run dev
# Navigate to http://localhost:3002/your-exercise
```

### 6. Update Navigation
Add link on main page or create exercise selector.

---

## Future: Dynamic Exercise Loader

Planned component architecture:

```typescript
// app/exercises/[slug]/page.tsx
import { ExerciseLoader } from '@/components/ExerciseLoader';
import { exercises } from '@/config/exercises';

export default async function ExercisePage({ params }) {
  const config = exercises[params.slug];
  
  if (!config) {
    notFound();
  }
  
  return <ExerciseLoader config={config} />;
}
```

---

## Accessibility

### Requirements
- [ ] Screen reader support for all text
- [ ] Keyboard navigation
- [ ] Sufficient color contrast (WCAG AA)
- [ ] Reduced motion support

### Current Status
- [x] Basic semantic HTML
- [ ] ARIA labels
- [ ] Focus management
- [ ] Reduced motion

---

*Document Version: 1.0*
*Last Updated: 2026-03-21*
