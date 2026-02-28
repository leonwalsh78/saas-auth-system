'use client'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Chrome, Apple } from 'lucide-react'

export function OAuthButtons() {
  const supabase = createClient()

  const handleOAuth = async (provider: 'google' | 'apple' | 'azure') => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/callback`,
        queryParams: provider === 'azure' ? { prompt: 'consent' } : undefined,
      },
    })

    if (error) {
      console.error('OAuth error:', error)
    }
  }

  return (
    <div className="space-y-3">
      <Button
        variant="outline"
        className="w-full flex items-center justify-center gap-2"
        onClick={() => handleOAuth('google')}
      >
        <Chrome className="w-5 h-5" />
        Continue with Google
      </Button>

      <Button
        variant="outline"
        className="w-full flex items-center justify-center gap-2"
        onClick={() => handleOAuth('apple')}
      >
        <Apple className="w-5 h-5" />
        Continue with Apple
      </Button>

      <Button
        variant="outline"
        className="w-full flex items-center justify-center gap-2"
        onClick={() => handleOAuth('azure')}
      >
        <svg className="w-5 h-5" viewBox="0 0 21 21">
          <path fill="currentColor" d="M1 1h9v9H1V1zm10 0h9v9h-9V1zM1 11h9v9H1v-9zm10 0h9v9h-9v-9z" />
        </svg>
        Continue with Microsoft
      </Button>
    </div>
  )
}
