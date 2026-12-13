'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Camera } from '@/lib/camera-types';
import { useI18n, usePageTitle } from '@/lib/i18n-client';
import { LanguageToggle } from '@/components/language-toggle';

type Status = 'checking' | 'guest' | 'authed';
type NoticeKey = 'saved' | 'saveError' | 'loadError' | 'connectionError';
type Notice = { type: 'ok' | 'error'; key: NoticeKey } | null;

const inputClass =
  'w-full rounded border border-[#1E293B] bg-[#0B0F14] px-3 py-2 text-sm text-slate-200 outline-none transition-colors placeholder:text-slate-500 focus:border-[#0084d1] focus:ring-1 focus:ring-[#0084d1]/40';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="block font-mono text-[10px] uppercase tracking-wide text-slate-400">{label}</span>
      {children}
    </label>
  );
}

export default function AdminPage() {
  const { t } = useI18n();
  usePageTitle(t.meta.adminTitle);

  const [status, setStatus] = useState<Status>('checking');
  const [configured, setConfigured] = useState(true);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [cameras, setCameras] = useState<Camera[]>([]);
  const [camerasLoading, setCamerasLoading] = useState(true);
  const [now, setNow] = useState<Date | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [query, setQuery] = useState('');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Camera | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const loadCameras = useCallback(async () => {
    setLoading(true);
    setCamerasLoading(true);
    try {
      const res = await fetch('/api/admin/cameras', { cache: 'no-store' });
      if (res.status === 401) { setStatus('guest'); return; }
      if (!res.ok) throw new Error('No se pudo cargar');
      const data = (await res.json()) as { cameras?: Camera[] };
      setCameras(Array.isArray(data.cameras) ? data.cameras : []);
      setDirty(false);
      setNotice(null);
    } catch {
      setNotice({ type: 'error', key: 'loadError' });
    } finally {
      setLoading(false);
      setCamerasLoading(false);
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
        if (data.authenticated) { setStatus('authed'); await loadCameras(); }
        else setStatus('guest');
      } catch { if (!cancelled) setStatus('guest'); }
    };
    void checkSession();
    return () => { cancelled = true; };
  }, [loadCameras]);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    setNow(new Date());
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
      if (!res.ok) {
        setLoginError(res.status === 401 ? t.admin.wrongPassword : res.status === 503 ? t.admin.envHint.join('') : t.admin.loginError);
        return;
      }
      setPassword(''); setStatus('authed'); await loadCameras();
    } catch { setLoginError(t.admin.connectionError); }
    finally { setLoggingIn(false); }
  };

  const handleLogout = async () => {
    try { await fetch('/api/admin/logout', { method: 'POST' }); }
    finally { setStatus('guest'); setCameras([]); setDirty(false); setNotice(null); }
  };

  const updateCamera = (index: number, patch: Partial<Camera>) => {
    setCameras((prev) => prev.map((camera, i) => (i === index ? { ...camera, ...patch } : camera)));
    setDirty(true); setNotice(null);
  };

  const addCamera = () => {
    setEditing({ id: `nueva-${Date.now()}`, name: t.admin.newCamera, group: t.admin.noZone, location: '', url: '', enabled: true });
    setEditingIndex(null); setModalOpen(true); setNotice(null);
  };

  const openEdit = (index: number) => {
    setEditing({ ...cameras[index] }); setEditingIndex(index); setModalOpen(true); setNotice(null);
  };

  const closeModal = () => { setModalOpen(false); setEditing(null); setEditingIndex(null); };

  const saveModal = () => {
    if (!editing) return;
    if (editingIndex === null) setCameras((prev) => [...prev, editing]);
    else setCameras((prev) => prev.map((c, i) => (i === editingIndex ? editing : c)));
    setDirty(true); setNotice(null); closeModal();
  };

  const removeCamera = (index: number) => {
    const camera = cameras[index]; if (!camera) return;
    if (!window.confirm(t.admin.deleteConfirm(camera.name))) return;
    setCameras((prev) => prev.filter((_, i) => i !== index)); setDirty(true); setNotice(null);
  };

  const setAllEnabled = (enabled: boolean) => { setCameras((prev) => prev.map((camera) => ({ ...camera, enabled }))); setDirty(true); setNotice(null); };

  const handleSave = async () => {
    setSaving(true); setNotice(null);
    try {
      const res = await fetch('/api/admin/cameras', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cameras }) });
      const data = (await res.json().catch(() => null)) as { cameras?: Camera[]; error?: string } | null;
      if (res.status === 401) { setStatus('guest'); return; }
      if (!res.ok) { setNotice({ type: 'error', key: 'saveError' }); return; }
      if (Array.isArray(data?.cameras)) setCameras(data.cameras);
      setDirty(false); setNotice({ type: 'ok', key: 'saved' });
    } catch { setNotice({ type: 'error', key: 'connectionError' }); }
    finally { setSaving(false); }
  };

  const enabledCount = cameras.filter((c) => c.enabled).length;
  const utcTime = now ? now.toUTCString().split(' ')[4] : '--:--:--';
  const localTime = now ? now.toLocaleTimeString('es-PE', { hour12: false, timeZone: 'America/Lima' }) : '--:--:--';

  const zones = useMemo(() => Array.from(new Set(cameras.map((c) => c.group).filter(Boolean))), [cameras]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return cameras.map((camera, index) => ({ camera, index })).filter(({ camera }) => {
      if (search && ![camera.name, camera.group, camera.location, camera.url].some((v) => v.toLowerCase().includes(search))) return false;
      if (zoneFilter !== 'all' && camera.group !== zoneFilter) return false;
      if (statusFilter === 'visible' && !camera.enabled) return false;
      if (statusFilter === 'hidden' && camera.enabled) return false;
      return true;
    });
  }, [cameras, query, zoneFilter, statusFilter]);

  useEffect(() => {
    if (!modalOpen || !editing?.url || !videoRef.current) return;
    const video = videoRef.current;
    let hls: any;
    (async () => {
      const Hls = (await import('hls.js')).default;
      if (Hls.isSupported()) {
        hls = new Hls();
        hls.loadSource(editing.url);
        hls.attachMedia(video);
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = editing.url;
      }
    })();
    return () => { if (hls) hls.destroy(); };
  }, [modalOpen, editing?.url]);

  if (status === 'checking') {
    return <div className="flex min-h-screen items-center justify-center bg-[#080E14] font-sans text-slate-200"><div className="flex items-center gap-2 font-mono text-xs text-slate-400"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#0084d1]"></span>{t.admin.checking}</div></div>;
  }

  if (status === 'guest') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080E14] p-4 font-sans text-slate-200">
        <div className="w-full max-w-sm space-y-5 rounded-lg border border-[#1E293B] bg-[#111922] p-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded border border-[#1E293B] bg-[#0B0F14] text-[#0084d1]"><i className="fa-solid fa-lock text-sm"></i></div>
            <div><div className="text-xs font-semibold uppercase tracking-wide text-white">Checky</div><div className="font-mono text-[9px] text-slate-400">{t.admin.restricted}</div></div>
          </div>
          <form onSubmit={handleLogin} className="space-y-3">
            <Field label={t.admin.password}><input type="password" autoFocus autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} placeholder="••••••••" /></Field>
            {loginError && <p className="rounded border border-red-900/60 bg-red-950/40 px-2 py-1.5 text-[10px] text-red-300">{loginError}</p>}
            {!configured && <p className="rounded border border-amber-800/60 bg-amber-950/30 px-2 py-1.5 text-[10px] text-amber-300">{t.admin.envHint[0]}<code className="font-mono">{t.admin.envHint[1]}</code>{t.admin.envHint[2]}<code className="font-mono">{t.admin.envHint[3]}</code>{t.admin.envHint[4]}</p>}
            <button type="submit" disabled={loggingIn || !configured} className="w-full rounded bg-[#0084d1] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#006bb3] disabled:cursor-not-allowed disabled:opacity-60">{loggingIn ? t.admin.signingIn : t.admin.signIn}</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#080E14] font-sans text-slate-200">
      <header className="sticky top-0 z-30 flex min-h-[52px] shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#1E293B] bg-[#111922] px-3 py-2 sm:px-4 xl:static">
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3.5">
            <div className="flex items-center gap-2 sm:gap-2.5">
              <Link href="/" className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#1E293B] bg-[#0B0F14] text-[#0084d1]">
                <i className="fa-solid fa-shield-halved text-xs"></i>
              </Link>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1">
                  <Link
                    href="/"
                    className="truncate text-base font-bold tracking-tight text-white sm:text-lg md:text-xl"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Checky - Urban Cameras
                  </Link>
                </div>
                <span className="block truncate font-sans text-[14px] font-medium text-slate-400 sm:text-[14px]">
                  {t.dashboard.subtitle}
                </span>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="flex h-8 w-8 items-center justify-center rounded border border-[#1E293B] bg-[#111922] text-slate-400 transition-colors hover:border-slate-500 hover:text-white md:hidden"
              aria-label="Menu"
            >
              <i className={`fa-solid ${mobileMenuOpen ? 'fa-xmark' : 'fa-bars'} text-xs`}></i>
            </button>
            <div className="hidden items-center gap-2 sm:gap-3.5 md:flex">
              <div className="flex items-center whitespace-nowrap rounded border border-[#1E293B] bg-[#111922] px-2 py-1 font-mono text-[11px] text-[#0084d1]">
                <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-[#0084d1] live-dot"></span>
                <span className="font-medium">
                  {camerasLoading ? '—' : cameras.length}
                  <span className="hidden sm:inline"> {t.dashboard.cameras}</span>
                </span>
              </div>
              <LanguageToggle />
              <div className="hidden px-1 text-right font-mono text-[11px] leading-tight md:block">
                <div className="flex items-center justify-end gap-1 font-medium text-slate-200">
                  <span className="rounded bg-slate-800 px-1 text-[11px] text-corp-secondary">UTC</span>
                  <span>{utcTime}</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  Local: <span>{localTime}</span> GMT-5
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 transition-opacity duration-200 md:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <aside className={`absolute right-0 top-0 h-full w-72 border-l border-[#1E293B] bg-[#111922] p-4 shadow-2xl transition-transform duration-300 ease-out ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`} onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setMobileMenuOpen(false)} className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#1E293B] bg-[#0B0F14] text-slate-400 transition-colors hover:border-slate-500 hover:text-white" aria-label="Cerrar"><i className="fa-solid fa-xmark text-sm"></i></button>
            <div className="mb-4 flex items-center gap-2 border-b border-[#1E293B] pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded border border-[#1E293B] bg-[#0B0F14] text-[#0084d1]"><i className="fa-solid fa-shield-halved text-sm"></i></div>
              <span className="text-base font-bold tracking-tight text-white">Checky - Urban Cameras</span>
            </div>
            <div className="flex flex-col gap-3 font-mono text-[11px]">
              <div className="flex items-center gap-2 rounded-lg border border-[#1E293B] bg-[#0B0F14] px-3 py-2 text-[#0084d1]">
                <span className="h-2 w-2 rounded-full bg-[#0084d1] live-dot"></span>
                <span className="font-medium">{camerasLoading ? '—' : cameras.length} {t.dashboard.cameras}</span>
              </div>
              <Link href="/admin" className="flex items-center gap-2 rounded-lg border border-[#1E293B] bg-[#111922] px-3 py-2 text-slate-300 transition-colors hover:border-slate-500 hover:text-white"><i className="fa-solid fa-sliders text-[10px]"></i> ADMIN</Link>
              <LanguageToggle />
              <div className="rounded-lg border border-[#1E293B] bg-[#0B0F14] px-3 py-2 text-[11px] text-slate-400">
                <div className="flex items-center gap-1 text-slate-200">
                  <span className="rounded bg-slate-800 px-1 text-[10px] text-corp-secondary">UTC</span>
                  <span>{utcTime}</span>
                </div>
                <div className="mt-1">Local: {localTime} GMT-5</div>
              </div>
            </div>
          </aside>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-3 p-3 sm:p-4">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
          <input value={query} onChange={(e) => setQuery(e.target.value)} className={`${inputClass} h-9 sm:col-span-2`} placeholder={t.admin.searchPlaceholder} aria-label={t.admin.searchAria} />
          <select value={zoneFilter} onChange={(e) => setZoneFilter(e.target.value)} className={`${inputClass} h-9`}>
            <option value="all">{t.admin.todasZonas}</option>
            {zones.map((z) => <option key={z} value={z}>{z}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${inputClass} h-9`}>
            <option value="all">{t.admin.todos}</option>
            <option value="visible">{t.admin.visibles}</option>
            <option value="hidden">{t.admin.ocultas}</option>
          </select>
          <button type="button" onClick={() => setAllEnabled(true)} className="h-9 rounded border border-[#1E293B] bg-[#111922] px-3 font-mono text-[10px] text-slate-300 hover:text-white">{t.admin.activarTodo}</button>
          <button type="button" onClick={() => setAllEnabled(false)} className="h-9 rounded border border-[#1E293B] bg-[#111922] px-3 font-mono text-[10px] text-slate-300 hover:text-white">{t.admin.desactivarTodo}</button>
          <button type="button" onClick={() => void loadCameras()} disabled={!dirty || loading} className="h-9 rounded border border-[#1E293B] bg-[#111922] px-3 font-mono text-[10px] text-slate-300 hover:text-white disabled:opacity-40">{t.admin.descartar}</button>
          <button type="button" onClick={() => void handleSave()} disabled={!dirty || saving} className="flex h-9 items-center justify-center gap-1.5 rounded bg-[#0084d1] px-4 font-mono text-[10px] font-semibold text-white hover:bg-[#006bb3] disabled:opacity-40">
            <i className={`fa-solid ${saving ? 'fa-spinner animate-spin' : 'fa-floppy-disk'} text-[9px]`}></i>{saving ? t.admin.saving : t.admin.save}
          </button>
          <button type="button" onClick={addCamera} className="flex h-9 items-center justify-center gap-1.5 rounded bg-[#0084d1] px-4 font-mono text-[10px] font-semibold text-white hover:bg-[#006bb3]"><i className="fa-solid fa-plus text-[9px]"></i>{t.admin.add}</button>
        </div>

        {notice && (
          <div className={`rounded border px-3 py-2 font-mono text-[10px] ${notice.type === 'ok' ? 'border-emerald-900/60 bg-emerald-950/30 text-emerald-300' : 'border-red-900/60 bg-red-950/30 text-red-300'}`}>{t.admin[notice.key]}</div>
        )}

        {loading ? (
          <div className="flex items-center gap-2 rounded-lg border border-[#1E293B] bg-[#111922] p-4 font-mono text-[10px] text-slate-400"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#0084d1]"></span>{t.admin.loading}</div>
        ) : filtered.length === 0 ? (
          <div className="rounded-lg border border-[#1E293B] bg-[#111922] p-4 text-center font-mono text-[10px] text-slate-400">{cameras.length === 0 ? t.admin.empty : t.admin.noResults}</div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map(({ camera, index }) => (
              <div key={`${camera.id}-${index}`} className="rounded-lg border border-[#1E293B] bg-[#111922] p-3 hover:border-[#0084d1]/40">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${camera.enabled ? 'bg-[#0084d1]' : 'bg-slate-600'}`}></span>
                    <span className="truncate font-semibold text-white">{camera.name}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button type="button" onClick={() => openEdit(index)} className="flex h-7 w-7 items-center justify-center rounded border border-[#1E293B] bg-[#0B0F14] text-slate-400 hover:border-[#0084d1] hover:text-[#0084d1]" title="Ver"><i className="fa-solid fa-eye text-[10px]"></i></button>
                    <button type="button" onClick={() => openEdit(index)} className="flex h-7 w-7 items-center justify-center rounded border border-[#1E293B] bg-[#0B0F14] text-slate-400 hover:border-[#0084d1] hover:text-[#0084d1]"><i className="fa-solid fa-pen text-[10px]"></i></button>
                    <button type="button" onClick={() => removeCamera(index)} className="flex h-7 w-7 items-center justify-center rounded border border-[#1E293B] bg-[#0B0F14] text-slate-400 hover:border-red-900 hover:text-red-400"><i className="fa-solid fa-trash-can text-[10px]"></i></button>
                  </div>
                </div>
                <div className="mb-1 truncate font-mono text-[10px] text-slate-400">{camera.group} • {camera.id}</div>
                <div className="mb-1 truncate text-[11px] text-slate-300">{camera.location}</div>
                <div className="mb-2 truncate font-mono text-[10px] text-slate-500">{camera.url}</div>
                <label className="flex cursor-pointer items-center gap-1.5 font-mono text-[10px] text-slate-300">
                  <input type="checkbox" checked={camera.enabled} onChange={(e) => updateCamera(index, { enabled: e.target.checked })} className="h-3.5 w-3.5 accent-[#0084d1]" />
                  {camera.enabled ? t.admin.visible : t.admin.hiddenCamera}
                </label>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border-t border-[#1E293B] py-2 font-mono text-[11px] text-slate-300 sm:px-4 sm:text-xs" style={{ paddingLeft: 'max(0.75rem, env(safe-area-inset-left))', paddingRight: 'max(0.75rem, env(safe-area-inset-right))' }}>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
            <span className="font-medium text-slate-200">Sistema Checky // Administración</span>
            <span className="hidden text-slate-600 sm:inline">•</span>
            <span className="hidden sm:inline">{cameras.length} {t.dashboard.roadCameras}</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <Link href="/aviso-legal" className="flex items-center gap-1 text-slate-300 transition-colors hover:text-white"><i className="fa-solid fa-scale-balanced text-[11px] sm:text-xs"></i>            <span>{t.dashboard.legalNotice}</span></Link><span className="text-slate-600">•</span><a href="https://github.com/d4vidcode/checky" target="_blank" rel="noreferrer" className="flex items-center gap-1 text-slate-300 transition-colors hover:text-white"><i className="fa-brands fa-github text-[11px] sm:text-xs"></i><span>Github</span></a><span className="text-slate-500">•</span><span className="text-slate-300">Checky v4.89<span className="hidden sm:inline"> • {t.dashboard.monitoringLabel}</span></span></div>
        </div>
      </main>

      {modalOpen && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={closeModal}>
          <div className="w-full max-w-2xl rounded-lg border border-[#1E293B] bg-[#111922] p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between border-b border-[#1E293B] pb-3">
              <div>
                <h2 className="text-sm font-semibold text-white">{editingIndex === null ? t.admin.newCamera : t.admin.editarCamara}</h2>
                <p className="font-mono text-[10px] text-slate-400">{t.admin.idLabel} {editing.id}</p>
              </div>
              <button type="button" onClick={closeModal} className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1E293B] bg-[#0B0F14] text-slate-400 hover:text-white"><i className="fa-solid fa-xmark"></i></button>
            </div>
            <div className="space-y-4">
              <div className="rounded-lg border border-[#1E293B] bg-[#0B0F14] p-3">
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wide text-slate-400">{t.admin.estadoSeccion}</div>
                <label className="flex items-center gap-3">
                  <input type="checkbox" checked={editing.enabled} onChange={(e) => setEditing({ ...editing, enabled: e.target.checked })} className="h-4 w-4 accent-[#0084d1]" />
                  <div><div className="text-sm text-white">{t.admin.visible}</div><div className="font-mono text-[10px] text-slate-400">{t.admin.hiddenCameraDesc}</div></div>
                </label>
              </div>
              <div className="rounded-lg border border-[#1E293B] bg-[#0B0F14] p-3">
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wide text-slate-400">{t.admin.infoGeneral}</div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label={t.admin.nombre}><input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className={inputClass} placeholder={t.admin.namePlaceholder} /></Field>
                  <Field label={t.admin.zona}><input value={editing.group} onChange={(e) => setEditing({ ...editing, group: e.target.value })} className={inputClass} placeholder={t.admin.zonePlaceholder} /></Field>
                </div>
                <div className="mt-3"><Field label={t.admin.ubicacion}><input value={editing.location} onChange={(e) => setEditing({ ...editing, location: e.target.value })} className={inputClass} placeholder={t.admin.locationPlaceholder} /></Field></div>
              </div>
              <div className="rounded-lg border border-[#1E293B] bg-[#0B0F14] p-3">
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wide text-slate-400">{t.admin.vistaPrevia}</div>
                <video ref={videoRef} className="aspect-video w-full rounded border border-[#1E293B] bg-black" controls muted playsInline />
              </div>
              <div className="rounded-lg border border-[#1E293B] bg-[#0B0F14] p-3">
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wide text-slate-400">{t.admin.transmisionFuente}</div>
                <Field label={t.admin.streamUrl}><input value={editing.url} onChange={(e) => setEditing({ ...editing, url: e.target.value })} className={`${inputClass} font-mono text-[10px]`} placeholder="https://.../index.m3u8" /></Field>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[#1E293B] pt-3">
              <span className="font-mono text-[9px] text-slate-500">{t.admin.ultimoCambio} —</span>
              <div className="flex gap-2">
                <button type="button" onClick={closeModal} className="rounded border border-[#1E293B] bg-[#0B0F14] px-3 py-1.5 font-mono text-[10px] text-slate-300 hover:text-white">{t.admin.cancelar}</button>
                <button type="button" onClick={saveModal} className="rounded bg-[#0084d1] px-3 py-1.5 font-mono text-[10px] font-semibold text-white hover:bg-[#006bb3]">{t.admin.guardarCambios}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
