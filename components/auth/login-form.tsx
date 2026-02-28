'use client'

import { useState } from 'react'
import { OAuthButtons } from './oauth-buttons'
import { EmailStep } from './email-step'
import { PasswordStep } from './password-step'
import { MagicLinkStep } from './magic-link-step'
import { WorkspaceJoinPrompt } from './workspace-join-prompt'
import { ForgotPassword } from './forgot-password'

type Step = 'email' | 'password' | 'magic-link' | 'workspace-prompt' | 'forgot-password'

interface LoginFormProps {
  initialWorkspaceMatch?: {
    id: string
    name: string
  } | null
}

export function LoginForm({ initialWorkspaceMatch }: LoginFormProps) {
  const [step, setStep] = useState<Step>(initialWorkspaceMatch ? 'workspace-prompt' : 'email')
  const [email, setEmail] = useState('')
  const [workspaceMatch, setWorkspaceMatch] = useState(initialWorkspaceMatch)

  const handleEmailSubmit = async (
    submittedEmail: string,
    method: 'password' | 'magic-link',
    matchedWorkspace?: { id: string; name: string } | null
  ) => {
    setEmail(submittedEmail)

    if (matchedWorkspace) {
      setWorkspaceMatch(matchedWorkspace)
      setStep('workspace-prompt')
      return
    }

    if (method === 'password') {
      setStep('password')
    } else {
      setStep('magic-link')
    }
  }

  const handleWorkspaceChoice = (joinWorkspace: boolean) => {
    if (joinWorkspace && workspaceMatch) {
      // Store workspace intent for post-auth
      sessionStorage.setItem('joinWorkspaceId', workspaceMatch.id)
    }
    setStep('email')
  }

  const handleBack = () => {
    setStep('email')
  }

  return (
    <div className="space-y-6">
      <OAuthButtons />

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">or continue with email</span>
        </div>
      </div>

      {step === 'workspace-prompt' && workspaceMatch && (
        <WorkspaceJoinPrompt
          workspaceName={workspaceMatch.name}
          onChoice={handleWorkspaceChoice}
        />
      )}

      {step === 'email' && <EmailStep onSubmit={handleEmailSubmit} />}

      {step === 'password' && (
        <PasswordStep
          email={email}
          onBack={handleBack}
          onForgotPassword={() => setStep('forgot-password')}
        />
      )}

      {step === 'magic-link' && <MagicLinkStep email={email} onBack={handleBack} />}

      {step === 'forgot-password' && <ForgotPassword email={email} onBack={handleBack} />}
    </div>
  )
}
