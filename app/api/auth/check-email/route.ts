import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const schema = z.object({
  email: z.string().email(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email } = schema.parse(body)

    const supabase = createClient()

    // Check if user exists (without revealing info in error messages)
    const { data: existingUser } = await supabase
      .from('profiles')
      .select('id, auth_provider')
      .eq('email', email.toLowerCase())
      .single()

    // Check for workspace domain match
    const domain = email.split('@')[1]
    const { data: workspace } = await supabase
      .from('workspaces')
      .select('id, name, domain_verified')
      .eq('domain', domain)
      .eq('domain_verified', true)
      .single()

    return NextResponse.json({
      exists: !!existingUser,
      hasOAuth: existingUser?.auth_provider && existingUser.auth_provider !== 'email',
      authProvider: existingUser?.auth_provider || null,
      workspaceMatch: workspace
        ? {
            id: workspace.id,
            name: workspace.name,
          }
        : null,
      message: 'Email checked successfully',
    })
  } catch (error) {
    console.error('Check email error:', error)
    return NextResponse.json(
      { error: 'Unable to process request' },
      { status: 500 }
    )
  }
}
