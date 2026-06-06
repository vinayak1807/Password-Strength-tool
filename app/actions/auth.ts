'use server'

import { createUser, signInUser, signOutUser } from '@/lib/auth-utils'

export async function signUpAction(email: string, password: string, name?: string) {
  try {
    await createUser(email, password, name)
    return { success: true }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'An error occurred during sign up',
    }
  }
}

export async function signInAction(email: string, password: string) {
  try {
    await signInUser(email, password)
    return { success: true }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Invalid email or password',
    }
  }
}

export async function signOutAction() {
  try {
    await signOutUser()
    return { success: true }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'An error occurred during sign out',
    }
  }
}
