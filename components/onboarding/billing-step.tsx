'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Loader2, CreditCard, CheckCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface BillingStepProps {
  priceId: string
  onSkip: () => void
}

export function BillingStep({ priceId, onSkip }: BillingStepProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubscribe = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session')
      }

      // Redirect to Stripe Checkout
      window.location.href = `https://checkout.stripe.com/pay/${data.sessionId}`
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start checkout')
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CreditCard className="w-8 h-8 text-blue-600" />
        </div>
        <h3 className="text-lg font-semibold">Add billing details</h3>
        <p className="text-gray-600 mt-1">
          You'll be redirected to our secure payment provider.
        </p>
      </div>

      <div className="bg-gray-50 rounded-lg p-4 space-y-3">
        <div className="flex items-center text-sm">
          <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
          Secure SSL encryption
        </div>
        <div className="flex items-center text-sm">
          <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
          Cancel anytime
        </div>
        <div className="flex items-center text-sm">
          <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
          14-day money-back guarantee
        </div>
      </div>

      {error && <p className="text-sm text-red-600 text-center">{error}</p>}

      <div className="space-y-2">
        <Button onClick={handleSubscribe} className="w-full" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Redirecting...
            </>
          ) : (
            'Continue to payment'
          )}
        </Button>

        <Button variant="ghost" onClick={onSkip} className="w-full">
          Start with Free plan instead
        </Button>
      </div>
    </div>
  )
}
