import { getCurrentUser, signOutUser } from '@/lib/auth-utils'
import { redirect } from 'next/navigation'
import { PasswordAnalyzer } from '@/components/password-analyzer'
import { PasswordHistory } from '@/components/password-history'
import { Button } from '@/components/ui/button'

export const metadata = {
  title: 'Password Strength Analyzer | Secure Your Account',
  description: 'Analyze password strength, check reuse, and get security suggestions. Learn about password security and cryptography.',
}

export default async function Home() {
  // const currentUser = await getCurrentUser()

  // if (!currentUser) {
  //   redirect('/sign-in')
  // }
  const currentUser = { id: 'demo-user', name: 'Demo User', email: 'demo@example.com' }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Password Strength Analyzer</h1>
            <p className="text-muted-foreground mt-1">Evaluate and improve your password security</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Logged in as {currentUser.email}</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Analyzer */}
          <div className="lg:col-span-2">
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-xl font-semibold text-foreground mb-6">Analyze Password Strength</h2>
              <PasswordAnalyzer />
            </div>
          </div>

          {/* Sidebar with Information */}
          <div className="space-y-6">
            {/* What is Password Strength */}
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="font-semibold text-foreground mb-3">What is Password Strength?</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Password strength measures how resistant a password is to guessing and cracking attacks. It considers:
              </p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex gap-2">
                  <span>•</span>
                  <span><strong>Length:</strong> Longer passwords are harder to crack</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span><strong>Complexity:</strong> Mix of character types</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span><strong>Entropy:</strong> Unpredictability and randomness</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span><strong>Dictionary:</strong> Resistance to common patterns</span>
                </li>
              </ul>
            </div>

            {/* Strength Levels */}
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="font-semibold text-foreground mb-3">Strength Levels</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full" />
                  <span className="text-muted-foreground"><strong>Weak:</strong> Easily cracked</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-orange-500 rounded-full" />
                  <span className="text-muted-foreground"><strong>Fair:</strong> Some protection</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                  <span className="text-muted-foreground"><strong>Good:</strong> Moderate security</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-lime-500 rounded-full" />
                  <span className="text-muted-foreground"><strong>Strong:</strong> High security</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full" />
                  <span className="text-muted-foreground"><strong>Excellent:</strong> Very secure</span>
                </div>
              </div>
            </div>

            {/* Cryptography Info */}
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="font-semibold text-foreground mb-3">Cryptography Basics</h3>
              <p className="text-sm text-muted-foreground mb-2">
                This analyzer uses <strong>zxcvbn</strong> to detect weak passwords and estimate crack times based on:
              </p>
              <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
                <li>Character space size</li>
                <li>Password length</li>
                <li>Dictionary attacks</li>
                <li>Brute-force calculations</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Password History Section */}
        <div className="mt-12">
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="text-xl font-semibold text-foreground mb-6">Password Analysis History</h2>
            <PasswordHistory />
          </div>
        </div>
      </main>

      <footer className="border-t border-border mt-16 py-8 bg-muted/30">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-sm text-muted-foreground text-center">
            Password Strength Analyzer • Secure password evaluation tool • Built with Next.js, Neon, and security best practices
          </p>
        </div>
      </footer>
    </div>
  )
}
