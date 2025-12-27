import { betterAuth } from 'better-auth';
import { openAPI } from 'better-auth/plugins'
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from '@backend/db/client';
import * as schema from '@backend/db/schema';

export const auth = betterAuth({
  plugins: [openAPI()],

  database: drizzleAdapter(db, {
    provider: 'sqlite',
    schema, // Includes all relations for experimental joins support
  }),

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // Skip for MVP
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // 5 minutes
    },
  },

  rateLimit: {
    enabled: true,
    window: 60, // 1 minute
    max: 10, // max 10 requests per window
  },

  experimental: {
    joins: true, // 2-3x performance improvement for relational queries
  },

  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3000',
});

let _schema: ReturnType<typeof auth.api.generateOpenAPISchema>
const getSchema = async () => (_schema ??= auth.api.generateOpenAPISchema())

export const OpenAPI = {
  getPaths: (prefix = '/auth/api') =>
    getSchema().then(({ paths }) => {
      const reference: typeof paths = Object.create(null)

      for (const path of Object.keys(paths)) {
        const key = prefix + path
        reference[key] = paths[path]

        for (const method of Object.keys(paths[path])) {
          const operation = (reference[key] as any)[method]

          operation.tags = ['Better Auth']
        }
      }

      return reference
    }) as Promise<any>,
  components: getSchema().then(({ components }) => components) as Promise<any>
} as const
