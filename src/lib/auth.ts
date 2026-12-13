import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

export const SESSION_COOKIE = 'checky_admin';
const SESSION_TTL_SECONDS = 8 * 60 * 60;

function getPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() ?? '';
}

export function isAdminConfigured(): boolean {
  return getPassword().length > 0;
}

function getSecret(): string {
  return process.env.ADMIN_SECRET?.trim() || getPassword();
}

function digest(value: string): Buffer {
  return createHmac('sha256', 'checky-admin-compare').update(value).digest();
}

export function checkPassword(input: string): boolean {
  const expected = getPassword();
  if (!expected) return false;
  return timingSafeEqual(digest(input), digest(expected));
}

export function createSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ exp: Date.now() + SESSION_TTL_SECONDS * 1000 })
  ).toString('base64url');
  const signature = createHmac('sha256', getSecret()).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;

  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;

  const expected = createHmac('sha256', getSecret()).update(payload).digest();
  let provided: Buffer;

  try {
    provided = Buffer.from(signature, 'base64url');
  } catch {
    return false;
  }

  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    return false;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      exp?: unknown;
    };
    return typeof data.exp === 'number' && data.exp > Date.now();
  } catch {
    return false;
  }
}

export async function hasAdminSession(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export async function startAdminSession(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function endAdminSession(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}
