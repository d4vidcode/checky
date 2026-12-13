import { hasAdminSession, isAdminConfigured } from '@/lib/auth';

export async function GET() {
  return Response.json(
    {
      authenticated: await hasAdminSession(),
      configured: isAdminConfigured(),
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
