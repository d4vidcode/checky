import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { Camera } from './camera-types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'cameras.json');

export type { Camera } from './camera-types';

const LIMITS = {
  name: 120,
  group: 80,
  location: 200,
  url: 1000,
  cameras: 200,
};

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function uniqueId(base: string, taken: Set<string>): string {
  const root = base || 'camara';
  let id = root;
  let counter = 2;
  while (taken.has(id)) {
    id = `${root}-${counter}`;
    counter += 1;
  }
  return id;
}

type ParseResult = { camera: Camera } | { error: string };

function parseCamera(raw: unknown, taken: Set<string>, label: string): ParseResult {
  if (!raw || typeof raw !== 'object') {
    return { error: `${label}: datos inválidos` };
  }

  const input = raw as Record<string, unknown>;

  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (!name) return { error: `${label}: el nombre es obligatorio` };
  if (name.length > LIMITS.name) return { error: `${label}: nombre demasiado largo` };

  const url = typeof input.url === 'string' ? input.url.trim() : '';
  if (!url) return { error: `${label}: la URL es obligatoria` };
  if (url.length > LIMITS.url) return { error: `${label}: URL demasiado larga` };
  if (!isHttpUrl(url)) return { error: `${label}: la URL debe empezar por http:// o https://` };

  const group =
    typeof input.group === 'string' && input.group.trim()
      ? input.group.trim().slice(0, LIMITS.group)
      : 'Sin zona';

  const location =
    typeof input.location === 'string' ? input.location.trim().slice(0, LIMITS.location) : '';

  const rawId = typeof input.id === 'string' ? input.id.trim() : '';
  const candidate = /^[A-Za-z0-9_-]{1,64}$/.test(rawId) ? rawId : slugify(rawId || name);
  const id = uniqueId(candidate, taken);
  taken.add(id);

  return {
    camera: {
      id,
      name: name.slice(0, LIMITS.name),
      group,
      location,
      url,
      enabled: input.enabled !== false,
    },
  };
}

/** Lee el archivo de cámaras. Devuelve [] si aún no existe o está corrupto. */
export async function readCameras(): Promise<Camera[]> {
  let raw: string;

  try {
    raw = await fs.readFile(DATA_FILE, 'utf8');
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw err;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) return [];

  const taken = new Set<string>();
  const cameras: Camera[] = [];

  for (const [index, item] of parsed.entries()) {
    const result = parseCamera(item, taken, `Cámara #${index + 1}`);
    if ('camera' in result) cameras.push(result.camera);
  }

  return cameras;
}

export async function readEnabledCameras(): Promise<Camera[]> {
  const cameras = await readCameras();
  return cameras.filter((camera) => camera.enabled);
}

/** Valida y normaliza una lista completa de cámaras antes de guardarla. */
export function validateCameras(input: unknown): { cameras: Camera[] } | { error: string } {
  if (!Array.isArray(input)) {
    return { error: 'El formato enviado no es válido' };
  }

  if (input.length > LIMITS.cameras) {
    return { error: `El máximo es de ${LIMITS.cameras} cámaras` };
  }

  const taken = new Set<string>();
  const cameras: Camera[] = [];

  for (const [index, item] of input.entries()) {
    const result = parseCamera(item, taken, `Cámara #${index + 1}`);
    if ('error' in result) return result;
    cameras.push(result.camera);
  }

  return { cameras };
}

/** Guarda la lista completa de forma atómica. */
export async function writeCameras(cameras: Camera[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });

  const tempFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tempFile, `${JSON.stringify(cameras, null, 2)}\n`, 'utf8');
  await fs.rename(tempFile, DATA_FILE);
}
