# SaaS Auth System

[![CI/CD](https://github.com/leonwalsh78/saas-auth-system/actions/workflows/deploy.yml/badge.svg)](https://github.com/leonwalsh78/saas-auth-system/actions)
[![Vercel](https://vercelbadge.vercel.app/api/leonwalsh78/saas-auth-system)](https://saas-auth-system-two.vercel.app)

A production-ready authentication and billing system built with Next.js 14, Supabase, Stripe, and Resend.

**Live Demo:** https://saas-auth-system-two.vercel.app

## Features

- **Authentication**: Email/password, OAuth (Google, Apple, Microsoft), Magic Links
- **Multi-tenancy**: Personal and organization workspaces
- **Billing**: Stripe subscription management with webhook syncing
- **Security**: Row Level Security, rate limiting, audit logging
- **UX**: Progressive profiling, workspace detection, email verification

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Auth & Database**: Supabase (Auth + Postgres)
- **Payments**: Stripe
- **Email**: Resend
- **Rate Limiting**: Upstash Redis
- **Styling**: Tailwind CSS

## Quick Start

### Automated Setup

This project supports fully autonomous deployment. See [AUTONOMY.md](./AUTONOMY.md) for complete automation setup instructions.

### Manual Setup

#### 1. Clone and Install

```bash
cd saas-auth-system
npm install
```

### 2. Environment Setup

```bash
cp .env.local.example .env.local
# Fill in all required values
```

### 3. Supabase Setup

1. Create a new Supabase project at https://supabase.com
2. Go to SQL Editor → New Query
3. Run migrations in order:
   - `001_initial_schema.sql`
   - `002_rls_policies.sql`
   - `003_functions_triggers.sql`

4. Configure Auth providers in Supabase Dashboard:
   - Google OAuth
   - Apple OAuth (optional)
   - Azure/Microsoft OAuth (optional)

### 4. Stripe Setup

1. Create Stripe account at https://stripe.com
2. Get your API keys from the Dashboard
3. Create products and prices in Stripe
4. Configure webhook endpoint: `https://yourdomain.com/api/stripe/webhooks`
5. Add webhook signing secret to `.env.local`

### 5. Resend Setup

1. Create Resend account at https://resend.com
2. Verify your domain
3. Get API key and add to `.env.local`

### 6. Upstash Setup (Rate Limiting)

1. Create Upstash Redis database
2. Get REST URL and token
3. Add to `.env.local`

### 7. Run Development Server

```bash
npm run dev
```

Open http://localhost:3000

## Project Structure

```
saas-auth-system/
├── app/
│   ├── (auth)/           # Auth routes (login, callback)
│   ├── (dashboard)/      # Protected routes (dashboard, onboarding)
│   └── api/              # API routes (auth, stripe, webhooks)
├── components/
│   ├── auth/             # Auth UI components
│   ├── onboarding/       # Onboarding flow components
│   └── ui/               # Base UI components
├── lib/
│   ├── supabase/         # Supabase clients
│   ├── stripe/           # Stripe client
│   ├── resend/           # Resend client
│   └── utils/            # Helper functions
├── supabase/
│   └── migrations/       # Database migrations
└── types/                # TypeScript types
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `RESEND_API_KEY` | Resend API key |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis URL |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis token |

## Deployment

### Vercel

1. Push to GitHub
2. Import project in Vercel
3. Add all environment variables
4. Deploy

### Configure Stripe Webhook

Update Stripe webhook endpoint to your production URL:
```
https://yourdomain.com/api/stripe/webhooks
```

## Security Considerations

- All database access goes through RLS policies
- Auth endpoints are rate-limited (5 requests/minute)
- Session cookies are HTTP-only and secure
- Account enumeration is prevented (same messages for existing/non-existing users)
- Stripe webhooks are verified with signature

## License

MIT
