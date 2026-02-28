import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const schema = z.object({
  email: z.string().email(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email } = schema.parse(body)

    const supabase = createClient()

    // Always send magic link, even if user doesn't exist
    // This prevents enumeration attacks
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/callback`,
      },
    })

    if (error) {
      console.error('Magic link error:', error)
      // Still return success to prevent enumeration
    }

    // Return generic success - same message whether user exists or not
    return NextResponse.json({
      success: true,
      message: 'If an account exists, a magic link has been sent to your email.',
    })
  } catch (error) {
    console.error('Magic link error:', error)
    return NextResponse.json(
      { error: 'Unable to process request' },
      { status: 500 }
    )
  }
}
