export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { createUserInfrastructure } from '@/lib/utils/workspace-helpers'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/onboarding'

  if (code) {
    const supabase = createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error && data.user) {
      // Check if this is a new user (no profile yet)
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', data.user.id)
        .single()

      if (!existingProfile) {
        // New user - create infrastructure (works for both OAuth and email confirmation)
        const provider = data.user.app_metadata.provider || 'email'
        await createUserInfrastructure(
          data.user.id,
          data.user.email!,
          provider
        )
      }

      // Log the login
      await supabase.from('audit_log').insert({
        user_id: data.user.id,
        event_type: 'auth',
        event: 'login',
        metadata: {
          method: data.user.app_metadata.provider ? 'oauth' : 'email',
          provider: data.user.app_metadata.provider || 'email',
        },
      })

      // Check if there's a pending workspace join
      const joinWorkspaceId = data.user.user_metadata?.join_workspace_id
      if (joinWorkspaceId) {
        await supabase.from('workspace_members').insert({
          workspace_id: joinWorkspaceId,
          user_id: data.user.id,
          role: 'member',
        })

        // Clear the metadata
        await supabase.auth.updateUser({
          data: { join_workspace_id: null },
        })
      }

      redirect(`${origin}${next}`)
    }
  }

  // Return to login with error
  redirect(`${origin}/auth-error`)
}
