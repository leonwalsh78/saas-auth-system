import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST() {
  const supabase = createClient()

  // Log the logout
  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
    await supabase.from('audit_log').insert({
      user_id: user.id,
      event_type: 'auth',
      event: 'logout',
      metadata: {},
    })
  }

  await supabase.auth.signOut()

  return NextResponse.redirect(new URL('/login', process.env.NEXT_PUBLIC_APP_URL!))
}
