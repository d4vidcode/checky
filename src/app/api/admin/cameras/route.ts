import { hasAdminSession } from '@/lib/auth';
import { readCameras, validateCameras, writeCameras } from '@/lib/cameras';

async function unauthorized() {
  return Response.json({ error: 'No autorizado' }, { status: 401 });
}

export async function GET() {
  if (!(await hasAdminSession())) return unauthorized();

  return Response.json(
    { cameras: await readCameras() },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function PUT(request: Request) {
  if (!(await hasAdminSession())) return unauthorized();

  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Cuerpo JSON inválido' }, { status: 400 });
  }

  const payload = (body ?? {}) as { cameras?: unknown };
  const result = validateCameras(payload.cameras);

  if ('error' in result) {
    return Response.json({ error: result.error }, { status: 400 });
  }

  await writeCameras(result.cameras);

  return Response.json(
    { cameras: result.cameras },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
