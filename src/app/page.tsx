'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Hls from 'hls.js';
import type { Camera } from '@/lib/camera-types';
import { useI18n, usePageTitle } from '@/lib/i18n-client';
import { LanguageToggle } from '@/components/language-toggle';



const SIDEBAR_LIST = 'grid grid-cols-2 gap-2 sm:grid-cols-3 xl:flex xl:flex-col xl:gap-1';

function LiveBadge() {
  const { t } = useI18n();

  return (
    <span className="absolute left-1 top-1 z-10 flex items-center gap-1 rounded border border-sky-800/70 bg-black/80 px-1 py-0.5 font-mono text-[7px] font-semibold uppercase tracking-wide text-corp-accent">
            {t.dashboard.live}
    </span>
  );
}

function CameraPreview({
  camera,
  active,
  onClick,
  variant = 'row',
}: {
  camera: Camera;
  active: boolean;
  onClick: () => void;
  variant?: 'row' | 'tile';
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerFrameRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const { t } = useI18n();
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');
  const [loaded, setLoaded] = useState(false);

  // Solo descargamos la previsualización cuando la tarjeta entra en pantalla.
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? false),
      { rootMargin: '200px 0px' }
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !inView) return;

    setLoaded(false);

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        maxBufferLength: 10,
        maxMaxBufferLength: 20,
      });
      hlsRef.current = hls;

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setLoaded(true);
        video.play().catch(() => {});
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) setLoaded(false);
      });

      hls.loadSource(camera.url);
      hls.attachMedia(video);
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = camera.url;
      const onMetadata = () => {
        setLoaded(true);
        video.play().catch(() => {});
      };
      video.addEventListener('loadedmetadata', onMetadata, { once: true });

      return () => {
        video.removeEventListener('loadedmetadata', onMetadata);
        video.removeAttribute('src');
        video.load();
      };
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [camera.url, inView]);

  if (variant === 'tile') {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        title={`${camera.name} — ${camera.location}`}
        className={`group relative flex h-full min-h-[104px] w-full flex-col overflow-hidden rounded-lg border text-left transition-colors aspect-video xl:aspect-auto ${
          active
            ? 'border-sky-600/80 bg-sky-950/40'
            : 'border-corp-border bg-black hover:border-slate-500'
        }`}
      >
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
          muted
          playsInline
          autoPlay
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent"></div>

        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-corp-accent"></span>
          </div>
        )}

        <span className="absolute right-1.5 top-1.5 z-10 flex items-center gap-1 rounded border border-black/60 bg-black/70 px-1 py-0.5 font-mono text-[7px] font-semibold uppercase tracking-wide text-corp-accent">
                    {t.dashboard.live}
        </span>

        <div className="relative z-10 mt-auto w-full p-2">
          <div className="truncate text-[14px] font-semibold text-slate-100">{camera.name}</div>
          <div className="truncate font-mono text-[14px] text-slate-300/90">
            {camera.location || t.dashboard.noLocation}
          </div>
          <span className="mt-1 inline-flex max-w-full items-center rounded border border-white/15 bg-black/60 px-1 py-px font-mono text-[8px] uppercase tracking-wide text-corp-accent backdrop-blur-sm">
            <span className="truncate">{camera.group}</span>
          </span>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      title={`${camera.name} — ${camera.location}`}
      className={`group relative flex w-full flex-col overflow-hidden rounded-lg border text-left transition-colors xl:flex-row xl:items-center xl:gap-2 xl:p-1.5 ${
        active
          ? 'border-sky-700/80 bg-sky-950/30'
          : 'border-corp-border bg-corp-subtle/40 hover:border-slate-600 hover:bg-corp-subtle'
      }`}
    >
      <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-black xl:w-24 xl:rounded">
        <video ref={videoRef} className="h-full w-full object-cover" muted playsInline autoPlay />
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-corp-accent"></span>
          </div>
        )}
        {active && <LiveBadge />}
      </div>

      <div className="min-w-0 flex-1 p-1.5 xl:p-0 xl:pr-1">
        <div className="flex items-center gap-1.5">
                    <span
            className={`truncate text-[14px] font-semibold ${
              active ? 'text-corp-heading' : 'text-slate-300 group-hover:text-corp-heading'
            }`}
          >
            {camera.name}
          </span>
        </div>
        <div className="truncate font-mono text-[12px] text-slate-400">{camera.location}</div>
        <span className="mt-0.5 inline-flex max-w-full items-center rounded border border-corp-border bg-corp-subtle px-1 py-px font-mono text-[8px] uppercase tracking-wide text-corp-secondary">
          <span className="truncate">{camera.group}</span>
        </span>
      </div>
    </button>
  );
}

