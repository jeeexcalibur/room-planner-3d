import 'dotenv/config'
import { defineConfig } from 'prisma/config'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  // Migrate needs a direct connection; Supabase's transaction pooler can't run it.
  datasource: {
    url: process.env.DIRECT_URL || process.env.DATABASE_URL,
  },
})
