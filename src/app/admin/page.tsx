'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import type { Camera } from '@/lib/camera-types';

type Status = 'checking' | 'guest' | 'authed';
type Notice = { type: 'ok' | 'error'; text: string } | null;

const inputClass =
  'w-full rounded border border-corp-border bg-[#0B0F14] px-2 py-1.5 text-xs text-slate-200 outline-none transition-colors placeholder:text-corp-muted/60 focus:border-sky-700';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="block font-mono text-[9px] uppercase tracking-wide text-corp-muted">
        {label}
      </span>
      {children}
    </label>
  );
}

export default function AdminPage() {
  const [status, setStatus] = useState<Status>('checking');
  const [configured, setConfigured] = useState(true);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [cameras, setCameras] = useState<Camera[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [query, setQuery] = useState('');

  const loadCameras = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/cameras', { cache: 'no-store' });
      if (res.status === 401) {
        setStatus('guest');
        return;
      }
      if (!res.ok) throw new Error('No se pudo cargar');
      const data = (await res.json()) as { cameras?: Camera[] };
      setCameras(Array.isArray(data.cameras) ? data.cameras : []);
      setDirty(false);
      setNotice(null);
    } catch {
      setNotice({ type: 'error', text: 'No se pudo cargar el listado de cámaras' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const checkSession = async () => {
      try {
        const res = await fetch('/api/admin/session', { cache: 'no-store' });
        const data = (await res.json()) as { authenticated?: boolean; configured?: boolean };
        if (cancelled) return;

        setConfigured(Boolean(data.configured));

        if (data.authenticated) {
          setStatus('authed');
          await loadCameras();
        } else {
          setStatus('guest');
        }
      } catch {
        if (!cancelled) setStatus('guest');
      }
    };

    void checkSession();

    return () => {
      cancelled = true;
    };
  }, [loadCameras]);

  useEffect(() => {
    if (!dirty) return;

    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoggingIn(true);
    setLoginError(null);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;

      if (!res.ok) {
        setLoginError(data?.error ?? 'No se pudo iniciar sesión');
        return;
      }

      setPassword('');
      setStatus('authed');
      await loadCameras();
    } catch {
      setLoginError('Error de conexión con el servidor');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } finally {
      setStatus('guest');
      setCameras([]);
      setDirty(false);
      setNotice(null);
    }
  };

  const updateCamera = (index: number, patch: Partial<Camera>) => {
    setCameras((prev) => prev.map((camera, i) => (i === index ? { ...camera, ...patch } : camera)));
    setDirty(true);
    setNotice(null);
  };

  const addCamera = () => {
    setCameras((prev) => [
      ...prev,
      {
        id: `nueva-${Date.now()}`,
        name: 'Nueva cámara',
        group: 'Sin zona',
        location: '',
        url: '',
        enabled: true,
      },
    ]);
    setDirty(true);
    setNotice(null);
  };

  const removeCamera = (index: number) => {
    const camera = cameras[index];
    if (!camera) return;
    if (!window.confirm(`¿Eliminar "${camera.name}" del listado?`)) return;
    setCameras((prev) => prev.filter((_, i) => i !== index));
    setDirty(true);
    setNotice(null);
  };

  const setAllEnabled = (enabled: boolean) => {
    setCameras((prev) => prev.map((camera) => ({ ...camera, enabled })));
    setDirty(true);
    setNotice(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setNotice(null);

    try {
      const res = await fetch('/api/admin/cameras', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cameras }),
      });
      const data = (await res.json().catch(() => null)) as
        | { cameras?: Camera[]; error?: string }
        | null;

      if (res.status === 401) {
        setStatus('guest');
        return;
      }

      if (!res.ok) {
        setNotice({ type: 'error', text: data?.error ?? 'No se pudieron guardar los cambios' });
        return;
      }

      if (Array.isArray(data?.cameras)) setCameras(data.cameras);
      setDirty(false);
      setNotice({ type: 'ok', text: 'Cambios guardados' });
    } catch {
      setNotice({ type: 'error', text: 'Error de conexión con el servidor' });
    } finally {
      setSaving(false);
    }
  };

  const enabledCount = cameras.filter((camera) => camera.enabled).length;

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return cameras
      .map((camera, index) => ({ camera, index }))
      .filter(({ camera }) => {
        if (!search) return true;
        return [camera.name, camera.group, camera.location, camera.url].some((value) =>
          value.toLowerCase().includes(search)
        );
      });
  }, [cameras, query]);

  if (status === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0F14] font-sans text-corp-text">
        <div className="flex items-center gap-2 font-mono text-xs text-corp-muted">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-corp-accent"></span>
          Verificando sesión...
        </div>
      </div>
    );
  }

  if (status === 'guest') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0F14] p-4 font-sans text-corp-text">
        <div className="w-full max-w-sm space-y-5 rounded-lg border border-corp-border bg-corp-surface p-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded border border-slate-700/80 bg-slate-800/80 text-corp-accent">
              <i className="fa-solid fa-lock text-sm"></i>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-corp-heading">
                CHECKY // ADMIN
              </div>
              <div className="font-mono text-[9px] text-corp-muted">Acceso restringido</div>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <Field label="Contraseña">
              <input
                type="password"
                autoFocus
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={inputClass}
                placeholder="••••••••"
              />
            </Field>

            {loginError && (
              <p className="rounded border border-red-900/60 bg-red-950/40 px-2 py-1.5 text-[10px] text-red-300">
                {loginError}
              </p>
            )}

            {!configured && (
              <p className="rounded border border-amber-800/60 bg-amber-950/30 px-2 py-1.5 text-[10px] text-amber-300">
                Define <code className="font-mono">ADMIN_PASSWORD</code> en{' '}
                <code className="font-mono">.env.local</code> y reinicia el servidor.
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn || !configured}
              className="w-full rounded bg-sky-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loggingIn ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <div className="flex items-center justify-between border-t border-corp-border pt-3 font-mono text-[11px] text-slate-400">
            <Link href="/" className="transition-colors hover:text-corp-heading">
              ← Volver al monitoreo
            </Link>
            <span className="flex items-center gap-2 sm:gap-3">
              <span>CHECKY v4.89</span>
              <a
                href="https://github.com/d4vidcode/checky"
                target="_blank"
                rel="noreferrer"
                title="Ver repositorio en GitHub"
                className="flex items-center gap-1 text-slate-400 transition-colors hover:text-corp-heading"
              >
                <i className="fa-brands fa-github text-[11px]"></i>
                <span className="hidden sm:inline">GITHUB</span>
              </a>
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0F14] font-sans text-corp-text">
      <header className="sticky top-0 z-20 border-b border-corp-border bg-corp-surface px-3 py-2 sm:px-4">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-slate-700/80 bg-slate-800/80 text-corp-accent">
              <i className="fa-solid fa-sliders text-xs"></i>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-corp-heading sm:text-xs">
                  CHECKY // ADMIN
                </span>
                <span className="rounded border border-slate-700/60 bg-slate-800 px-1 py-0.5 font-mono text-[9px] text-slate-300">
                  CÁMARAS
                </span>
              </div>
              <div className="truncate font-mono text-[9px] text-corp-muted">
                {enabledCount} de {cameras.length} activas
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded border border-corp-border bg-corp-subtle px-2 py-1 text-corp-secondary transition-colors hover:border-slate-600 hover:text-corp-heading"
            >
              <i className="fa-solid fa-tv text-[9px]"></i>
              Ver dashboard
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded border border-corp-border bg-corp-subtle px-2 py-1 text-corp-muted transition-colors hover:border-red-900 hover:text-red-400"
            >
              <i className="fa-solid fa-power-off text-[9px]"></i>
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-3 p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className={`${inputClass} h-8 min-w-[160px] flex-1 sm:max-w-xs`}
            placeholder="Buscar por nombre, zona o URL..."
            aria-label="Buscar cámaras"
          />
          <button
            type="button"
            onClick={addCamera}
            className="flex h-8 items-center gap-1.5 rounded border border-corp-border bg-corp-subtle px-2.5 font-mono text-[10px] text-slate-200 transition-colors hover:border-slate-600"
          >
            <i className="fa-solid fa-plus text-[9px]"></i>
            Añadir
          </button>
          <span className="hidden flex-1 sm:block"></span>
          <button
            type="button"
            onClick={() => setAllEnabled(true)}
            className="h-8 rounded px-2 font-mono text-[10px] text-corp-muted transition-colors hover:text-corp-heading"
          >
            Activar todas
          </button>
          <button
            type="button"
            onClick={() => setAllEnabled(false)}
            className="h-8 rounded px-2 font-mono text-[10px] text-corp-muted transition-colors hover:text-corp-heading"
          >
            Desactivar todas
          </button>
          <button
            type="button"
            onClick={() => void loadCameras()}
            disabled={!dirty || loading}
            className="h-8 rounded border border-corp-border bg-corp-subtle px-2.5 font-mono text-[10px] text-corp-secondary transition-colors hover:border-slate-600 hover:text-corp-heading disabled:cursor-not-allowed disabled:opacity-40"
          >
            Descartar
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={!dirty || saving}
            className="flex h-8 items-center gap-1.5 rounded bg-sky-600 px-3 font-mono text-[10px] font-semibold text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <i className={`fa-solid ${saving ? 'fa-spinner animate-spin' : 'fa-floppy-disk'} text-[9px]`}></i>
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>

        {notice && (
          <div
            className={`rounded border px-2.5 py-1.5 font-mono text-[10px] ${
              notice.type === 'ok'
                ? 'border-emerald-900/60 bg-emerald-950/30 text-emerald-300'
                : 'border-red-900/60 bg-red-950/30 text-red-300'
            }`}
          >
            {notice.text}
          </div>
        )}

        <p className="font-mono text-[9px] leading-relaxed text-corp-muted">
          Las cámaras ocultas dejan de mostrarse en el dashboard de todos los visitantes. Los cambios
          se guardan en <span className="text-corp-secondary">data/cameras.json</span>.
        </p>

        {loading ? (
          <div className="flex items-center gap-2 rounded-lg border border-corp-border bg-corp-surface p-4 font-mono text-[10px] text-corp-muted">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-corp-accent"></span>
            Cargando cámaras...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-lg border border-corp-border bg-corp-surface p-4 text-center font-mono text-[10px] text-corp-muted">
            {cameras.length === 0 ? 'No hay cámaras registradas.' : 'Ningún resultado para la búsqueda.'}
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(({ camera, index }) => (
              <div
                key={`${camera.id}-${index}`}
                className={`rounded-lg border p-2.5 transition-colors sm:p-3 ${
                  camera.enabled
                    ? 'border-corp-border bg-corp-surface'
                    : 'border-corp-border/60 bg-corp-surface/40'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <label className="flex cursor-pointer select-none items-center gap-1.5 rounded border border-corp-border bg-[#0B0F14] px-2 py-1.5 font-mono text-[10px] text-corp-secondary">
                    <input
                      type="checkbox"
                      checked={camera.enabled}
                      onChange={(event) => updateCamera(index, { enabled: event.target.checked })}
                      className="h-3.5 w-3.5 accent-sky-500"
                    />
                    <span className={camera.enabled ? 'text-corp-accent' : ''}>
                      {camera.enabled ? 'Visible' : 'Oculta'}
                    </span>
                  </label>

                  <input
                    value={camera.name}
                    onChange={(event) => updateCamera(index, { name: event.target.value })}
                    className={`${inputClass} min-w-[160px] flex-1 font-semibold`}
                    placeholder="Nombre de la cámara"
                    aria-label="Nombre"
                  />

                  <span className="hidden font-mono text-[9px] text-corp-muted md:inline">
                    {camera.id}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeCamera(index)}
                    title="Eliminar cámara"
                    className="flex h-7 w-7 items-center justify-center rounded border border-corp-border bg-[#0B0F14] text-corp-muted transition-colors hover:border-red-900 hover:text-red-400"
                  >
                    <i className="fa-solid fa-trash-can text-[10px]"></i>
                  </button>
                </div>

                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <Field label="Zona">
                    <input
                      value={camera.group}
                      onChange={(event) => updateCamera(index, { group: event.target.value })}
                      className={inputClass}
                      placeholder="Ej. Miraflores"
                    />
                  </Field>
                  <Field label="Ubicación">
                    <input
                      value={camera.location}
                      onChange={(event) => updateCamera(index, { location: event.target.value })}
                      className={inputClass}
                      placeholder="Ej. Cuadra 12 - Miraflores"
                    />
                  </Field>
                </div>

                <div className="mt-2">
                  <Field label="URL del stream (HLS)">
                    <input
                      value={camera.url}
                      onChange={(event) => updateCamera(index, { url: event.target.value })}
                      className={`${inputClass} font-mono text-[10px]`}
                      placeholder="https://.../index.m3u8"
                    />
                  </Field>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-corp-border pt-3 font-mono text-[10px] text-slate-400 sm:text-[11px]">
          <span>SISTEMA CHECKY // ADMINISTRACIÓN</span>
          <span className="flex items-center gap-2">
            <a
              href="https://github.com/d4vidcode/checky"
              target="_blank"
              rel="noreferrer"
              title="Ver repositorio en GitHub"
              className="flex items-center gap-1 text-slate-400 transition-colors hover:text-corp-heading"
            >
              <i className="fa-brands fa-github text-[10px] sm:text-[11px]"></i>
              <span>GITHUB</span>
            </a>
            <span className="text-slate-500">•</span>
            <span>CHECKY v4.89</span>
          </span>
        </div>
      </main>
    </div>
  );
}
