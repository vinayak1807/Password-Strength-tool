import { pgTable, text, timestamp, boolean, integer, bigint, serial, index, uniqueIndex } from 'drizzle-orm/pg-core'

// Better Auth tables (required)
export const user = pgTable('user', {
  id: text('id').primaryKey(),
  email: text('email').unique().notNull(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  name: text('name'),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  type: text('type').notNull(),
  provider: text('provider').notNull(),
  providerAccountId: text('providerAccountId').notNull(),
  refreshToken: text('refreshToken'),
  accessToken: text('accessToken'),
  expiresAt: bigint('expiresAt', { mode: 'number' }),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
}, (table) => ({
  providerIdx: uniqueIndex('account_provider_providerAccountId_unique').on(table.provider, table.providerAccountId),
}))

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').notNull(),
  updatedAt: timestamp('updatedAt').notNull(),
})

// Password Strength Analyzer tables
export const passwordHistory = pgTable(
  'password_history',
  {
    id: serial('id').primaryKey(),
    userId: text('userId').notNull(),
    hashedPassword: text('hashedPassword').notNull(),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
  },
  (table) => ({
    userIdIdx: index('idx_password_history_userId').on(table.userId),
  })
)

export const passwordAnalysis = pgTable(
  'password_analysis',
  {
    id: serial('id').primaryKey(),
    userId: text('userId').notNull(),
    password: text('password').notNull(),
    strength: text('strength').notNull(), // 'weak', 'fair', 'good', 'strong', 'excellent'
    score: integer('score').notNull(), // 0-100
    length: integer('length').notNull(),
    hasUppercase: boolean('hasUppercase').notNull(),
    hasLowercase: boolean('hasLowercase').notNull(),
    hasNumbers: boolean('hasNumbers').notNull(),
    hasSpecialChars: boolean('hasSpecialChars').notNull(),
    crackTimeSeconds: bigint('crackTimeSeconds', { mode: 'number' }),
    suggestions: text('suggestions').array().notNull().default([]),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
  },
  (table) => ({
    userIdIdx: index('idx_password_analysis_userId').on(table.userId),
  })
)
