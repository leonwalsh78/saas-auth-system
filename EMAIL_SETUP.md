# Setting Up Resend SMTP with Supabase Auth

## Step 1: Get Resend SMTP Credentials

1. Go to https://resend.com/settings/smtp
2. Generate SMTP credentials
3. Note down:
   - Host: `smtp.resend.com`
   - Port: `587` (TLS) or `465` (SSL)
   - Username: `resend`
   - Password: Your Resend API key

## Step 2: Configure in Supabase

1. Go to: https://supabase.com/dashboard/project/psrwffktymytghdhpdmd/settings/auth
2. Scroll to "SMTP Settings"
3. Enable "Enable Custom SMTP"
4. Fill in:
   - Host: `smtp.resend.com`
   - Port: `587`
   - Username: `resend`
   - Password: `re_fmyZBwYD_YgPjNXvWrdsW8Kbxiy8wa6Q3`
   - Sender name: Your App Name
   - Sender email: noreply@yourdomain.com

## Step 3: Custom Email Templates

In Supabase Dashboard → Auth → Email Templates:

### Confirm Signup Template
```html
<h2>Confirm your email</h2>

<p>Hi {{ .Email }},</p>

<p>Thanks for signing up! Click the link below to confirm your email:</p>

<p><a href="{{ .ConfirmationURL }}">Confirm my email</a></p>

<p>Or copy and paste this URL:</p>
<p>{{ .ConfirmationURL }}</p>

<p>This link expires in 24 hours.</p>

<p>— Your App Team</p>
```

### Magic Link Template
```html
<h2>Your magic link</h2>

<p>Hi {{ .Email }},</p>

<p>Click below to sign in instantly:</p>

<p><a href="{{ .TokenHash }}">Sign in to Your App</a></p>

<p>This link expires in 1 hour.</p>

<p>— Your App Team</p>
```

### Reset Password Template
```html
<h2>Reset your password</h2>

<p>Hi {{ .Email }},</p>

<p>Click below to reset your password:</p>

<p><a href="{{ .ConfirmationURL }}">Reset password</a></p>

<p>This link expires in 1 hour.</p>

<p>— Your App Team</p>
```

## Step 4: Test

1. Send a test signup email
2. Check it arrives with your branding
3. Verify sender shows as your domain (not supabase.co)

## Notes

- You need a verified domain in Resend to send from custom addresses
- Free Resend tier: 3,000 emails/day
- Templates support HTML + Handlebars variables
