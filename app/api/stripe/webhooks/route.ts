import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { headers } from 'next/headers'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
})

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(request: Request) {
  const payload = await request.text()
  const headersList = headers()
  const signature = headersList.get('stripe-signature')!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret)
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = createClient()

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.userId

        if (userId) {
          // Update subscription status
          await supabase.from('subscriptions').upsert({
            user_id: userId,
            stripe_subscription_id: session.subscription as string,
            stripe_customer_id: session.customer as string,
            status: 'active',
            plan_name: 'Pro',
            current_period_start: new Date().toISOString(),
            current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          })

          // Log billing event
          await supabase.from('audit_log').insert({
            user_id: userId,
            event_type: 'billing',
            event: 'subscription_created',
            metadata: {
              subscription_id: session.subscription,
              customer_id: session.customer,
            },
          })
        }
        break
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice
        const subscriptionId = invoice.subscription as string

        // Find user by subscription
        const { data: subscription } = await supabase
          .from('subscriptions')
          .select('user_id')
          .eq('stripe_subscription_id', subscriptionId)
          .single()

        if (subscription) {
          await supabase.from('subscriptions').update({
            status: 'active',
            current_period_end: new Date(invoice.period_end * 1000).toISOString(),
          })

          await supabase.from('audit_log').insert({
            user_id: subscription.user_id,
            event_type: 'billing',
            event: 'invoice_paid',
            metadata: {
              invoice_id: invoice.id,
              amount: invoice.amount_paid,
            },
          })
        }
        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        const subscriptionId = invoice.subscription as string

        const { data: subscription } = await supabase
          .from('subscriptions')
          .select('user_id')
          .eq('stripe_subscription_id', subscriptionId)
          .single()

        if (subscription) {
          await supabase.from('subscriptions').update({
            status: 'past_due',
          })

          await supabase.from('audit_log').insert({
            user_id: subscription.user_id,
            event_type: 'billing',
            event: 'payment_failed',
            metadata: {
              invoice_id: invoice.id,
            },
          })
        }
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription

        const { data: dbSubscription } = await supabase
          .from('subscriptions')
          .select('user_id')
          .eq('stripe_subscription_id', subscription.id)
          .single()

        if (dbSubscription) {
          await supabase.from('subscriptions').update({
            status: subscription.status,
            cancel_at_period_end: subscription.cancel_at_period_end,
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
          })

          await supabase.from('audit_log').insert({
            user_id: dbSubscription.user_id,
            event_type: 'billing',
            event: 'subscription_updated',
            metadata: {
              status: subscription.status,
              cancel_at_period_end: subscription.cancel_at_period_end,
            },
          })
        }
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription

        const { data: dbSubscription } = await supabase
          .from('subscriptions')
          .select('user_id')
          .eq('stripe_subscription_id', subscription.id)
          .single()

        if (dbSubscription) {
          await supabase.from('subscriptions').update({
            status: 'canceled',
          })

          await supabase.from('audit_log').insert({
            user_id: dbSubscription.user_id,
            event_type: 'billing',
            event: 'subscription_canceled',
            metadata: {
              subscription_id: subscription.id,
            },
          })
        }
        break
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook processing error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}
