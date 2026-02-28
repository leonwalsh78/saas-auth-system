'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Check, Zap, Building2, Crown } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface Plan {
  id: string
  name: string
  description: string
  price: string
  features: string[]
  icon: React.ReactNode
  priceId?: string
}

const plans: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    description: 'For individuals getting started',
    price: '€0',
    features: ['1 workspace', '5 projects', 'Basic analytics', 'Community support'],
    icon: <Zap className="w-5 h-5" />,
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'For growing teams',
    price: '€9.99/mo',
    features: ['Unlimited workspaces', 'Unlimited projects', 'Advanced analytics', 'Priority support', 'Team collaboration'],
    icon: <Building2 className="w-5 h-5" />,
    priceId: 'price_1T2K6gGYoQkrx7B8NbqDVhtC',
  },
  {
    id: 'team',
    name: 'Team',
    description: 'For agencies and multi-artist operations',
    price: '€19.99/mo',
    features: ['Everything in Pro', 'Multiple workspaces', 'Larger teams', 'Priority support', 'White-label options'],
    icon: <Crown className="w-5 h-5" />,
    priceId: 'price_1T2K7fGYoQkrx7B8dz9XgZSP',
  },
]

interface PlanStepProps {
  onComplete: (planId: string, priceId?: string) => void
}

export function PlanStep({ onComplete }: PlanStepProps) {
  const [selectedPlan, setSelectedPlan] = useState<string>('free')

  const handleContinue = () => {
    const plan = plans.find((p) => p.id === selectedPlan)
    onComplete(selectedPlan, plan?.priceId)
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`relative border rounded-lg p-4 cursor-pointer transition-all ${
              selectedPlan === plan.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setSelectedPlan(plan.id)}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <div className={`p-2 rounded-lg ${selectedPlan === plan.id ? 'bg-blue-100' : 'bg-gray-100'}`}>
                  {plan.icon}
                </div>
                <div>
                  <h3 className="font-semibold">{plan.name}</h3>
                  <p className="text-sm text-gray-600">{plan.description}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-lg">{plan.price}</div>
              </div>
            </div>

            <ul className="mt-4 space-y-2">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center text-sm text-gray-600">
                  <Check className="w-4 h-4 mr-2 text-green-500" />
                  {feature}
                </li>
              ))}
            </ul>

            {selectedPlan === plan.id && (
              <div className="absolute top-4 right-4">
                <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <Button onClick={handleContinue} className="w-full">
        Continue with {plans.find((p) => p.id === selectedPlan)?.name}
      </Button>
    </div>
  )
}
