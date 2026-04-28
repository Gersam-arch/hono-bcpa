import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { db } from './db/index.js'

console.log('Running migrations...')

try {
  migrate(db, { migrationsFolder: './drizzle' })
  console.log('✅ Migrations completed successfully!')
} catch (error) {
  console.error('❌ Migration failed:', error)
}