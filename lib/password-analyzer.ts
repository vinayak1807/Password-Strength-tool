import { zxcvbn, ZXCVBNResult } from 'zxcvbn'

export interface PasswordAnalysisResult {
  strength: 'weak' | 'fair' | 'good' | 'strong' | 'excellent'
  score: number
  length: number
  hasUppercase: boolean
  hasLowercase: boolean
  hasNumbers: boolean
  hasSpecialChars: boolean
  crackTimeSeconds: number
  feedback: string[]
  suggestions: string[]
}

const SPECIAL_CHARS_REGEX = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/g
const UPPERCASE_REGEX = /[A-Z]/
const LOWERCASE_REGEX = /[a-z]/
const NUMBERS_REGEX = /[0-9]/

/**
 * Analyzes password strength using multiple criteria
 */
export function analyzePassword(password: string): PasswordAnalysisResult {
  if (!password) {
    return {
      strength: 'weak',
      score: 0,
      length: 0,
      hasUppercase: false,
      hasLowercase: false,
      hasNumbers: false,
      hasSpecialChars: false,
      crackTimeSeconds: 0,
      feedback: ['Password cannot be empty'],
      suggestions: ['Enter a password to analyze'],
    }
  }

  // Basic checks
  const hasUppercase = UPPERCASE_REGEX.test(password)
  const hasLowercase = LOWERCASE_REGEX.test(password)
  const hasNumbers = NUMBERS_REGEX.test(password)
  const hasSpecialChars = SPECIAL_CHARS_REGEX.test(password)
  const length = password.length

  // Use zxcvbn for comprehensive analysis
  const zxcvbnResult: ZXCVBNResult = zxcvbn(password)

  // Calculate strength based on zxcvbn score and our criteria
  const zxcvbnScore = zxcvbnResult.score // 0-4
  const characterDiversity = [hasUppercase, hasLowercase, hasNumbers, hasSpecialChars].filter(Boolean).length
  
  // Normalize to 0-100 score
  let score = Math.min(100, (zxcvbnScore + 1) * 20 + characterDiversity * 10 + Math.min(length * 2, 20))
  
  // Determine strength
  let strength: 'weak' | 'fair' | 'good' | 'strong' | 'excellent'
  if (score < 20) {
    strength = 'weak'
  } else if (score < 40) {
    strength = 'fair'
  } else if (score < 60) {
    strength = 'good'
  } else if (score < 80) {
    strength = 'strong'
  } else {
    strength = 'excellent'
  }

  // Generate feedback and suggestions
  const feedback: string[] = []
  const suggestions: string[] = []

  // Feedback based on zxcvbn
  if (zxcvbnResult.feedback.warning) {
    feedback.push(zxcvbnResult.feedback.warning)
  }

  // Length feedback
  if (length < 8) {
    feedback.push('Password is too short. Use at least 8 characters.')
    suggestions.push('Add more characters to your password (aim for 12+)')
  } else if (length < 12) {
    suggestions.push('Consider using 12+ characters for even stronger security')
  }

  // Complexity feedback
  if (!hasUppercase) {
    feedback.push('Add uppercase letters (A-Z) for better security')
    suggestions.push('Include at least one uppercase letter')
  }

  if (!hasLowercase) {
    feedback.push('Add lowercase letters (a-z) for better security')
    suggestions.push('Include at least one lowercase letter')
  }

  if (!hasNumbers) {
    feedback.push('Add numbers (0-9) for better security')
    suggestions.push('Include at least one number')
  }

  if (!hasSpecialChars) {
    feedback.push('Add special characters (!@#$%^&*) for better security')
    suggestions.push('Include at least one special character like !@#$%^&*')
  }

  if (characterDiversity >= 4) {
    feedback.push('Great character diversity!')
  }

  if (strength === 'excellent') {
    feedback.push('Excellent password strength!')
  }

  // Estimate crack time in seconds
  const crackTimeSeconds = estimateCrackTime(password, characterDiversity, length)

  return {
    strength,
    score: Math.min(100, score),
    length,
    hasUppercase,
    hasLowercase,
    hasNumbers,
    hasSpecialChars,
    crackTimeSeconds,
    feedback,
    suggestions,
  }
}

/**
 * Estimates how long it would take to crack the password via brute force
 * This is a simplified calculation for educational purposes
 */
function estimateCrackTime(password: string, characterDiversity: number, length: number): number {
  // Determine the character space
  let characterSpace = 0
  if (LOWERCASE_REGEX.test(password)) characterSpace += 26
  if (UPPERCASE_REGEX.test(password)) characterSpace += 26
  if (NUMBERS_REGEX.test(password)) characterSpace += 10
  if (SPECIAL_CHARS_REGEX.test(password)) characterSpace += 32

  if (characterSpace === 0) characterSpace = 95 // fallback

  // Calculate total possible combinations
  const totalCombinations = Math.pow(characterSpace, length)

  // Assume attacker can try 1 billion passwords per second
  // Average crack time is half of all possible combinations / attempts per second
  const guessesPerSecond = 1_000_000_000
  const averageCrackTime = (totalCombinations / 2) / guessesPerSecond

  return Math.max(1, Math.round(averageCrackTime))
}

/**
 * Converts seconds to human-readable format
 */
export function formatCrackTime(seconds: number): string {
  if (seconds < 1) return 'Less than 1 second'
  if (seconds < 60) return `${Math.round(seconds)} seconds`
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`
  if (seconds < 1000000000) return `${Math.round(seconds / 31536000)} years`
  return 'Centuries'
}

/**
 * Generates a strong password suggestion
 */
export function generateStrongPassword(length: number = 16): string {
  const lowercase = 'abcdefghijklmnopqrstuvwxyz'
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const numbers = '0123456789'
  const special = '!@#$%^&*()_+-=[]{}|;:,.<>?'

  let password = ''

  // Ensure at least one of each type
  password += lowercase[Math.floor(Math.random() * lowercase.length)]
  password += uppercase[Math.floor(Math.random() * uppercase.length)]
  password += numbers[Math.floor(Math.random() * numbers.length)]
  password += special[Math.floor(Math.random() * special.length)]

  // Fill the rest randomly
  const allChars = lowercase + uppercase + numbers + special
  for (let i = password.length; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)]
  }

  // Shuffle the password
  return password
    .split('')
    .sort(() => Math.random() - 0.5)
    .join('')
}
