import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { sendConfirmationEmail } from '@/lib/resend/emails'

/**
 * Custom email confirmation endpoint
 * Generates confirmation link and sends via Resend API
 * Bypasses Supabase SMTP limitations
 */
export async function POST(request: Request) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    const supabase = createClient()

    // Get the user from auth
    const { data: { users }, error: userError } = await supabase.auth.admin.listUsers()
    
    if (userError) {
      console.error('Error listing users:', userError)
      return NextResponse.json(
        { error: 'Failed to find user' },
        { status: 500 }
      )
    }

    const user = users.find(u => u.email === email)
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Check if already confirmed
    if (user.email_confirmed_at) {
      return NextResponse.json(
        { message: 'Email already confirmed' },
        { status: 200 }
      )
    }

    // Generate confirmation token using Supabase admin API
    const { data: linkData, error: linkError } = await supabase.auth.admin.generateLink({
      type: 'signup',
      email: email,
      options: {
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/callback`
      }
    })

    if (linkError || !linkData.properties?.action_link) {
      console.error('Error generating confirmation link:', linkError)
      return NextResponse.json(
        { error: 'Failed to generate confirmation link' },
        { status: 500 }
      )
    }

    // Send email via Resend
    const result = await sendConfirmationEmail(
      email,
      linkData.properties.action_link,
      user.user_metadata?.full_name
    )

    if (!result.success) {
      console.error('Failed to send confirmation email:', result.error)
      return NextResponse.json(
        { error: 'Failed to send confirmation email' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Confirmation email sent',
      messageId: result.messageId
    })

  } catch (error) {
    console.error('Confirmation email error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