function ExternalPreview({ active, onClick }: { active: boolean; onClick: () => void }) {
  const { t } = useI18n();

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`group relative flex w-full flex-col overflow-hidden rounded-lg border text-left transition-colors xl:flex-row xl:items-center xl:gap-2 xl:p-1.5 ${
        active
          ? 'border-cyan-700/80 bg-cyan-950/25'
          : 'border-corp-border bg-corp-subtle/40 hover:border-slate-600 hover:bg-corp-subtle'
      }`}
    >
      <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-black xl:w-24 xl:rounded">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://embed.skylinewebcams.com/img/3115.jpg"
          alt="Checky stream"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
        <span className="absolute bottom-1 left-1 z-10 rounded bg-black/80 px-1 py-0.5 font-mono text-[7px] uppercase tracking-wide text-cyan-300">
          Skyline
        </span>
        {active && (
          <span className="absolute left-1 top-1 z-10 flex items-center gap-1 rounded border border-cyan-800/70 bg-black/80 px-1 py-0.5 font-mono text-[7px] font-semibold uppercase tracking-wide text-cyan-400">
                        {t.dashboard.live}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1 p-1.5 xl:p-0 xl:pr-1">
        <div className="flex items-center gap-1.5">
                    <span
            className={`truncate text-[14px] font-semibold ${
              active ? 'text-corp-heading' : 'text-slate-300 group-hover:text-corp-heading'
            }`}
          >
            Lima - Miraflores
          </span>
        </div>
        <div className="truncate font-mono text-[12px] text-slate-400">—</div>
        <span className="mt-0.5 inline-flex max-w-full items-center rounded border border-cyan-900/70 bg-cyan-950/40 px-1 py-px font-mono text-[8px] uppercase tracking-wide text-cyan-400">
          <span className="truncate">{t.dashboard.externalProxy}</span>
        </span>
      </div>
    </button>
  );
}

