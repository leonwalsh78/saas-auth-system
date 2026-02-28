'use client'

import { useState } from 'react'
import { ProfileStep } from '@/components/onboarding/profile-step'
import { PlanStep } from '@/components/onboarding/plan-step'
import { BillingStep } from '@/components/onboarding/billing-step'
import { ProgressBar } from '@/components/onboarding/progress-bar'
import { useRouter } from 'next/navigation'

type OnboardingStep = 'profile' | 'plan' | 'billing'

const STEP_LABELS = ['Profile', 'Plan', 'Billing']

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('profile')
  const [selectedPlan, setSelectedPlan] = useState<string>('free')
  const [priceId, setPriceId] = useState<string | undefined>()
  const router = useRouter()

  const getStepNumber = (step: OnboardingStep): number => {
    const steps: OnboardingStep[] = ['profile', 'plan', 'billing']
    return steps.indexOf(step) + 1
  }

  const handleProfileComplete = () => {
    setCurrentStep('plan')
  }

  const handlePlanComplete = (planId: string, planPriceId?: string) => {
    setSelectedPlan(planId)

    if (planId === 'free' || !planPriceId) {
      // Skip billing for free plan
      router.push('/dashboard')
      router.refresh()
    } else {
      setPriceId(planPriceId)
      setCurrentStep('billing')
    }
  }

  const handleBillingSkip = () => {
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-lg mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="mb-8">
            <ProgressBar
              currentStep={getStepNumber(currentStep)}
              totalSteps={3}
              labels={STEP_LABELS}
            />
          </div>

          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">
              {currentStep === 'profile' && 'Complete your profile'}
              {currentStep === 'plan' && 'Choose your plan'}
              {currentStep === 'billing' && 'Add billing details'}
            </h1>
            <p className="text-gray-600 mt-1">
              {currentStep === 'profile' && 'Tell us a bit about yourself'}
              {currentStep === 'plan' && 'Select the plan that works for you'}
              {currentStep === 'billing' && 'Secure payment processing'}
            </p>
          </div>

          {currentStep === 'profile' && (
            <ProfileStep onComplete={handleProfileComplete} />
          )}

          {currentStep === 'plan' && <PlanStep onComplete={handlePlanComplete} />}

          {currentStep === 'billing' && priceId && (
            <BillingStep priceId={priceId} onSkip={handleBillingSkip} />
          )}
        </div>
      </div>
    </div>
  )
}
