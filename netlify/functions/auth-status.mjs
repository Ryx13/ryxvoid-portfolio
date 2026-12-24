import { endpoint, json, requireAuth } from './_lib/session.mjs';

export default endpoint({ methods: ['GET'], auth: false }, async ({ request }) => {
  const session = await requireAuth(request);
  return json(200, session ? { authenticated: true, expiresAt: session.exp } : { authenticated: false });
});
