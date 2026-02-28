import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*, workspaces(*)')
    .eq('id', user.id)
    .single()

  // Get subscription status
  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .single()

  const isEmailVerified = user.email_confirmed_at != null

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <form action="/api/auth/logout" method="POST">
            <button
              type="submit"
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Email verification banner */}
        {!isEmailVerified && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              <strong>Verify your email:</strong> Please check your inbox and click the verification link to unlock all features.
            </p>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Welcome card */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-2">
              Welcome back, {profile?.first_name || 'User'}!
            </h2>
            <p className="text-gray-600 text-sm">
              You're all set up and ready to go.
            </p>
          </div>

          {/* Workspace card */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-2">Workspace</h2>
            <p className="text-gray-600 text-sm">
              {profile?.workspaces?.name || 'Personal'}
            </p>
            <a
              href="/settings"
              className="text-blue-600 text-sm hover:underline mt-2 inline-block"
            >
              Manage workspace →
            </a>
          </div>

          {/* Subscription card */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-2">Plan</h2>
            <p className="text-gray-600 text-sm">
              {subscription?.plan_name || 'Free'}
            </p>
            <a
              href="/settings"
              className="text-blue-600 text-sm hover:underline mt-2 inline-block"
            >
              Manage subscription →
            </a>
          </div>
        </div>
      </main>
    </div>
  )
}
