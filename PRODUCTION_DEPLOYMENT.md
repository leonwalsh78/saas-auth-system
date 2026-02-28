# 🚀 PRODUCTION DEPLOYMENT CHECKLIST

## Current Status: 85% Ready

| Component | Status | Notes |
|-----------|--------|-------|
| Database | ✅ Ready | All tables accessible |
| Auth System | ✅ Ready | Signup/login working |
| Stripe API | ✅ Ready | Connected, 1 product found |
| Email (Resend) | ✅ Ready | 2 domains verified |
| CI/CD Pipeline | ✅ Ready | Auto-deploy working |
| **Email Confirmation** | ⚠️ Disabled | Was disabled for testing |
| **Stripe Webhook** | ⚠️ Missing | Needs production URL |
| **OAuth Providers** | ⚠️ Not configured | Optional but recommended |

---

## 📋 COMPLETE DEPLOYMENT STEPS

### STEP 1: Re-enable Email Confirmation (CRITICAL)

**Why:** Currently disabled for testing. Must enable for production security.

**Do this:**
1. Go to: https://supabase.com/dashboard/project/psrwffktymytghdhpdmd/settings/auth
2. Scroll to **"Email Auth"**
3. **CHECK** "Confirm email"
4. Set **"Confirmation link expiry"** to `86400` (24 hours)
5. Click **Save**

**SMTP Configuration (for email delivery):**
1. In same page, scroll to **"SMTP Settings"**
2. Enable **"Enable Custom SMTP"**
3. Fill in:
   - **Host:** `smtp.resend.com`
   - **Port:** `587`
   - **Username:** `resend`
   - **Password:** `re_fmyZBwYD_YgPjNXvWrdsW8Kbxiy8wa6Q3`
   - **Sender name:** `Gig Diary`
   - **Sender email:** `noreply@gigdiary.pro`
4. Click **Save**

---

### STEP 2: Configure Stripe Webhook (CRITICAL)

**Why:** Needed for payment confirmations and subscription updates.

**Do this:**
1. Go to: https://dashboard.stripe.com/test/webhooks
2. Click **"Add endpoint"**
3. **Endpoint URL:** `https://saas-auth-system-two.vercel.app/api/stripe/webhooks`
4. Select events:
   - `checkout.session.completed`
   - `invoice.paid`
   - `invoice.payment_failed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
5. Click **"Add endpoint"**
6. Copy the **Signing secret** (starts with `whsec_`)
7. Add to Vercel environment variables:
   - Go to: https://vercel.com/dashboard → saas-auth-system → Settings → Environment Variables
   - Add: `STRIPE_WEBHOOK_SECRET` = (the signing secret you copied)
   - Click **Save**

---

### STEP 3: Configure OAuth Providers (RECOMMENDED)

**Why:** Allows users to sign in with Google, etc.

**Google OAuth:**
1. Go to: https://console.cloud.google.com/apis/credentials
2. Click **"Create Credentials"** → **"OAuth client ID"**
3. Application type: **Web application**
4. Name: `Gig Diary`
5. Authorized redirect URIs:
   - `https://saas-auth-system-two.vercel.app/callback`
   - `https://psrwffktymytghdhpdmd.supabase.co/auth/v1/callback`
6. Click **Create**
7. Copy **Client ID** and **Client Secret**
8. Go to Supabase: https://supabase.com/dashboard/project/psrwffktymytghdhpdmd/settings/auth
9. Scroll to **"Google"**
10. Enable and paste Client ID and Secret
11. Click **Save**

---

### STEP 4: Add Production Environment Variables

**Check Vercel has all variables:**

Go to: https://vercel.com/dashboard → saas-auth-system → Settings → Environment Variables

Verify these exist:

| Variable | Value | Environment |
|----------|-------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://psrwffktymytghdhpdmd.supabase.co` | Production |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGc...` | Production |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGc...` | Production |
| `STRIPE_SECRET_KEY` | `sk_test_...` | Production |
| `STRIPE_PUBLISHABLE_KEY` | `pk_test_...` | Production |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` | Production |
| `RESEND_API_KEY` | `re_fmyZB...` | Production |
| `RESEND_FROM_EMAIL` | `noreply@gigdiary.pro` | Production |
| `RESEND_FROM_NAME` | `Gig Diary` | Production |
| `UPSTASH_REDIS_REST_URL` | `https://sunny-shark...` | Production |
| `UPSTASH_REDIS_REST_TOKEN` | `AVZsAAI...` | Production |
| `NEXT_PUBLIC_APP_URL` | `https://saas-auth-system-two.vercel.app` | Production |

**Add any missing ones.**

---

### STEP 5: Create Stripe Products (For Payments)

**Do this:**
1. Go to: https://dashboard.stripe.com/test/products
2. Click **"Add product"**
3. Create your pricing tiers:
   - **Free Plan:** $0/month
   - **Pro Plan:** $29/month (or your price)
   - **Team Plan:** $99/month (or your price)
4. For each product, note the **Price ID** (starts with `price_`)
5. Add these to your app config (we'll update the code)

---

### STEP 6: Deploy & Test

Once you've done Steps 1-5:

**I will:**
1. Update the code with proper Stripe price IDs
2. Commit and push
3. Monitor deployment
4. Test all flows:
   - Sign up with email confirmation
   - Login
   - OAuth login
   - Password reset
   - Stripe checkout
   - Subscription management

**You will:**
1. Check your email for confirmation links
2. Test OAuth sign-in
3. Verify payments work with Stripe test card: `4242 4242 4242 4242`

---

## ✅ VERIFICATION CHECKLIST

After deployment, verify:

| Feature | Test | Status |
|---------|------|--------|
| Email signup | Create account, receive email, click link | ⬜ |
| Login | Sign in with email/password | ⬜ |
| OAuth | Sign in with Google | ⬜ |
| Password reset | Request reset, receive email, change password | ⬜ |
| Stripe checkout | Upgrade to paid plan | ⬜ |
| Subscription | View/manage in settings | ⬜ |
| Workspace | Create and manage workspace | ⬜ |
| Invite users | Send workspace invites | ⬜ |

---

## 🎯 YOUR ACTION ITEMS

**Please complete these and tell me when done:**

1. ⬜ **Step 1:** Re-enable email confirmation in Supabase
2. ⬜ **Step 2:** Configure Stripe webhook
3. ⬜ **Step 3:** (Optional) Configure Google OAuth
4. ⬜ **Step 4:** Verify environment variables in Vercel
5. ⬜ **Step 5:** Create Stripe products/pricing

**Then I'll:**
- Update the code
- Deploy
- Test everything
- Report results

**Estimated time for your tasks: 15-20 minutes**

---

*Ready when you are!*
