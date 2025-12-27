import { Elysia } from 'elysia';
import { auth } from '@backend/lib/auth';

export const betterAuthMiddleware = new Elysia({ name: 'better-auth' })
  .macro({
    auth(enabled: boolean) {
      if (!enabled) return;

      return {
        async beforeHandle({ request, error }: any) {
          const session = await auth.api.getSession({
            headers: request.headers,
          });

          if (!session) {
            return error(401, { message: 'Unauthorized' });
          }

          return {
            user: session.user,
            session: session.session,
          };
        },
      };
    },
  });
