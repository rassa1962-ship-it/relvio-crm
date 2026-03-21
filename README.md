# Mini MH

A lead conversion system for the mental health niche. Provides instant value through micro-exercises, captures contacts, and delivers warm leads to specialists.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server (port 3002)
npm run dev

# Open http://localhost:3002
```

## 📁 Project Structure

```
mini-mh/
├── app/                    # Next.js App Router
│   ├── page.tsx          # Landing page
│   ├── sleep-exercise/    # Sleep exercise (MVP)
│   ├── lead/             # Lead capture page
│   ├── signal/           # Signal/score page
│   └── thanks/           # Thank you page
├── lib/                   # Utilities
│   ├── crmApi.ts        # CRM integration
│   └── supabaseClient.ts # Supabase client
├── docs/                  # Documentation
│   ├── ARCHITECTURE.md   # System architecture
│   ├── API.md            # API documentation
│   ├── EXERCISES.md     # Exercise library
│   └── ROADMAP.md       # Development roadmap
└── public/               # Static assets
```

## 🎯 Features

- **Sleep Exercise** — Breathing exercise with synchronized animation (4-2-6 pattern)
- **CRM Integration** — Lead capture to Mini CRM API
- **6-Screen Flow** — Hook → Context → Exercise → Focus → Completion → Lead

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [SPEC.md](./SPEC.md) | Product specification |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | System architecture |
| [docs/API.md](./docs/API.md) | API documentation |
| [docs/EXERCISES.md](./docs/EXERCISES.md) | Exercise library |
| [docs/ROADMAP.md](./docs/ROADMAP.md) | Development roadmap |

## 🔧 Configuration

### Environment Variables

```env
# CRM API URL (required for lead capture)
NEXT_PUBLIC_CRM_API_URL=http://localhost:3001/api/public/leads

# Supabase (future)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# Analytics (future)
NEXT_PUBLIC_GA_ID=
```

### Ports

| Service | Port |
|---------|------|
| Frontend | 3002 |
| Backend (Mini API) | 3001 |
| CRM | 3000 |

## 🚢 Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project at [vercel.com](https://vercel.com)
3. Deploy automatically

```bash
# Or use CLI
npm i -g vercel
vercel
```

### Manual Build

```bash
npm run build
npm start
```

## 🧪 Testing

```bash
# Run development server
npm run dev

# Run production build locally
npm run build
npm start
```

## 📦 Tech Stack

- **Framework:** Next.js 16
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **Database:** Supabase (planned)
- **CRM:** Mini CRM API

## 📄 License

Private project.

## 🔗 Links

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [Supabase](https://supabase.com)
