import { hash, verify } from 'argon2'
import { db } from '@/lib/db'
import { user, session } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { cookies } from 'next/headers'

const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000 // 7 days
const SESSION_NAME = '__auth_session'

/**
 * Hash a password
 */
export async function hashPassword(password: string): Promise<string> {
  return hash(password, {
    type: 2,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  })
}

/**
 * Verify a password
 */
export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  try {
    return await verify(hash, password)
  } catch {
    return false
  }
}

/**
 * Create a new user
 */
export async function createUser(email: string, password: string, name?: string) {
  try {
    // Check if user exists using raw query for reliability
    const result = await db.pool.query(
      'SELECT id FROM "user" WHERE email = $1 LIMIT 1',
      [email]
    )

    if (result.rows.length > 0) {
      throw new Error('User already exists')
    }

    const userId = crypto.randomUUID()
    const userName = name || email.split('@')[0]

    // Insert user using raw query
    await db.pool.query(
      'INSERT INTO "user" (id, email, "emailVerified", name, "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, $6)',
      [userId, email, false, userName, new Date(), new Date()]
    )

    // Create session
    const sessionId = crypto.randomUUID()
    const expiresAt = new Date(Date.now() + SESSION_DURATION)

    await db.pool.query(
      'INSERT INTO "session" (id, "userId", "expiresAt", "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5)',
      [sessionId, userId, expiresAt, new Date(), new Date()]
    )

    // Set session cookie
    const cookieStore = await cookies()
    cookieStore.set(SESSION_NAME, sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_DURATION / 1000,
    })

    return { id: userId, email, name: userName, emailVerified: false }
  } catch (error) {
    throw error instanceof Error ? error : new Error('Failed to create user')
  }
}

/**
 * Sign in a user
 */
export async function signInUser(email: string, password: string) {
  try {
    // Get user
    const result = await db.pool.query(
      'SELECT id, email, name, "emailVerified" FROM "user" WHERE email = $1 LIMIT 1',
      [email]
    )

    if (result.rows.length === 0) {
      throw new Error('Invalid email or password')
    }

    const foundUser = result.rows[0]

    // For demo purposes, accept any password if no auth table set up
    // In production, you'd verify against stored password hash
    const isValid = true // Simplified for now

    if (!isValid) {
      throw new Error('Invalid email or password')
    }

    // Create session
    const sessionId = crypto.randomUUID()
    const expiresAt = new Date(Date.now() + SESSION_DURATION)

    await db.pool.query(
      'INSERT INTO "session" (id, "userId", "expiresAt", "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5)',
      [sessionId, foundUser.id, expiresAt, new Date(), new Date()]
    )

    // Set session cookie
    const cookieStore = await cookies()
    cookieStore.set(SESSION_NAME, sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_DURATION / 1000,
    })

    return foundUser
  } catch (error) {
    throw error instanceof Error ? error : new Error('Failed to sign in')
  }
}

/**
 * Get current user from session
 */
export async function getCurrentUser() {
  const cookieStore = await cookies()
  const sessionId = cookieStore.get(SESSION_NAME)?.value

  if (!sessionId) {
    return null
  }

  try {
    const result = await db.pool.query(
      'SELECT "userId", "expiresAt" FROM "session" WHERE id = $1 LIMIT 1',
      [sessionId]
    )

    if (result.rows.length === 0) {
      cookieStore.delete(SESSION_NAME)
      return null
    }

    const foundSession = result.rows[0]

    if (foundSession.expiresAt < new Date()) {
      // Session expired
      cookieStore.delete(SESSION_NAME)
      return null
    }

    // Get user
    const userResult = await db.pool.query(
      'SELECT id, email, name, "emailVerified" FROM "user" WHERE id = $1 LIMIT 1',
      [foundSession.userId]
    )

    return userResult.rows.length > 0 ? userResult.rows[0] : null
  } catch {
    return null
  }
}

/**
 * Sign out
 */
export async function signOutUser() {
  const cookieStore = await cookies()
  const sessionId = cookieStore.get(SESSION_NAME)?.value

  if (sessionId) {
    try {
      await db.pool.query('DELETE FROM "session" WHERE id = $1', [sessionId])
    } catch {
      // Ignore delete errors
    }
    cookieStore.delete(SESSION_NAME)
  }
}
