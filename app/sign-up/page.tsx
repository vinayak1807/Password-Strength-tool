import { getCurrentUser } from '@/lib/auth-utils'
import { redirect } from 'next/navigation'
import { SignUpForm } from '@/components/sign-up-form'

export const metadata = {
  title: 'Sign Up | Password Strength Analyzer',
  description: 'Create an account to access the password strength analyzer',
}

export default async function SignUpPage() {
  const currentUser = await getCurrentUser()

  if (currentUser) {
    redirect('/')
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-lg p-8">
          <h1 className="text-2xl font-bold text-foreground mb-2">Create Account</h1>
          <p className="text-muted-foreground mb-6">Get started with password analysis</p>
          <SignUpForm />
          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{' '}
            <a href="/sign-in" className="text-primary hover:underline">
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
