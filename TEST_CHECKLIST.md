# SaaS Auth System - Test Checklist

## Happy Paths

### Authentication
- [ ] Sign up with email + password
- [ ] Sign in with email + password
- [ ] Sign in with Google OAuth
- [ ] Sign in with Apple OAuth
- [ ] Sign in with Microsoft OAuth
- [ ] Request magic link
- [ ] Sign in via magic link
- [ ] Logout

### Onboarding
- [ ] Complete profile step (first name, last name, company)
- [ ] Select free plan
- [ ] Select paid plan → Stripe checkout
- [ ] Return from successful payment
- [ ] Skip billing → free plan

### Workspaces
- [ ] Personal workspace auto-created on signup
- [ ] Join existing workspace by domain
- [ ] Skip workspace join
- [ ] View workspace members
- [ ] Invite member by email
- [ ] Accept workspace invite

### Billing
- [ ] Create Stripe customer on signup
- [ ] Subscribe to paid plan
- [ ] Upgrade plan
- [ ] Cancel subscription
- [ ] Resume subscription
- [ ] Access billing portal
- [ ] Handle payment failure gracefully

### Email
- [ ] Receive verification email
- [ ] Verify email address
- [ ] Receive magic link email
- [ ] Receive password reset email
- [ ] Receive invoice emails (Stripe)

## Edge Cases & Security

### Auth Security
- [ ] Rate limiting triggers after 5 failed attempts
- [ ] Account enumeration prevented (same message for existing/non-existing email)
- [ ] OAuth account linking (sign up with Google, then try email with same address)
- [ ] Session expires correctly
- [ ] CSRF protection works
- [ ] Protected routes redirect to login
- [ ] Auth routes redirect to dashboard if already logged in

### Email Verification
- [ ] Verification banner shows for unverified users
- [ ] Sensitive actions gated behind verification
- [ ] Can still access app while unverified
- [ ] Resend verification email works

### Workspace Security
- [ ] Cannot access other workspaces' data
- [ ] Non-owners cannot delete workspace
- [ ] Non-owners cannot invite members
- [ ] Domain verification required before auto-join
- [ ] Cannot claim already-verified domain

### Stripe Edge Cases
- [ ] Duplicate Stripe customer prevention
- [ ] Webhook signature verification
- [ ] Subscription status sync on payment failure
- [ ] Handle checkout cancellation
- [ ] Handle subscription cancellation at period end
- [ ] Handle immediate cancellation
- [ ] Grace period for past_due subscriptions

### Data Integrity
- [ ] RLS policies prevent unauthorized access
- [ ] Audit logs capture all auth events
- [ ] Audit logs capture all billing events
- [ ] Profile created automatically on signup
- [ ] Workspace created automatically on signup
- [ ] Cascade deletes work correctly

## Error Handling

### User-Facing Errors
- [ ] Invalid email format shows clear error
- [ ] Weak password shows requirements
- [ ] Wrong password shows generic error
- [ ] Expired magic link shows helpful message
- [ ] Network errors show retry option
- [ ] Stripe errors show helpful message

### System Errors
- [ ] Database connection failures handled gracefully
- [ ] Stripe API failures don't crash app
- [ ] Supabase Auth failures show generic error
- [ ] Rate limit exceeded shows retry after time
- [ ] Webhook processing errors logged

## Performance

- [ ] Login page loads < 2s
- [ ] Dashboard loads < 3s
- [ ] API responses < 500ms
- [ ] No layout shift during auth state change
- [ ] Optimistic UI for auth actions

## Mobile Responsive

- [ ] Login page works on mobile
- [ ] Onboarding flow works on mobile
- [ ] Dashboard layout responsive
- [ ] Touch targets appropriate size
- [ ] OAuth buttons work on mobile

## Browser Compatibility

- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari
- [ ] Chrome Mobile

## Accessibility

- [ ] All interactive elements keyboard accessible
- [ ] ARIA labels present
- [ ] Focus indicators visible
- [ ] Color contrast meets WCAG 2.1 AA
- [ ] Screen reader announces auth state changes
- [ ] Error messages associated with inputs
