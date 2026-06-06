'use client'

import { useEffect, useState } from 'react'
import { getPasswordAnalysisHistory } from '@/app/actions/password'
import { formatCrackTime } from '@/lib/password-analyzer'
import { Loader2 } from 'lucide-react'

interface Analysis {
  id: number
  strength: string
  score: number
  length: number
  crackTimeSeconds: number | null
  createdAt: Date
}

export function PasswordHistory() {
  const [history, setHistory] = useState<Analysis[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadHistory() {
      try {
        const data = await getPasswordAnalysisHistory()
        setHistory(data as Analysis[])
      } catch (error) {
        console.error('Failed to load history:', error)
      } finally {
        setLoading(false)
      }
    }

    loadHistory()
  }, [])

  const getStrengthColor = (strength: string): string => {
    switch (strength) {
      case 'weak':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'fair':
        return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'good':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'strong':
        return 'bg-lime-100 text-lime-800 border-lime-200'
      case 'excellent':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-muted-foreground" size={24} />
      </div>
    )
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          No password analysis history yet. Analyze a password above to get started!
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-border">
            <tr className="text-left">
              <th className="px-4 py-3 font-semibold text-foreground">Date</th>
              <th className="px-4 py-3 font-semibold text-foreground">Strength</th>
              <th className="px-4 py-3 font-semibold text-foreground">Score</th>
              <th className="px-4 py-3 font-semibold text-foreground">Length</th>
              <th className="px-4 py-3 font-semibold text-foreground">Crack Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {history.map((item) => (
              <tr key={item.id} className="hover:bg-muted/50 transition-colors">
                <td className="px-4 py-3">
                  {new Date(item.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-3 py-1 rounded-full border capitalize font-medium ${getStrengthColor(item.strength)}`}>
                    {item.strength}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-foreground">{item.score}/100</td>
                <td className="px-4 py-3 text-foreground">{item.length} chars</td>
                <td className="px-4 py-3 text-foreground">
                  {item.crackTimeSeconds ? formatCrackTime(item.crackTimeSeconds) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-muted-foreground text-center pt-4">
        Your analysis history helps you track password security improvements over time.
      </p>
    </div>
  )
}