export default function Home() {
  const { t } = useI18n();
  usePageTitle(t.meta.dashboardTitle);

  const [cameras, setCameras] = useState<Camera[]>([]);
  const [camerasLoading, setCamerasLoading] = useState(true);
  const [camerasError, setCamerasError] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [showExternal, setShowExternal] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [resolution, setResolution] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const playerFrameRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const externalVideoRef = useRef<HTMLVideoElement>(null);
  const externalHlsRef = useRef<Hls | null>(null);
  const [externalLoading, setExternalLoading] = useState(true);
  const [externalError, setExternalError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const retryRef = useRef(0);
  const [videoReady, setVideoReady] = useState(false);
  const [streamDown, setStreamDown] = useState(false);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const toggleFullscreen = () => {
    const el = playerFrameRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen().then(() => setFullscreen(true));
    } else {
      document.exitFullscreen().then(() => setFullscreen(false));
    }
  };

  const selectedCamera = useMemo(
    () => cameras.find((camera) => camera.id === selectedId) ?? cameras[0] ?? null,
    [cameras, selectedId]
  );
  const selectedUrl = selectedCamera?.url ?? null;

  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = setInterval(tick, 1000);
    const frame = requestAnimationFrame(tick);

    return () => {
      clearInterval(timer);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Resolución real del stream activo (se lee del elemento <video>)
  useEffect(() => {
    const read = () => {
      const video = showExternal ? externalVideoRef.current : videoRef.current;
      setResolution(
        video && video.videoWidth > 0 ? `${video.videoWidth}×${video.videoHeight}` : null
      );
    };

    read();
    const timer = window.setInterval(read, 2000);

    return () => window.clearInterval(timer);
  }, [showExternal, selectedUrl]);

  useEffect(() => {
    let cancelled = false;

    const loadCameras = async () => {
      try {
        const res = await fetch('/api/cameras', { cache: 'no-store' });
        if (!res.ok) throw new Error('No se pudo cargar el listado');
        const data = (await res.json()) as { cameras?: Camera[] };
        if (cancelled) return;
        setCameras(Array.isArray(data.cameras) ? data.cameras : []);
        setCamerasError(false);
      } catch {
        if (!cancelled) setCamerasError(true);
      } finally {
        if (!cancelled) setCamerasLoading(false);
      }
    };

    void loadCameras();

    const onFocus = () => {
      void loadCameras();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') void loadCameras();
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    if (showExternal) return;

    const video = videoRef.current;
    if (!video || !selectedUrl) return;

    setIsLoading(true);
    setHasError(false);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

     const src = selectedUrl;

     retryRef.current = 0;

     if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
      });
      hlsRef.current = hls;

       hls.on(Hls.Events.ERROR, (event, data) => {
         if (data.fatal) {
           if (retryRef.current < 3) {
             retryRef.current += 1;
             setIsLoading(true);
             setTimeout(() => {
               hls.destroy();
               setRetryTick((x) => x + 1);
             }, 2000);
           } else {
             setHasError(true);
             setIsLoading(false);
           }
         }
       });

      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setIsLoading(false);
        video.play().catch(() => {});
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
      video.addEventListener('loadedmetadata', () => {
        setIsLoading(false);
        video.play().catch(() => {});
      }, { once: true });
      video.addEventListener('error', () => {
        setHasError(true);
        setIsLoading(false);
      }, { once: true });
    } else {
      setHasError(true);
      setIsLoading(false);
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [selectedUrl, showExternal, retryTick]);

  useEffect(() => {
    const video = externalVideoRef.current;
    if (!video || !showExternal) return;

    setExternalLoading(true);
    setExternalError(false);

    if (externalHlsRef.current) {
      externalHlsRef.current.destroy();
      externalHlsRef.current = null;
    }

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
      });
      externalHlsRef.current = hls;

      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          setExternalError(true);
          setExternalLoading(false);
        }
      });

      hls.loadSource('/api/skyline/m3u8');
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setExternalLoading(false);
        video.play().catch(() => {});
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = '/api/skyline/m3u8';
      video.addEventListener('loadedmetadata', () => {
        setExternalLoading(false);
        video.play().catch(() => {});
      }, { once: true });
      video.addEventListener('error', () => {
        setExternalError(true);
        setExternalLoading(false);
      }, { once: true });
    } else {
      setExternalError(true);
      setExternalLoading(false);
    }

    return () => {
      if (externalHlsRef.current) {
        externalHlsRef.current.destroy();
        externalHlsRef.current = null;
      }
    };
  }, [showExternal]);

  const selectCamera = (camera: Camera) => {
    setSelectedId(camera.id);
    setShowExternal(false);
  };

  const selectExternal = () => {
    setShowExternal(true);
  };

  const utcTime = now ? `${now.toISOString().slice(11, 19)}Z` : '--:--:--Z';
  const localTime = now
    ? new Date(now.getTime() - 5 * 3600 * 1000).toISOString().slice(11, 19)
    : '--:--:--';

  const title = showExternal
    ? 'Lima - Miraflores'
    : selectedCamera?.name ?? t.dashboard.noCamerasTitle;
  const group = showExternal ? t.dashboard.live : selectedCamera?.group ?? t.dashboard.adminGroup;
  const location = showExternal
    ? t.dashboard.externalLocation
    : selectedCamera?.location ?? t.dashboard.adminLocation;

  const selectedIndex = selectedCamera
    ? cameras.findIndex((camera) => camera.id === selectedCamera.id)
    : -1;

  const streamHost = useMemo(() => {
    if (showExternal) return 'cdn.skylinewebcams.com';
    if (!selectedCamera) return '—';
    try {
      return new URL(selectedCamera.url).host;
    } catch {
      return selectedCamera.url;
    }
  }, [showExternal, selectedCamera]);

  // Resolución real → etiqueta de calidad legible
  const quality = useMemo(() => {
    if (!resolution) return '—';
    const height = Number(resolution.split('×')[1]);
    if (!Number.isFinite(height) || height <= 0) return '—';
    if (height >= 2160) return '4K UHD';
    if (height >= 1440) return 'QHD';
    if (height >= 1080) return 'Full HD';
    if (height >= 720) return 'HD';
    return 'SD';
  }, [resolution]);

  // Cuántas cámaras comparten la zona de la cámara activa
  const zoneCount = useMemo(
    () => cameras.filter((camera) => camera.group === group).length,
    [cameras, group]
  );

  const quickCameras = useMemo(() => {
    if (cameras.length <= 1) return [];
    if (!selectedCamera) return cameras.slice(0, 4);

    const sameZone = cameras.filter(
      (camera) => camera.id !== selectedCamera.id && camera.group === selectedCamera.group
    );
    const others = cameras.filter(
      (camera) => camera.id !== selectedCamera.id && camera.group !== selectedCamera.group
    );

    return [...sameZone, ...others].slice(0, 4);
  }, [cameras, selectedCamera]);

  const stepCamera = (delta: number) => {
    if (cameras.length === 0) return;
    const current = selectedIndex < 0 ? 0 : selectedIndex;
    const next = (current + delta + cameras.length) % cameras.length;
    selectCamera(cameras[next]);
  };

  const streamState = showExternal
    ? externalError
      ? 'offline'
      : externalLoading
        ? 'connecting'
        : 'online'
    : !selectedCamera
      ? 'noCamera'
      : hasError
        ? 'offline'
        : isLoading
          ? 'connecting'
          : 'online';

  const stateTone =
    streamState === 'online'
      ? {
          pill: 'border-emerald-800/60 bg-emerald-950/40 text-emerald-400',
          dot: 'bg-emerald-400 live-dot',
        }
      : streamState === 'offline'
        ? {
            pill: 'border-amber-800/60 bg-amber-950/40 text-amber-400',
            dot: 'bg-amber-400',
          }
        : streamState === 'connecting'
          ? {
              pill: 'border-sky-800/60 bg-sky-950/40 text-corp-accent',
              dot: 'bg-corp-accent live-dot',
            }
          : {
              pill: 'border-slate-700 bg-slate-800/60 text-slate-400',
              dot: 'bg-slate-500',
            };

  return (
    <div className="main-shell flex h-dvh min-h-0 flex-col overflow-hidden bg-[#0B0F14] font-sans text-corp-text antialiased select-none xl:h-screen">
      <header
        className="sticky top-0 z-30 flex min-h-[52px] shrink-0 flex-wrap items-center justify-between gap-2 border-b border-corp-border bg-corp-surface px-3 py-2 sm:px-4 xl:static"
      >
        <div className="flex min-w-0 items-center gap-2 sm:gap-3.5">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-slate-700/80 bg-slate-800/80 text-corp-accent">
              <i className="fa-solid fa-shield-halved text-xs"></i>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1">
                <span className="truncate text-base font-bold tracking-tight text-corp-heading sm:text-lg md:text-xl">
                  Checky - Urban Cameras
                </span>
                </div>
              <span className="block truncate font-sans text-[14px] font-medium text-corp-muted sm:text-[14px]">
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
            <div className="flex items-center whitespace-nowrap rounded border border-corp-border bg-corp-subtle px-2 py-1 font-mono text-[14px] text-corp-accent">
                            <span className="font-medium">
                {camerasLoading ? '—' : cameras.length}
                <span className="hidden sm:inline"> {t.dashboard.cameras}</span>
              </span>
            </div>
            <Link
              href="/admin"
              className="flex items-center gap-1.5 rounded border border-[#1E293B] bg-[#111922] px-2 py-1 font-mono text-[11px] text-slate-300 transition-colors hover:border-slate-600 hover:text-corp-heading"
              title={t.dashboard.adminTitle}
            >
              <i className="fa-solid fa-sliders text-[14px]"></i>
              <span className="hidden sm:inline">Admin</span>
            </Link>
            <LanguageToggle />
            <div className="hidden px-1 text-right font-mono text-[14px] leading-tight md:block">
              <div className="flex items-center justify-end gap-1 font-medium text-slate-200">
                <span className="rounded bg-slate-800 px-1 text-[11px] text-corp-secondary">UTC</span>
                <span>{utcTime}</span>
              </div>
              <div className="text-[14px] text-corp-muted">
                Local: <span>{localTime}</span> GMT-5
              </div>
            </div>
          </div>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-40 transition-opacity duration-200 md:hidden ${
          mobileMenuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={() => setMobileMenuOpen(false)}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        <aside
          className={`absolute right-0 top-0 h-full w-72 border-l border-corp-border bg-corp-surface p-4 shadow-2xl transition-transform duration-300 ease-out ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-corp-border bg-corp-subtle text-corp-muted transition-colors hover:border-slate-500 hover:text-corp-heading"
            aria-label="Cerrar"
          >
            <i className="fa-solid fa-xmark text-sm"></i>
          </button>
          <div className="mb-4 flex items-center gap-2 border-b border-corp-border pb-3">
            <div className="flex h-8 w-8 items-center justify-center rounded border border-slate-700/80 bg-slate-800/80 text-corp-accent">
              <i className="fa-solid fa-shield-halved text-sm"></i>
            </div>
            <span className="text-base font-bold tracking-tight text-corp-heading">Checky - Urban Cameras</span>
          </div>
          <div className="flex flex-col gap-3 font-mono text-xs">
            <div className="flex items-center gap-2 rounded-lg border border-corp-border bg-corp-subtle px-3 py-2 text-corp-accent">
                            <span className="font-medium">{camerasLoading ? '—' : cameras.length} {t.dashboard.cameras}</span>
            </div>
            <Link href="/admin" className="flex items-center gap-2 rounded-lg border border-corp-border bg-corp-subtle px-3 py-2 text-corp-secondary transition-colors hover:border-slate-600 hover:text-corp-heading">
              <i className="fa-solid fa-sliders text-[14px]"></i> ADMIN
            </Link>
            <Link href="/aviso-legal" className="flex items-center gap-2 rounded-lg border border-corp-border bg-corp-subtle px-3 py-2 text-corp-secondary transition-colors hover:border-slate-600 hover:text-corp-heading">
              <i className="fa-solid fa-scale-balanced text-[14px]"></i> Aviso Legal
            </Link>
            <a href="https://github.com/d4vidcode/Checky" target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-lg border border-corp-border bg-corp-subtle px-3 py-2 text-corp-secondary transition-colors hover:border-slate-600 hover:text-corp-heading">
              <i className="fa-brands fa-github text-[14px]"></i> GitHub
            </a>
            <div className="flex items-center justify-between rounded-lg border border-corp-border bg-corp-subtle px-3 py-2">
              <span className="text-[14px] uppercase tracking-wide text-corp-muted">Idioma</span>
              <LanguageToggle />
            </div>
            <div className="rounded-lg border border-corp-border bg-corp-subtle px-3 py-2 text-[14px] text-corp-muted">
              <div className="flex items-center gap-1 text-slate-200">
                <span className="rounded bg-slate-800 px-1 text-[11px] text-corp-secondary">UTC</span>
                <span>{utcTime}</span>
              </div>
              <div className="mt-1">Local: {localTime} GMT-5</div>
            </div>
            <div className="mt-2 flex items-center gap-2 text-[14px] text-corp-muted">
                            <span>{t.dashboard.liveUpper} • HLS STREAM</span>
            </div>
          </div>
        </aside>
      </div>

        <main className="dashboard-layout flex min-h-0 min-w-0 flex-1 flex-col gap-2 overflow-hidden p-2 sm:p-3 xl:grid xl:grid-cols-[minmax(0,1fr)_360px] xl:grid-rows-[auto_minmax(0,1fr)] xl:gap-2">
          <section ref={playerFrameRef} className="player-frame flex w-full shrink-0 flex-col overflow-hidden rounded-lg border border-slate-800 bg-[#050608] xl:col-start-1 xl:row-start-1 xl:justify-self-center">
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-corp-surface/95 px-2.5 py-2 sm:px-3">
              <div className="flex min-w-0 items-center gap-2">
                                <div className="min-w-0">
                  <div className="flex min-w-0 items-center gap-2">
                    <h1 className="truncate text-xs font-semibold text-corp-heading sm:text-sm">
                      {title}
                    </h1>
                    <span
                      className={`hidden shrink-0 rounded px-1.5 py-0.5 font-mono text-[14px] sm:inline ${
                        showExternal
                          ? 'border border-cyan-800/60 bg-cyan-950/60 text-cyan-400'
                          : 'border border-sky-800/60 bg-sky-950/60 text-corp-accent'
                      }`}
                    >
                      {group}
                    </span>
                  </div>
                  <p className="truncate font-mono text-[12px] text-slate-400 sm:text-[14px]">
                    {location}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={toggleFullscreen}
                className="flex h-7 w-7 items-center justify-center rounded border border-slate-800/60 bg-[#050608] text-corp-accent transition-colors hover:text-white"
                title="Pantalla completa"
              >
                <i className={`fa-solid ${fullscreen ? 'fa-compress' : 'fa-expand'} text-[10px]`}></i>
              </button>
            </div>

            <div className="player-stage relative aspect-video w-full overflow-hidden bg-black">
              {showExternal ? (
                <video
                  ref={externalVideoRef}
                  className="absolute inset-0 h-full w-full bg-black object-contain"
                  muted
                  playsInline
                  autoPlay
                  controls
                />
              ) : selectedCamera ? (
                <video
                  ref={videoRef}
                  className="absolute inset-0 h-full w-full bg-black object-contain"
                  muted
                  playsInline
                  autoPlay
                  controls={false}
                  onLoadedMetadata={() => setVideoReady(true)}
                  onError={() => setVideoReady(false)}
                />
              ) : null}

              {!showExternal && camerasLoading && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/85">
                  <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-corp-accent"></span>
                    {t.dashboard.loadingCamerasUpper}
                  </div>
                </div>
              )}

              {!showExternal && selectedCamera && !videoReady && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/85">
                  <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#0084d1]"></span>
                    Cargando transmisión…
                  </div>
                </div>
              )}

              {!showExternal && selectedCamera && streamDown && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/90 text-slate-400">
                  <i className="fa-solid fa-triangle-exclamation text-2xl mb-2 text-amber-500"></i>
                  <div className="font-mono text-[11px]">Transmisión no disponible</div>
                  <div className="font-mono text-[10px] text-slate-500 mt-1">En mantenimiento</div>
                </div>
              )}

              {!showExternal && !camerasLoading && !selectedCamera && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/85 px-4">
                  <div className="space-y-2 text-center">
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-sky-800/60 bg-sky-950/40">
                      <i className="fa-solid fa-video-slash text-sm text-corp-accent"></i>
                    </div>
                    <div className="text-sm font-semibold text-slate-200">{t.dashboard.noActiveCameras}</div>
                    <div className="text-[14px] text-corp-muted">
                      {camerasError ? t.dashboard.listError : t.dashboard.enableOne}
                    </div>
                    <Link
                      href="/admin"
                      className="inline-flex items-center gap-1.5 rounded border border-sky-800/60 bg-sky-950/40 px-2.5 py-1 font-mono text-[14px] text-corp-accent transition-colors hover:border-sky-600"
                    >
                      <i className="fa-solid fa-sliders text-[14px]"></i>
                      {t.dashboard.goAdmin}
                    </Link>
                  </div>
                </div>
              )}

              {!camerasLoading &&
                (showExternal
                  ? externalLoading || externalError
                  : Boolean(selectedCamera) && (isLoading || hasError)) && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/85">
                  <div className="space-y-2 px-4 text-center">
                    {(showExternal ? externalLoading && !externalError : isLoading && !hasError) && (
                      <>
                        <div className="flex items-center justify-center space-x-2">
                          <div
                            className={`h-2 w-2 rounded-full animate-bounce ${
                              showExternal ? 'bg-cyan-400' : 'bg-corp-accent'
                            }`}
                            style={{ animationDelay: '0ms' }}
                          ></div>
                          <div
                            className={`h-2 w-2 rounded-full animate-bounce ${
                              showExternal ? 'bg-cyan-400' : 'bg-corp-accent'
                            }`}
                            style={{ animationDelay: '150ms' }}
                          ></div>
                          <div
                            className={`h-2 w-2 rounded-full animate-bounce ${
                              showExternal ? 'bg-cyan-400' : 'bg-corp-accent'
                            }`}
                            style={{ animationDelay: '300ms' }}
                          ></div>
                        </div>
                        <div className="font-mono text-xs text-slate-300">
                          {showExternal ? t.dashboard.fetchingStream : t.dashboard.connectingUpper}
                        </div>
                      </>
                    )}

                    {(showExternal ? externalError : hasError) && (
                      <>
                        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-amber-700/60 bg-amber-950/40">
                          <i className="fa-solid fa-wrench text-sm text-amber-400"></i>
                        </div>
                        <div className="text-sm font-semibold text-amber-300">
                          {showExternal
                            ? t.dashboard.unavailableUpper
                            : t.dashboard.maintenanceUpper}
                        </div>
                        <div className="max-w-[220px] text-[14px] text-corp-muted">
                          {showExternal
                            ? t.dashboard.streamError
                            : t.dashboard.cameraUnavailable}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

          </section>

          {/* En pantallas menores a xl el reproductor queda fijo y solo este panel se desplaza */}
          <div className="dashboard-scroll flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain xl:contents">
          {/* Detalle de la cámara (debajo del video) y acceso rápido */}
          <div className="monitor-deck w-full gap-2 xl:col-start-1 xl:row-start-2 xl:justify-self-center xl:grid-rows-[auto_minmax(0,1fr)]">
            <div className="quick-panel flex min-h-0 flex-col overflow-hidden rounded-lg border border-corp-border bg-corp-surface/60">
              <div className="flex shrink-0 items-center justify-between border-b border-corp-border px-2.5 py-2">
                <div className="flex items-center gap-1.5">
                  <i className="fa-solid fa-layer-group text-[14px] text-corp-accent"></i>
                  <span className="text-[14px] font-semibold uppercase tracking-wide text-corp-heading">
                    {t.dashboard.quickAccess}
                  </span>
                </div>
                <span className="font-mono text-[14px] text-corp-muted">
                  {camerasLoading
                    ? '—'
                    : `${quickCameras.length} ${t.dashboard.of} ${cameras.length}`}
                </span>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-2">
                {quickCameras.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center gap-2 px-3 text-center font-mono text-[14px] text-corp-muted">
                    <span>{t.dashboard.noOtherCameras}</span>
                    <Link href="/admin" className="text-corp-accent hover:underline">
                      {t.dashboard.addCameras}
                    </Link>
                  </div>
                ) : (
                  <div className="quick-tiles grid grid-cols-2 gap-1.5 md:grid-cols-4 xl:h-full xl:grid-cols-4 xl:grid-rows-1">
                    {quickCameras.map((camera) => (
                      <CameraPreview
                        key={camera.id}
                        camera={camera}
                        active={false}
                        onClick={() => selectCamera(camera)}
                        variant="tile"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="detail-panel flex min-h-0 flex-col overflow-hidden rounded-lg border border-corp-border bg-gradient-to-b from-corp-surface/80 to-[#0B0F14]/70">
              <div className="flex flex-col gap-1.5 px-3 pb-1.5 pt-2 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:gap-x-4 sm:gap-y-1.5">
                <div className="min-w-0 sm:flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <h2 className="text-[16px] font-semibold leading-tight tracking-tight text-corp-heading">
                      {title}
                    </h2>
                    <span
                      className="rounded border border-sky-800/60 bg-sky-950/50 px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wide text-corp-accent"
                      title={zoneCount > 0 ? t.dashboard.camerasIn(zoneCount, group) : group}
                    >
                      {group}
                      {zoneCount > 1 ? (
                        <span className="text-sky-500/80"> · {zoneCount}</span>
                      ) : null}
                    </span>
                    <span className="hidden truncate font-mono text-[10.5px] text-corp-muted sm:block">
                      #{showExternal ? 'skyline-miraflores' : selectedCamera?.id ?? '—'}
                    </span>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[14px] leading-snug text-corp-secondary">
                    <i className="fa-solid fa-location-dot shrink-0 text-[14px] text-slate-500"></i>
                    <span className="truncate" title={location}>
                      {location}
                    </span>
                  </p>
                </div>

                <div className="flex w-full items-center justify-between gap-1.5 sm:w-auto sm:shrink-0 sm:flex-wrap sm:justify-start">
                  <span
                    className={`flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10.5px] font-medium uppercase tracking-wide ${stateTone.pill}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${stateTone.dot}`}></span>
                    {t.states[streamState]}
                  </span>

                  <div className="flex items-center overflow-hidden rounded border border-corp-border bg-[#0B0F14]">
                    <button
                      type="button"
                      onClick={() => stepCamera(-1)}
                      disabled={cameras.length < 2}
                      aria-label={t.dashboard.previousCamera}
                      title={t.dashboard.previousCamera}
                      className="px-1.5 py-1 text-corp-secondary transition-colors hover:bg-slate-800 hover:text-corp-heading disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <i className="fa-solid fa-chevron-left text-[14px]"></i>
                    </button>
                    <span className="min-w-[44px] border-x border-corp-border px-1.5 py-1 text-center font-mono text-[10.5px] text-corp-secondary">
                      {selectedIndex >= 0 ? `${selectedIndex + 1}/${cameras.length}` : '—'}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepCamera(1)}
                      disabled={cameras.length < 2}
                      aria-label={t.dashboard.nextCamera}
                      title={t.dashboard.nextCamera}
                      className="px-1.5 py-1 text-corp-secondary transition-colors hover:bg-slate-800 hover:text-corp-heading disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <i className="fa-solid fa-chevron-right text-[14px]"></i>
                    </button>
                  </div>
                </div>
              </div>

              <div className="border-t border-corp-border/70 px-3 py-1.5">
                <dl className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1.5 font-mono sm:gap-x-5">
                  <div className="hidden min-w-[120px] flex-col leading-tight sm:flex sm:flex-[1_1_150px]">
                    <dt className="text-[9.5px] uppercase tracking-wider text-slate-400">
                      {t.dashboard.source} · {showExternal ? t.dashboard.proxy : 'HLS'}
                    </dt>
                    <dd className="truncate text-[12.5px] text-slate-200" title={streamHost}>
                      {streamHost}
                    </dd>
                  </div>
                  <div className="flex shrink-0 flex-col leading-tight">
                    <dt className="text-[9.5px] uppercase tracking-wider text-slate-400">{t.dashboard.resolution}</dt>
                    <dd className="text-[12.5px] text-slate-200">{resolution ?? '—'}</dd>
                  </div>
                  <div className="flex shrink-0 flex-col leading-tight">
                    <dt className="text-[9.5px] uppercase tracking-wider text-slate-400">{t.dashboard.quality}</dt>
                    <dd
                      className={`text-[12.5px] ${quality === '—' ? 'text-slate-500' : 'text-sky-300'}`}
                    >
                      {quality}
                    </dd>
                  </div>
                  <div className="flex shrink-0 flex-col leading-tight">
                    <dt className="text-[9.5px] uppercase tracking-wider text-slate-400">{t.dashboard.localTime}</dt>
                    <dd className="text-[12.5px] text-slate-200">
                      {localTime} <span className="text-slate-500">GMT-5</span>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

        <aside className="flex w-full shrink-0 flex-col border-t border-corp-border bg-corp-surface xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:min-h-0 xl:rounded-lg xl:border xl:border-corp-border">
          <div className="flex shrink-0 items-center justify-between border-b border-corp-border px-3 py-2.5">
            <div className="flex items-center gap-2">
              <i className="fa-solid fa-video text-xs text-corp-accent"></i>
              <span className="text-[14px] font-semibold uppercase tracking-wide text-corp-heading">
                {t.dashboard.selectCamera}
              </span>
            </div>
            <span className="rounded border border-corp-border bg-corp-subtle px-1.5 py-0.5 font-mono text-[14px] text-corp-secondary">
              {camerasLoading ? '—' : cameras.length + 1}
            </span>
          </div>

          <div className="space-y-3 p-2 sm:p-3 xl:min-h-0 xl:flex-1 xl:overflow-y-auto">
            {camerasLoading && (
              <div className="flex items-center gap-2 rounded-lg border border-corp-border bg-corp-subtle/40 p-3 font-mono text-[14px] text-corp-muted">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-corp-accent"></span>
                {t.dashboard.loadingCameras}
              </div>
            )}

            {!camerasLoading && cameras.length === 0 && (
              <div className="space-y-1.5 rounded-lg border border-corp-border bg-corp-subtle/40 p-3 text-[14px] text-corp-muted">
                <p>{t.dashboard.noActiveNow}</p>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 font-mono text-[14px] text-corp-accent hover:underline"
                >
                  <i className="fa-solid fa-sliders text-[14px]"></i>
                  {t.dashboard.manageCameras}
                </Link>
              </div>
            )}

            <div className={SIDEBAR_LIST}>
              {cameras.map((camera) => (
                <CameraPreview
                  key={camera.id}
                  camera={camera}
                  active={selectedCamera?.id === camera.id && !showExternal}
                  onClick={() => selectCamera(camera)}
                />
              ))}
              <ExternalPreview active={showExternal} onClick={selectExternal} />
            </div>
          </div>
        </aside>
        </div>
      </main>

      <footer
        className="z-30 flex shrink-0 flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border-t border-corp-border bg-corp-surface py-2 font-mono text-[14px] text-slate-300 sm:px-4 sm:text-xs"
        style={{
          paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
          paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
        }}
      >
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
          <span className="font-medium text-slate-200">{t.dashboard.systemFooter}</span>
          <span className="hidden text-slate-600 sm:inline">•</span>
          <span className="hidden sm:inline">
            {camerasLoading ? '—' : cameras.length} {t.dashboard.roadCameras}
          </span>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <Link
            href="/aviso-legal"
            title={t.dashboard.legalTitle}
            className="flex items-center gap-1 text-slate-300 transition-colors hover:text-corp-heading"
          >
            <i className="fa-solid fa-scale-balanced text-[14px] sm:text-xs"></i>
            <span>{t.dashboard.legalNotice}</span>
          </Link>
          <span className="text-slate-600">•</span>
          <a
            href="https://github.com/d4vidcode/Checky"
            target="_blank"
            rel="noreferrer"
            title={t.dashboard.githubTitle}
            className="flex items-center gap-1 text-slate-300 transition-colors hover:text-corp-heading"
          >
            <i className="fa-brands fa-github text-[14px] sm:text-xs"></i>
            <span>Github</span>
          </a>
          <span className="text-slate-500">•</span>
          <span className="text-slate-300">
            Checky v4.89
            <span className="hidden sm:inline"> • {t.dashboard.monitoringLabel}</span>
          </span>
        </div>
      </footer>
    </div>
  );
}
