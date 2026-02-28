'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Loader2 } from 'lucide-react'

interface EmailStepProps {
  onSubmit: (
    email: string,
    method: 'password' | 'magic-link',
    workspaceMatch?: { id: string; name: string } | null
  ) => void
}

export function EmailStep({ onSubmit }: EmailStepProps) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')
  const [workspaceMatch, setWorkspaceMatch] = useState<{ id: string; name: string } | null>(null)
  const [showOptions, setShowOptions] = useState(false)

  const checkEmail = async (e: React.FormEvent) => {
    e.preventDefault()
    setChecking(true)
    setError('')

    try {
      const response = await fetch('/api/auth/check-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong')
      }

      setWorkspaceMatch(data.workspaceMatch)
      setShowOptions(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to check email')
    } finally {
      setChecking(false)
    }
  }

  if (showOptions) {
    return (
      <div className="space-y-4">
        <div className="text-sm text-gray-600">
          Choose how to continue with <strong>{email}</strong>
        </div>

        {workspaceMatch && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              We found <strong>{workspaceMatch.name}</strong>. You'll have the option to join after signing in.
            </p>
          </div>
        )}

        <Button
          onClick={() => onSubmit(email, 'password', workspaceMatch)}
          className="w-full"
          disabled={loading}
        >
          Continue
        </Button>

        <button
          type="button"
          onClick={() => setShowOptions(false)}
          className="text-sm text-gray-500 hover:text-gray-700 w-full text-center"
        >
          Use different email
        </button>

        {error && <p className="text-sm text-red-600 text-center">{error}</p>}
      </div>
    )
  }

  return (
    <form onSubmit={checkEmail} className="space-y-4">
      <div>
        <Input
          type="email"
          placeholder="name@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" className="w-full" disabled={checking}>
        {checking ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Checking...
          </>
        ) : (
          'Continue'
        )}
      </Button>
    </form>
  )
}
