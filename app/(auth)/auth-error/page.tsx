import Link from 'next/link'

export default function AuthErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Authentication Error
        </h1>
        <p className="text-gray-600 mb-6">
          Something went wrong during authentication. Please try again.
        </p>
        <Link
          href="/login"
          className="text-blue-600 hover:underline"
        >
          Back to login
        </Link>
      </div>
    </div>
  )
}
