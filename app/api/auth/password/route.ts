import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import Stripe from 'stripe'
import { createUserInfrastructure, findWorkspaceByDomain } from '@/lib/utils/workspace-helpers'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
})

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  type: z.enum(['signup', 'login']),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password, type } = schema.parse(body)

    const supabase = createClient()

    if (type === 'signup') {
      // Check if user already exists
      const { data: existingUser } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', email.toLowerCase())
        .single()

      if (existingUser) {
        // Don't reveal that user exists
        return NextResponse.json(
          { error: 'Unable to create account' },
          { status: 400 }
        )
      }

      // Sign up with password
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/callback`,
        },
      })

      if (error || !data.user) {
        return NextResponse.json(
          { error: 'Unable to create account' },
          { status: 400 }
        )
      }

      // If no session, email confirmation is required - send custom confirmation email
      if (!data.session) {
        // Send confirmation email via Resend API (bypasses Supabase SMTP)
        try {
          const confirmationResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/auth/send-confirmation`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
          })
          
          if (!confirmationResponse.ok) {
            const errorData = await confirmationResponse.json()
            console.error('Failed to send confirmation email:', errorData)
            // Continue anyway - user can request resend
          } else {
            console.log('Confirmation email sent via Resend API')
          }
        } catch (emailError) {
          console.error('Error sending confirmation email:', emailError)
          // Continue - don't block signup
        }
      } else {
        // User is immediately signed in (no email confirmation needed)
        try {
          await createUserInfrastructure(data.user.id, email)
        } catch (infraError: any) {
          console.error('Infrastructure creation error:', infraError)
          return NextResponse.json(
            { error: `Account setup failed: ${infraError.message}` },
            { status: 500 }
          )
        }

        // Create Stripe customer
        let customerId: string
        try {
          const customer = await stripe.customers.create({
            email,
            metadata: { supabaseUserId: data.user.id },
          })
          customerId = customer.id
        } catch (stripeError: any) {
          console.error('Stripe customer creation error:', stripeError)
          customerId = 'pending'
        }

        if (customerId !== 'pending') {
          await supabase.from('stripe_customers').insert({
            user_id: data.user.id,
            stripe_customer_id: customerId,
          })
        }
      }

      return NextResponse.json({
        success: true,
        requiresEmailConfirmation: !data.session,
        message: data.session 
          ? 'Account created successfully' 
          : 'Please check your email to confirm your account. If you don\'t see it, check your spam folder.',
      })
    } else {
      // Sign in with password
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        // Check if user exists but email not confirmed
        const { data: userCheck } = await supabase
          .from('profiles')
          .select('id, email_verified')
          .eq('email', email.toLowerCase())
          .single()

        if (userCheck && !userCheck.email_verified) {
          return NextResponse.json(
            { error: 'Please confirm your email before signing in. Check your inbox for the confirmation link.', code: 'email_not_confirmed' },
            { status: 401 }
          )
        }

        return NextResponse.json(
          { error: 'Invalid email or password' },
          { status: 401 }
        )
      }

      // Log the successful login
      await supabase.from('audit_log').insert({
        user_id: data.user.id,
        event_type: 'auth',
        event: 'login',
        metadata: { method: 'password' },
      })

      return NextResponse.json({
        success: true,
        redirectTo: '/onboarding',
      })
    }
  } catch (error) {
    console.error('Password auth error:', error)
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: 500 }
    )
  }
}
