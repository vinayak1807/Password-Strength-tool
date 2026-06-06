'use server'

import { getCurrentUser, hashPassword, verifyPassword } from '@/lib/auth-utils'
import { db } from '@/lib/db'
import { passwordAnalysis, passwordHistory } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { analyzePassword } from '@/lib/password-analyzer'

async function getUserId() {
  const user = await getCurrentUser()
  if (!user) throw new Error('Unauthorized')
  return user.id
}

/**
 * Analyzes password and checks against history
 */
export async function analyzeAndCheckPassword(password: string) {
  const userId = await getUserId()

  // Analyze the password
  const analysis = analyzePassword(password)

  // Check against password history
  const passwordHistoryRecords = await db
    .select()
    .from(passwordHistory)
    .where(eq(passwordHistory.userId, userId))

  const isReused = await Promise.all(
    passwordHistoryRecords.map(async (record) => {
      try {
        return await verify(record.hashedPassword, password)
      } catch {
        return false
      }
    })
  ).then((results) => results.some((result) => result))

  return {
    ...analysis,
    isReused,
  }
}

/**
 * Saves password analysis to database
 */
export async function savePasswordAnalysis(password: string, analysis: ReturnType<typeof analyzePassword>) {
  const userId = await getUserId()

  const result = await db.insert(passwordAnalysis).values({
    userId,
    password,
    strength: analysis.strength,
    score: analysis.score,
    length: analysis.length,
    hasUppercase: analysis.hasUppercase,
    hasLowercase: analysis.hasLowercase,
    hasNumbers: analysis.hasNumbers,
    hasSpecialChars: analysis.hasSpecialChars,
    crackTimeSeconds: analysis.crackTimeSeconds,
    suggestions: analysis.suggestions,
  })

  return result
}

/**
 * Gets password analysis history for the user
 */
export async function getPasswordAnalysisHistory() {
  const userId = await getUserId()

  return db
    .select()
    .from(passwordAnalysis)
    .where(eq(passwordAnalysis.userId, userId))
    .orderBy((table) => [table.createdAt])
}

/**
 * Adds a password to the user's history (after they've set it)
 */
export async function addToPasswordHistory(hashedPassword: string) {
  const userId = await getUserId()

  await db.insert(passwordHistory).values({
    userId,
    hashedPassword,
  })
}


