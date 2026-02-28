'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Loader2, ArrowLeft, Mail, CheckCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface PasswordStepProps {
  email: string
  onBack: () => void
  onForgotPassword?: () => void
}

export function PasswordStep({ email, onBack, onForgotPassword }: PasswordStepProps) {
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [needsConfirmation, setNeedsConfirmation] = useState(false)
  const [confirmationSent, setConfirmationSent] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    try {
      // First, try to sign in
      const loginResponse = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          type: 'login',
        }),
      })

      const loginData = await loginResponse.json()

      // If login succeeded
      if (loginResponse.ok && loginData.success) {
        router.push(loginData.redirectTo || '/onboarding')
        router.refresh()
        return
      }

      // If login failed because email not confirmed
      if (loginData.code === 'email_not_confirmed') {
        setNeedsConfirmation(true)
        setMessage('Please confirm your email before signing in.')
        setLoading(false)
        return
      }

      // If login failed for any other reason (invalid creds, user doesn't exist)
      // Try to create an account
      const signupResponse = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          type: 'signup',
        }),
      })

      const signupData = await signupResponse.json()

      if (!signupResponse.ok) {
        // If signup failed because user already exists (but we got here because login failed)
        // then it must be wrong password
        if (signupData.error?.includes('Unable to create account')) {
          throw new Error('Incorrect password. Please try again or use the forgot password link.')
        }
        throw new Error(signupData.error || 'Failed to create account')
      }

      // Signup succeeded
      if (signupData.requiresEmailConfirmation) {
        setNeedsConfirmation(true)
        setConfirmationSent(true)
        setMessage('Account created! Please check your email to confirm your address.')
      } else {
        // Email confirmation not required (dev mode)
        router.push(signupData.redirectTo || '/onboarding')
        router.refresh()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  const resendConfirmation = async () => {
    setLoading(true)
    setError('')
    
    try {
      const response = await fetch('/api/auth/resend-confirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      if (!response.ok) {
        throw new Error('Failed to resend email')
      }

      setConfirmationSent(true)
      setMessage('Confirmation email resent! Check your inbox.')
    } catch (err) {
      setError('Failed to resend. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Show confirmation pending state
  if (needsConfirmation) {
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center text-sm text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </button>

        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
            <Mail className="w-8 h-8 text-blue-600" />
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Check your email</h3>
            <p className="text-gray-600 mt-1">
              We've sent a confirmation link to<br />
              <strong>{email}</strong>
            </p>
          </div>

          {confirmationSent && (
            <div className="flex items-center justify-center text-green-600 text-sm">
              <CheckCircle className="w-4 h-4 mr-2" />
              Email sent!
            </div>
          )}

          <div className="pt-4 space-y-3">
            <Button 
              onClick={resendConfirmation} 
              variant="outline" 
              className="w-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                'Resend confirmation email'
              )}
            </Button>
            
            <button
              type="button"
              onClick={onBack}
              className="text-sm text-gray-500 hover:text-gray-700 w-full"
            >
              Use a different email
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center text-sm text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back
      </button>

      <div className="text-sm text-gray-600">
        Enter your password for <strong>{email}</strong>
      </div>

      <div className="relative">
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          className="w-full"
        />
      </div>

      {error && (
        <div className="space-y-2">
          <p className="text-sm text-red-600">{error}</p>
          {error.includes('password') && onForgotPassword && (
            <button
              type="button"
              onClick={onForgotPassword}
              className="text-sm text-blue-600 hover:underline"
            >
              Forgot your password?
            </button>
          )}
        </div>
      )}
      
      {message && <p className="text-sm text-green-600">{message}</p>}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Continue...
          </>
        ) : (
          'Continue'
        )}
      </Button>

      <div className="text-center">
        <button
          type="button"
          onClick={onForgotPassword}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          Forgot password?
        </button>
      </div>
    </form>
  )
}
