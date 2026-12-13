import { checkPassword, isAdminConfigured, startAdminSession } from '@/lib/auth';

export async function POST(request: Request) {
  if (!isAdminConfigured()) {
    return Response.json(
      { error: 'Falta configurar ADMIN_PASSWORD en .env.local y reiniciar el servidor' },
      { status: 503 }
    );
  }

  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    // cuerpo inválido, se trata como contraseña vacía
  }

  const password =
    body && typeof body === 'object' && typeof (body as { password?: unknown }).password === 'string'
      ? (body as { password: string }).password
      : '';

  if (!checkPassword(password)) {
    // Pequeña espera para frenar intentos automatizados.
    await new Promise((resolve) => setTimeout(resolve, 400));
    return Response.json({ error: 'Contraseña incorrecta' }, { status: 401 });
  }

  await startAdminSession();
  return Response.json({ ok: true });
}
