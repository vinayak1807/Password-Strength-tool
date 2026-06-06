import { getCurrentUser } from '@/lib/auth-utils'
import { redirect } from 'next/navigation'
import { SignInForm } from '@/components/sign-in-form'

export const metadata = {
  title: 'Sign In | Password Strength Analyzer',
  description: 'Sign in to access the password strength analyzer',
}

export default async function SignInPage() {
  const currentUser = await getCurrentUser()

  if (currentUser) {
    redirect('/')
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-lg p-8">
          <h1 className="text-2xl font-bold text-foreground mb-2">Welcome Back</h1>
          <p className="text-muted-foreground mb-6">Sign in to your account to continue</p>
          <SignInForm />
          <p className="text-center text-sm text-muted-foreground mt-6">
            Don&apos;t have an account?{' '}
            <a href="/sign-up" className="text-primary hover:underline">
              Sign up
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
