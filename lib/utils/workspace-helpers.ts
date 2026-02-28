import { createClient } from '@/lib/supabase/server'
import { createServiceRoleClient } from '@/lib/supabase/service-role'

// Helper to wait
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export async function createUserInfrastructure(
  userId: string,
  email: string,
  provider: string = 'email'
) {
  const supabase = createServiceRoleClient()

  // Check if profile already exists (handles idempotency)
  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', userId)
    .single()

  if (existingProfile) {
    // Profile already exists, skip creation
    return
  }

  // Create profile with retry (handles race conditions with auth user creation)
  let profileError
  for (let i = 0; i < 5; i++) {
    const result = await supabase.from('profiles').insert({
      id: userId,
      email: email.toLowerCase(),
      role: 'owner',
      auth_provider: provider,
      email_verified: false,
    })
    profileError = result.error
    
    if (!profileError) {
      break
    }
    
    // If FK constraint violation, auth user might not be ready yet
    if (profileError.message.includes('foreign key constraint')) {
      console.log(`Profile creation attempt ${i + 1} failed, retrying...`)
      await sleep(800)
    } else {
      // Different error, don't retry
      break
    }
  }

  if (profileError) {
    throw new Error(`Failed to create profile: ${profileError.message}`)
  }

  // Create personal workspace
  const { data: workspace, error: workspaceError } = await supabase
    .from('workspaces')
    .insert({
      name: 'Personal',
      slug: `personal-${userId.slice(0, 8)}`,
      type: 'personal',
      created_by: userId,
    })
    .select()
    .single()

  if (workspaceError) {
    throw new Error(`Failed to create workspace: ${workspaceError.message}`)
  }

  // Update profile with workspace_id
  await supabase.from('profiles')
    .update({ workspace_id: workspace.id })
    .eq('id', userId)

  // Add to workspace members
  const { error: memberError } = await supabase.from('workspace_members').insert({
    workspace_id: workspace.id,
    user_id: userId,
    role: 'owner',
  })

  if (memberError) {
    throw new Error(`Failed to add workspace member: ${memberError.message}`)
  }

  return workspace
}

export async function findWorkspaceByDomain(domain: string) {
  const supabase = createClient()

  const { data: workspace } = await supabase
    .from('workspaces')
    .select('id, name, domain, domain_verified')
    .eq('domain', domain)
    .eq('domain_verified', true)
    .single()

  return workspace
}
