import { createClient } from '@/lib/supabase/server'

export async function logAuthEvent(
  userId: string,
  event: string,
  metadata?: Record<string, any>
) {
  const supabase = createClient()

  await supabase.from('audit_log').insert({
    user_id: userId,
    event_type: 'auth',
    event,
    metadata: metadata || {},
    ip_address: null, // Will be set by trigger if available
    user_agent: null,
  })
}

export async function logBillingEvent(
  userId: string,
  event: string,
  metadata?: Record<string, any>
) {
  const supabase = createClient()

  await supabase.from('audit_log').insert({
    user_id: userId,
    event_type: 'billing',
    event,
    metadata: metadata || {},
  })
}
