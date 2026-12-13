import { readEnabledCameras } from '@/lib/cameras';

export async function GET() {
  const cameras = await readEnabledCameras();

  return Response.json(
    { cameras },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
