'use client'

import { useState, useEffect } from 'react'
import { analyzePassword, formatCrackTime, generateStrongPassword, PasswordAnalysisResult } from '@/lib/password-analyzer'
import { analyzeAndCheckPassword, savePasswordAnalysis } from '@/app/actions/password'
import { Button } from '@/components/ui/button'
import { Eye, EyeOff, Copy, RefreshCw, Check, AlertCircle } from 'lucide-react'

interface ExtendedAnalysis extends PasswordAnalysisResult {
  isReused?: boolean
}

export function PasswordAnalyzer() {
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [analysis, setAnalysis] = useState<ExtendedAnalysis | null>(null)
  const [suggestedPassword, setSuggestedPassword] = useState('')
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(false)
  const [saveLoading, setSaveLoading] = useState(false)

  // Analyze password in real-time
  useEffect(() => {
    if (password) {
      const analyzeAsync = async () => {
        setLoading(true)
        try {
          const result = await analyzeAndCheckPassword(password)
          setAnalysis(result)
        } catch (error) {
          // Fallback to client-side analysis if server action fails
          setAnalysis(analyzePassword(password))
        }
        setLoading(false)
      }

      const timer = setTimeout(() => {
        analyzeAsync()
      }, 300) // Debounce

      return () => clearTimeout(timer)
    } else {
      setAnalysis(null)
    }
  }, [password])

  const handleGeneratePassword = () => {
    const newPassword = generateStrongPassword(16)
    setSuggestedPassword(newPassword)
    setPassword(newPassword)
  }

  const handleCopyPassword = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSaveAnalysis = async () => {
    if (!analysis) return

    setSaveLoading(true)
    try {
      await savePasswordAnalysis(password, analysis)
      alert('Password analysis saved!')
    } catch (error) {
      console.error('Failed to save analysis:', error)
      alert('Failed to save analysis')
    } finally {
      setSaveLoading(false)
    }
  }

  const getStrengthColor = (strength: string): string => {
    switch (strength) {
      case 'weak':
        return 'bg-red-500'
      case 'fair':
        return 'bg-orange-500'
      case 'good':
        return 'bg-yellow-500'
      case 'strong':
        return 'bg-lime-500'
      case 'excellent':
        return 'bg-green-500'
      default:
        return 'bg-gray-300'
    }
  }

  const getStrengthTextColor = (strength: string): string => {
    switch (strength) {
      case 'weak':
        return 'text-red-600'
      case 'fair':
        return 'text-orange-600'
      case 'good':
        return 'text-yellow-600'
      case 'strong':
        return 'text-lime-600'
      case 'excellent':
        return 'text-green-600'
      default:
        return 'text-gray-600'
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Password Input Section */}
      <div className="space-y-2">
        <label htmlFor="password" className="block text-sm font-medium text-foreground">
          Enter Password to Analyze
        </label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Type your password here..."
            className="w-full px-4 py-3 pr-12 border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
      </div>

      {/* Strength Analysis */}
      {analysis && (
        <div className="space-y-4 p-4 bg-muted rounded-lg">
          {/* Strength Indicator */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">Strength</span>
              <span className={`text-lg font-bold capitalize ${getStrengthTextColor(analysis.strength)}`}>
                {analysis.strength}
              </span>
            </div>
            <div className="w-full bg-gray-300 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${getStrengthColor(analysis.strength)}`}
                style={{ width: `${analysis.score}%` }}
              />
            </div>
            <div className="text-xs text-muted-foreground text-right">Score: {analysis.score}/100</div>
          </div>

          {/* Reuse Warning */}
          {analysis.isReused && (
            <div className="flex items-start gap-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              <span>Warning: This password has been used before. Consider choosing a different one.</span>
            </div>
          )}

          {/* Character Composition */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">Character Composition</p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex items-center gap-2">
                {analysis.hasUppercase ? (
                  <Check size={16} className="text-green-600" />
                ) : (
                  <div className="w-4 h-4 border border-gray-300 rounded" />
                )}
                <span>Uppercase letters</span>
              </div>
              <div className="flex items-center gap-2">
                {analysis.hasLowercase ? (
                  <Check size={16} className="text-green-600" />
                ) : (
                  <div className="w-4 h-4 border border-gray-300 rounded" />
                )}
                <span>Lowercase letters</span>
              </div>
              <div className="flex items-center gap-2">
                {analysis.hasNumbers ? (
                  <Check size={16} className="text-green-600" />
                ) : (
                  <div className="w-4 h-4 border border-gray-300 rounded" />
                )}
                <span>Numbers</span>
              </div>
              <div className="flex items-center gap-2">
                {analysis.hasSpecialChars ? (
                  <Check size={16} className="text-green-600" />
                ) : (
                  <div className="w-4 h-4 border border-gray-300 rounded" />
                )}
                <span>Special characters</span>
              </div>
            </div>
          </div>

          {/* Password Metrics */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">Password Metrics</p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-muted-foreground">Length:</span>
                <p className="font-semibold">{analysis.length} characters</p>
              </div>
              <div>
                <span className="text-muted-foreground">Crack Time:</span>
                <p className="font-semibold">{formatCrackTime(analysis.crackTimeSeconds)}</p>
              </div>
            </div>
          </div>

          {/* Feedback */}
          {analysis.feedback.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">Feedback</p>
              <ul className="space-y-1 text-sm">
                {analysis.feedback.map((item, index) => (
                  <li key={index} className="flex gap-2">
                    <span className="text-muted-foreground">•</span>
                    <span className="text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Suggestions */}
          {analysis.suggestions.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">Suggestions</p>
              <ul className="space-y-1 text-sm">
                {analysis.suggestions.map((suggestion, index) => (
                  <li key={index} className="flex gap-2">
                    <span className="text-muted-foreground">✓</span>
                    <span className="text-foreground">{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Save Analysis Button */}
          <Button
            onClick={handleSaveAnalysis}
            disabled={saveLoading}
            className="w-full"
            variant="default"
          >
            {saveLoading ? 'Saving...' : 'Save Analysis to History'}
          </Button>
        </div>
      )}

      {/* Password Generator Section */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-foreground">Generate Strong Password</label>
          <Button
            onClick={handleGeneratePassword}
            size="sm"
            variant="outline"
            className="gap-2"
          >
            <RefreshCw size={16} />
            Generate
          </Button>
        </div>

        {suggestedPassword && (
          <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
            <code className="flex-1 text-sm font-mono break-all text-foreground">{suggestedPassword}</code>
            <Button
              onClick={() => handleCopyPassword(suggestedPassword)}
              size="sm"
              variant="ghost"
              className="flex-shrink-0"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
            </Button>
          </div>
        )}
      </div>

      {/* Info Section */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-semibold text-blue-900 mb-2">Password Security Tips</h3>
        <ul className="space-y-1 text-sm text-blue-800 list-disc list-inside">
          <li>Use at least 12 characters for strong passwords</li>
          <li>Mix uppercase, lowercase, numbers, and special characters</li>
          <li>Avoid common words or personal information</li>
          <li>Use unique passwords for different accounts</li>
          <li>Consider using a password manager for secure storage</li>
          <li>Never share your passwords with anyone</li>
        </ul>
      </div>
    </div>
  )
}
