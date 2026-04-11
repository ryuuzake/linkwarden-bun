import { Elysia } from 'elysia';
import { openapi } from '@elysiajs/openapi';

import { auth, OpenAPI } from '@backend/lib/auth';

const betterAuth = new Elysia({ name: 'better-auth' })
  .mount(auth.handler)
  .macro({
    auth: {
      async resolve({ status, request: { headers } }) {
        const session = await auth.api.getSession({
          headers
        })

        if (!session) return status(401)

        return {
          user: session.user,
          session: session.session
        }
      }
    }
  })

const app = new Elysia()
  // Better Auth handler - must be before staticPlugin
  .use(betterAuth)

  .use(
    openapi({
      documentation: {
        components: await OpenAPI.components,
        paths: await OpenAPI.getPaths()
      },
    })
  )

  // TODO: Mount API routes
  // .group('/api', (app) =>
  //   app
  //     .use(linkRoutes)
  //     .use(collectionRoutes)
  //     .use(tagRoutes)
  // )

  .listen(5000);

export type app = typeof app

console.log(`🦊 Elysia running at ${app.server?.hostname}:${app.server?.port}`);
console.log(`📱 Frontend: http://localhost:3000`);
console.log(`🔌 API: http://localhost:3000/api`);
