'use client';

import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';

const cameras = [
  {
    id: 'gallinazos',
    group: 'Panamericana Norte',
    name: 'Paradero Gallinazos',
    location: 'Km 26+800, Panamericana Norte, Puente Piedra',
    url: 'https://live.smartechlatam.online/claro/gallinazos/index.m3u8',
  },
  {
    id: 'escuela_pnp',
    group: 'Panamericana Norte',
    name: 'Paradero Escuela PNP',
    location: 'Km 26+300, Panamericana Norte, Puente Piedra',
    url: 'https://live.smartechlatam.online/claro/escuela_pnp/index.m3u8',
  },
  {
    id: 'prolongaciontacna',
    group: 'Rímac',
    name: 'Av. Prol. Tacna',
    location: 'Cuadra 01 - Rímac',
    url: 'https://live.smartechlatam.online/claro/prolongaciontacna/index.m3u8',
  },
  {
    id: 'lamarina',
    group: 'Pueblo Libre',
    name: 'Av. La Marina',
    location: 'Cuadra 7 - Pueblo Libre',
    url: 'https://live.smartechlatam.online/claro/lamarina/index.m3u8',
  },
  {
    id: 'avfaustinocarrion',
    group: 'Jesús María',
    name: 'Av. José Faustino Sanchez Carrión',
    location: 'Con Av. Punta del Este - Jesús María',
    url: 'https://live.smartechlatam.online/claro/avfaustinocarrion/index.m3u8',
  },
  {
    id: 'paseodelarepublica',
    group: 'Lince',
    name: 'Av. Paseo de la República',
    location: 'No. 1786 cruce con avenida Canadá - Lince',
    url: 'https://live.smartechlatam.online/claro/paseodelarepublica/index.m3u8',
  },
  {
    id: 'brasilconjavierprado',
    group: 'Magdalena',
    name: 'Av. Brasil',
    location: 'Cuadra 32 con Javier Prado - Magdalena',
    url: 'https://live.smartechlatam.online/claro/brasilconjavierprado/index.m3u8',
  },
  {
    id: 'ejercitoconsalaverry',
    group: 'Magdalena',
    name: 'Av. Del Ejército',
    location: 'Con Av. Salaverry - Magdalena',
    url: 'https://live.smartechlatam.online/claro/ejercitoconsalaverry/index.m3u8',
  },
  {
    id: 'ejercito',
    group: 'Miraflores',
    name: 'Av. Del Ejército',
    location: 'Cuadra 12 - Miraflores',
    url: 'https://live.smartechlatam.online/claro/ejercito/index.m3u8',
  },
  {
    id: 'angamos',
    group: 'Surquillo',
    name: 'Av. Angamos Oeste',
    location: 'Cuadra 20 cruce con Pasaje Capitán Romano - Surquillo',
    url: 'https://live.smartechlatam.online/claro/angamos/index.m3u8',
  },
  {
    id: 'republicapanama',
    group: 'Surquillo',
    name: 'Av. República de Panamá',
    location: 'Cuadra 39 cruce con pasaje Vicuña - Surquillo',
    url: 'https://live.smartechlatam.online/claro/republicapanama/index.m3u8',
  },
  {
    id: 'javierprado',
    group: 'Santiago de Surco',
    name: 'Av. Javier Prado Este',
    location: 'Cuadra 45 (Grifo Primax) - Surco',
    url: 'https://live.smartechlatam.online/claro/javierprado/index.m3u8',
  },
  {
    id: 'derby',
    group: 'Santiago de Surco',
    name: 'Av. El Derby',
    location: 'Altura de la puerta No. 3 del Jockey Club del Perú - Surco',
    url: 'https://live.smartechlatam.online/claro/derby/index.m3u8',
  },
  {
    id: 'panamericana_surco',
    group: 'Santiago de Surco',
    name: 'Panamericana Sur',
    location: 'Puente Atocongo, Torre Unipolar - Surco',
    url: 'https://live.smartechlatam.online/claro/panamericana/index.m3u8',
  },
  {
    id: 'panamericana_peaje1',
    group: 'Villa El Salvador',
    name: 'Peaje Villa',
    location: 'Km. 19.5 Panamericana Sur, Villa El Salvador',
    url: 'https://live.smartechlatam.online/claro/panamericana_peaje1/index.m3u8',
  },
  {
    id: 'domo_punta_negra',
    group: 'Panamericana Sur',
    name: 'Peaje Punta Negra',
    location: 'Km 48, Panamericana Sur, Punta Negra',
    url: 'https://live.smartechlatam.online/claro/domo_punta_negra/index.m3u8',
  },
  {
    id: 'domo_quebrada_seca',
    group: 'Panamericana Sur',
    name: 'Domo Quebrada Seca',
    location: 'Km 40, Panamericana Sur, Punta Hermosa',
    url: 'https://live.smartechlatam.online/claro/domo_quebrada_seca/index.m3u8',
  },
  {
    id: 'plaza_villa',
    group: 'Panamericana Sur',
    name: 'Peaje Plaza Villa',
    location: 'Km 30, Panamericana Sur, Villa El Salvador',
    url: 'https://live.smartechlatam.online/claro/plaza_villa/index.m3u8',
  },
  {
    id: 'epass_villa',
    group: 'Panamericana Sur',
    name: 'Peaje Epass Villa',
    location: 'Km 30, Panamericana Sur, Villa El Salvador',
    url: 'https://live.smartechlatam.online/claro/epass_villa/index.m3u8',
  },
];

function CameraPreview({ camera, onClick }: { camera: typeof cameras[0]; onClick: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const src = camera.url;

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
      
      hls.on(Hls.Events.ERROR, () => {
        setLoaded(false);
      });
      
      hls.loadSource(src);
      hls.attachMedia(video);
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
      video.addEventListener('loadedmetadata', () => {
        setLoaded(true);
        video.play().catch(() => {});
      }, { once: true });
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [camera.url]);

  return (
    <button
      onClick={onClick}
      className="group bg-corp-surface border border-corp-border rounded overflow-hidden text-left hover:border-slate-600 hover:bg-corp-subtle transition-all"
    >
      <div className="p-2 flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-1.5 mb-0.5">
            <span className="w-1 h-1 rounded-full bg-corp-success live-dot"></span>
            <span className="text-[11px] font-semibold text-slate-200 truncate group-hover:text-corp-heading">{camera.name}</span>
          </div>
          <div className="text-[9px] text-corp-muted font-mono truncate">{camera.location}</div>
        </div>
        <span className="flex-shrink-0 px-1.5 py-0.5 rounded text-[8px] font-mono bg-slate-800 text-corp-secondary border border-slate-700">{camera.group}</span>
      </div>
      <div className="px-2 pb-2">
        <div className="relative w-full h-20 bg-black rounded border border-slate-800 overflow-hidden">
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            muted
            playsInline
            autoPlay
          />
          {!loaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60">
              <div className="w-1.5 h-1.5 bg-corp-accent rounded-full animate-pulse"></div>
            </div>
          )}
        </div>
      </div>
    </button>
  );
}

export default function Home() {
  const [leftMenuOpen, setLeftMenuOpen] = useState(false);
  const [selectedCamera, setSelectedCamera] = useState(cameras[3]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [showExternal, setShowExternal] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const externalVideoRef = useRef<HTMLVideoElement>(null);
  const externalHlsRef = useRef<Hls | null>(null);
  const [externalLoading, setExternalLoading] = useState(true);
  const [externalError, setExternalError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setIsLoading(true);
    setHasError(false);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const src = selectedCamera.url;

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
      });
      hlsRef.current = hls;
      
      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          setHasError(true);
          setIsLoading(false);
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
  }, [selectedCamera]);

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
      
      hls.loadSource("/api/skyline/m3u8");
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setExternalLoading(false);
        video.play().catch(() => {});
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = "/api/skyline/m3u8";
      video.addEventListener("loadedmetadata", () => {
        setExternalLoading(false);
        video.play().catch(() => {});
      }, { once: true });
      video.addEventListener("error", () => {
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

  useEffect(() => {
    const script = document.createElement('script');
    script.innerHTML = `
      (function() {
        function updateClocks() {
          const now = new Date();
          const utcH = String(now.getUTCHours()).padStart(2, '0');
          const utcM = String(now.getUTCMinutes()).padStart(2, '0');
          const utcS = String(now.getUTCSeconds()).padStart(2, '0');
          const zulu = document.getElementById('zulu-clock');
          if (zulu) zulu.textContent = utcH + ':' + utcM + ':' + utcS + 'Z';

          const local = new Date(now.getTime() - 5 * 3600 * 1000);
          const lH = String(local.getUTCHours()).padStart(2, '0');
          const lM = String(local.getUTCMinutes()).padStart(2, '0');
          const lS = String(local.getUTCSeconds()).padStart(2, '0');
          const localEl = document.getElementById('local-clock');
          if (localEl) localEl.textContent = lH + ':' + lM + ':' + lS;
        }
        setInterval(updateClocks, 1000);
        updateClocks();
      })();
    `;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const groupedCameras = cameras.reduce((acc, camera) => {
    if (!acc[camera.group]) {
      acc[camera.group] = [];
    }
    acc[camera.group].push(camera);
    return acc;
  }, {} as Record<string, typeof cameras>);

  const allOtherCameras = cameras.filter(c => c.id !== selectedCamera.id);

  return (
    <div className="h-full bg-[#0B0F14] text-corp-text font-sans flex flex-col select-none antialiased main-shell">
      <header className="bg-corp-surface border-b border-corp-border px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 z-30 shrink-0 min-h-[52px]">
        <div className="flex items-center space-x-2 sm:space-x-3.5 min-w-0">
          <button
            onClick={() => setLeftMenuOpen(true)}
            className="lg:hidden w-8 h-8 rounded bg-corp-subtle border border-corp-border flex items-center justify-center text-corp-secondary hover:text-corp-heading"
            aria-label="Abrir menú de cámaras"
          >
            <i className="fa-solid fa-bars text-sm"></i>
          </button>
          <div className="flex items-center space-x-2 sm:space-x-2.5">
            <div className="w-7 h-7 rounded bg-slate-800/80 border border-slate-700/80 flex items-center justify-center text-corp-accent shrink-0">
              <i className="fa-solid fa-shield-halved text-xs"></i>
            </div>
            <div className="min-w-0">
              <div className="flex items-center flex-wrap gap-1">
                <span className="font-semibold text-[10px] sm:text-xs text-corp-heading tracking-wide uppercase truncate">ARGUS URBAN INTELLIGENCE</span>
                <span className="text-[9px] sm:text-[10px] px-1 py-0.5 rounded bg-slate-800 text-slate-300 font-mono font-medium border border-slate-700/60 whitespace-nowrap">C5-LIMA</span>
              </div>
              <span className="text-[9px] sm:text-[10px] block text-corp-muted font-sans font-medium truncate">Monitoreo de Cámaras Viales • Modo Consulta</span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-3.5 shrink-0">
          <div className="flex items-center px-2 py-1 rounded bg-corp-subtle border border-corp-border text-corp-accent text-[10px] font-mono whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-corp-success mr-1.5 live-dot"></span>
            <span className="font-medium hidden xs:inline">{cameras.length} CÁMARAS</span>
            <span className="font-medium xs:hidden">{cameras.length}</span>
          </div>
          <div className="text-right font-mono hidden md:block text-[10px] leading-tight px-1">
            <div className="text-slate-200 font-medium flex items-center justify-end space-x-1">
              <span className="text-[9px] px-1 rounded bg-slate-800 text-corp-secondary">UTC</span>
              <span id="zulu-clock">00:00:00Z</span>
            </div>
            <div className="text-[9px] text-corp-muted">LOCAL: <span id="local-clock">00:00:00</span> GMT-5</div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row lg:overflow-hidden relative">
        <aside className="hidden lg:flex w-full lg:w-72 xl:w-80 border-b lg:border-b-0 lg:border-r border-corp-border bg-corp-surface flex-col shrink-0">
          <div className="p-2 sm:p-3 border-b border-corp-border">
            <div className="flex items-center space-x-2 mb-1.5">
              <i className="fa-solid fa-video text-corp-accent text-xs"></i>
              <span className="text-[11px] font-semibold text-corp-heading uppercase tracking-wide">Listado de Cámaras</span>
            </div>
            <span className="text-[9px] text-corp-muted font-mono">{cameras.length} cámaras disponibles</span>
          </div>

          <div className="flex-1 overflow-y-auto p-2 sm:p-3 space-y-3 hide-scrollbar">
            {Object.entries(groupedCameras).map(([group, cams]) => (
              <div key={group}>
                <div className="flex items-center justify-between text-[10px] font-medium text-corp-muted mb-1.5 tracking-wide uppercase">
                  <span>{group}</span>
                  <span className="text-corp-secondary font-mono text-[9px]">{cams.length}</span>
                </div>
                <div className="space-y-1">
                  {cams.map((camera) => (
                    <button
                      key={camera.id}
                      onClick={() => {
                        setSelectedCamera(camera);
                        setShowExternal(false);
                        setLeftMenuOpen(false);
                      }}
                      className={`w-full text-left p-2 rounded flex items-center justify-between ${
                        selectedCamera.id === camera.id && !showExternal
                          ? 'bg-slate-800/80 border border-slate-700'
                          : 'bg-corp-subtle/60 hover:bg-corp-subtle border border-transparent'
                      }`}
                    >
                      <div className="truncate">
                        <div className={`text-[11px] sm:text-xs font-semibold flex items-center space-x-1.5 ${
                          selectedCamera.id === camera.id && !showExternal ? 'text-corp-heading' : 'text-slate-300'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            selectedCamera.id === camera.id && !showExternal ? 'bg-corp-accent live-dot' : 'bg-corp-success/70'
                          }`}></span>
                          <span className="truncate">{camera.name}</span>
                        </div>
                        <div className="text-[9px] text-corp-muted font-mono pl-3 truncate">{camera.location}</div>
                      </div>
                      {selectedCamera.id === camera.id && !showExternal && (
                        <span className="text-[9px] font-mono text-corp-accent bg-sky-950/40 border border-sky-800/50 px-1 rounded whitespace-nowrap">EN VIVO</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <div>
              <div className="flex items-center justify-between text-[10px] font-medium text-corp-muted mb-1.5 tracking-wide uppercase">
                <span>Webcams Externas</span>
              </div>
              <button
                onClick={() => {
                  setShowExternal(true);
                  setLeftMenuOpen(false);
                }}
                className={`w-full text-left p-2 rounded flex items-center justify-between ${
                  showExternal
                    ? 'bg-slate-800/80 border border-slate-700'
                    : 'bg-corp-subtle/60 hover:bg-corp-subtle border border-transparent'
                }`}
              >
                <div className="truncate">
                  <div className={`text-[11px] sm:text-xs font-semibold flex items-center space-x-1.5 ${
                    showExternal ? 'text-corp-heading' : 'text-slate-300'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      showExternal ? 'bg-cyan-400 live-dot' : 'bg-cyan-400/70'
                    }`}></span>
                    <span className="truncate">Lima - Miraflores</span>
                  </div>
                  <div className="text-[9px] text-corp-muted font-mono pl-3 truncate">SkylineWebcams</div>
                </div>
                {showExternal && (
                  <span className="text-[9px] font-mono text-cyan-400 bg-cyan-950/40 border border-cyan-800/50 px-1 rounded whitespace-nowrap">EN VIVO</span>
                )}
              </button>
            </div>
          </div>
        </aside>

        {leftMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-40">
            <div className="absolute inset-0 bg-black/70" onClick={() => setLeftMenuOpen(false)}></div>
            <aside className="absolute left-0 top-0 h-full w-[90%] max-w-sm bg-corp-surface border-r border-corp-border flex flex-col">
              <div className="p-2 flex items-center justify-between border-b border-corp-border">
                <div className="flex items-center space-x-2">
                  <i className="fa-solid fa-video text-corp-accent"></i>
                  <span className="text-xs font-semibold text-corp-heading uppercase">Cámaras</span>
                </div>
                <button onClick={() => setLeftMenuOpen(false)} className="w-7 h-7 rounded bg-corp-subtle border border-corp-border flex items-center justify-center text-corp-secondary">
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-3 hide-scrollbar">
                {Object.entries(groupedCameras).map(([group, cams]) => (
                  <div key={group}>
                    <div className="flex items-center justify-between text-[10px] font-medium text-corp-muted mb-1.5 tracking-wide uppercase">
                      <span>{group}</span>
                      <span className="text-corp-secondary font-mono text-[9px]">{cams.length}</span>
                    </div>
                    <div className="space-y-1">
                      {cams.map((camera) => (
                        <button
                          key={camera.id}
                          onClick={() => {
                            setSelectedCamera(camera);
                            setShowExternal(false);
                            setLeftMenuOpen(false);
                          }}
                          className={`w-full text-left p-2 rounded flex items-center justify-between ${
                            selectedCamera.id === camera.id && !showExternal
                              ? 'bg-slate-800/80 border border-slate-700'
                              : 'bg-corp-subtle/50 border border-transparent'
                          }`}
                        >
                          <div className="truncate">
                            <div className={`text-[11px] font-semibold flex items-center space-x-1.5 ${
                              selectedCamera.id === camera.id && !showExternal ? 'text-corp-heading' : 'text-slate-300'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                selectedCamera.id === camera.id && !showExternal ? 'bg-corp-accent live-dot' : 'bg-corp-success/70'
                              }`}></span>
                              <span className="truncate">{camera.name}</span>
                            </div>
                            <div className="text-[9px] text-corp-muted font-mono pl-3 truncate">{camera.location}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                <div>
                  <div className="flex items-center justify-between text-[10px] font-medium text-corp-muted mb-1.5 tracking-wide uppercase">
                    <span>Webcams Externas</span>
                  </div>
                  <button
                    onClick={() => {
                      setShowExternal(true);
                      setLeftMenuOpen(false);
                    }}
                    className={`w-full text-left p-2 rounded flex items-center justify-between ${
                      showExternal
                        ? 'bg-slate-800/80 border border-slate-700'
                        : 'bg-corp-subtle/50 border border-transparent'
                    }`}
                  >
                    <div className="truncate">
                      <div className={`text-[11px] font-semibold flex items-center space-x-1.5 ${
                        showExternal ? 'text-corp-heading' : 'text-slate-300'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          showExternal ? 'bg-cyan-400 live-dot' : 'bg-cyan-400/70'
                        }`}></span>
                        <span className="truncate">Lima - Miraflores</span>
                      </div>
                      <div className="text-[9px] text-corp-muted font-mono pl-3 truncate">SkylineWebcams</div>
                    </div>
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}

        <main className="flex-1 flex flex-col bg-corp-bg overflow-y-auto p-2 sm:p-3 space-y-3 min-h-0">
          <div className="lg:hidden flex items-center gap-2 overflow-x-auto hide-scrollbar -mx-2 px-2">
            <button onClick={() => setLeftMenuOpen(true)} className="flex-shrink-0 px-2.5 py-1.5 rounded bg-corp-surface border border-corp-border text-[10px] font-medium text-slate-200 flex items-center space-x-1.5">
              <i className="fa-solid fa-video text-corp-accent text-[9px]"></i>
              <span>Cámaras ({cameras.length})</span>
            </button>
          </div>

          <div>
            <div className="mb-2">
              <div className="inline-flex items-center px-3 py-1.5 rounded bg-black/95 border border-slate-900 shadow-lg backdrop-blur-sm">
                <span className="text-sm sm:text-base font-semibold text-slate-100 tracking-wide">
                  {showExternal ? 'Lima - Miraflores' : selectedCamera.name}
                </span>
                <span className={`ml-2 px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-mono ${
                  showExternal 
                    ? 'bg-cyan-950/60 text-cyan-400 border border-cyan-800/60'
                    : 'bg-sky-950/60 text-corp-accent border border-sky-800/60'
                }`}>
                  {showExternal ? 'SkylineWebcams' : selectedCamera.group}
                </span>
              </div>
              <div className="text-[9px] sm:text-[10px] text-corp-muted mt-1 ml-1">
                {showExternal ? 'Miraflores, Lima, Perú' : selectedCamera.location}
              </div>
            </div>

            <div className="relative bg-[#050608] rounded border border-slate-800 overflow-hidden flex flex-col min-h-[220px] sm:min-h-[340px] lg:min-h-[420px]">
              <div className="absolute top-0 inset-x-0 p-1.5 sm:p-2.5 flex flex-wrap justify-between items-start gap-1 z-20 pointer-events-none">
                <div className="bg-slate-950/90 backdrop-blur-md border border-slate-700/70 px-2 sm:px-3 py-1 rounded flex flex-wrap items-center gap-2 font-mono text-[9px] sm:text-[10px]">
                  <div className="flex items-center space-x-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full live-dot ${showExternal ? 'bg-cyan-400' : 'bg-corp-success'}`}></span>
                    <span className="text-slate-200">EN VIVO</span>
                  </div>
                  <span className="text-slate-600">|</span>
                  <span className={`${showExternal ? 'text-cyan-400' : 'text-corp-accent'} hidden sm:inline`}>
                    {showExternal ? 'HLS PROXY' : 'HLS STREAM'}
                  </span>
                </div>
              </div>

              {showExternal ? (
                <>
                  <video
                    ref={externalVideoRef}
                    className="relative flex-1 w-full h-full object-contain bg-black"
                    muted
                    playsInline
                    autoPlay
                    controls
                  />
                  {(externalLoading || externalError) && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/85 z-10">
                      <div className="text-center space-y-2 px-4">
                        {externalLoading && !externalError && (
                          <>
                            <div className="flex items-center justify-center space-x-2">
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                            </div>
                            <div className="text-xs text-slate-300 font-mono">OBTENIENDO STREAM...</div>
                          </>
                        )}
                        {externalError && (
                          <>
                            <div className="w-10 h-10 mx-auto rounded-full bg-amber-950/40 border border-amber-700/60 flex items-center justify-center">
                              <i className="fa-solid fa-wrench text-amber-400 text-sm"></i>
                            </div>
                            <div className="text-sm font-semibold text-amber-300">NO DISPONIBLE</div>
                            <div className="text-[10px] text-corp-muted max-w-[200px]">No se pudo cargar el stream</div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    className="relative flex-1 w-full h-full object-contain bg-black"
                    muted
                    playsInline
                    autoPlay
                    controls={false}
                  />

                  {(isLoading || hasError) && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/85 z-10">
                      <div className="text-center space-y-2 px-4">
                        {isLoading && !hasError && (
                          <>
                            <div className="flex items-center justify-center space-x-2">
                              <div className="w-2 h-2 bg-corp-accent rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                              <div className="w-2 h-2 bg-corp-accent rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                              <div className="w-2 h-2 bg-corp-accent rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                            </div>
                            <div className="text-xs text-slate-300 font-mono">CONECTANDO...</div>
                          </>
                        )}
                        {hasError && (
                          <>
                            <div className="w-10 h-10 mx-auto rounded-full bg-amber-950/40 border border-amber-700/60 flex items-center justify-center">
                              <i className="fa-solid fa-wrench text-amber-400 text-sm"></i>
                            </div>
                            <div className="text-sm font-semibold text-amber-300">EN MANTENIMIENTO</div>
                            <div className="text-[10px] text-corp-muted max-w-[200px]">Esta cámara no está disponible en este momento</div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="bg-gradient-to-t from-slate-950 to-slate-950/95 border-t border-slate-800 p-1.5 sm:p-2 flex flex-wrap items-center justify-between gap-1 z-20 font-mono text-[8px] sm:text-[9px]">
                <div className="flex flex-wrap items-center gap-2 text-corp-muted">
                  <span className="flex items-center space-x-1">
                    <span className={`w-1 h-1 rounded-full live-dot ${showExternal ? 'bg-cyan-400' : hasError ? 'bg-amber-400' : 'bg-corp-success'}`}></span>
                    <span className={showExternal ? 'text-cyan-400' : hasError ? 'text-amber-400' : 'text-slate-300'}>
                      {showExternal ? 'CONECTADO' : hasError ? 'SIN SEÑAL' : 'CONECTADO'}
                    </span>
                  </span>
                  <span className="text-slate-700">•</span>
                  <span>{showExternal ? 'PROXY HLS' : 'HLS'}</span>
                </div>
                <div className="text-corp-muted truncate max-w-[150px] sm:max-w-[250px]">
                  {showExternal ? 'Miraflores, Lima, Perú' : selectedCamera.location}
                </div>
              </div>
            </div>
          </div>

          {!showExternal && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] sm:text-xs font-semibold text-corp-heading tracking-wide uppercase flex items-center space-x-1.5">
                  <i className="fa-solid fa-grid-2 text-corp-accent text-[9px] sm:text-[11px]"></i>
                  <span>Otras Cámaras</span>
                </span>
                <span className="text-[9px] sm:text-[10px] font-mono text-corp-muted">{allOtherCameras.length} CÁMARAS</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-2">
                {allOtherCameras.map((camera) => (
                  <CameraPreview
                    key={camera.id}
                    camera={camera}
                    onClick={() => {
                      setSelectedCamera(camera);
                      setShowExternal(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] sm:text-xs font-semibold text-corp-heading tracking-wide uppercase flex items-center space-x-1.5">
                <i className="fa-solid fa-globe text-corp-accent text-[9px] sm:text-[11px]"></i>
                <span>Webcams Externas</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-2">
              <button
                onClick={() => {
                  setShowExternal(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`group bg-corp-surface border rounded overflow-hidden text-left transition-all ${
                  showExternal 
                    ? 'border-cyan-700 bg-corp-subtle'
                    : 'border-corp-border hover:border-slate-600 hover:bg-corp-subtle'
                }`}
              >
                <div className="p-2 flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-1.5 mb-0.5">
                      <span className="w-1 h-1 rounded-full bg-cyan-400 live-dot"></span>
                      <span className="text-[11px] font-semibold text-slate-200 truncate group-hover:text-corp-heading">Lima - Miraflores</span>
                    </div>
                    <div className="text-[9px] text-corp-muted font-mono truncate">SkylineWebcams</div>
                  </div>
                  <span className="flex-shrink-0 px-1.5 py-0.5 rounded text-[8px] font-mono bg-slate-800 text-corp-secondary border border-slate-700">PROXY</span>
                </div>
                <div className="px-2 pb-2">
                  <div className="relative w-full h-20 bg-black rounded border border-slate-800 overflow-hidden">
                    <img
                      src="https://embed.skylinewebcams.com/img/3115.jpg"
                      alt="【LIVE】 Lima - Miraflores | SkylineWebcams"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                    <div className="absolute bottom-1 right-1">
                      <i className="fa-solid fa-play text-[8px] text-slate-300"></i>
                    </div>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </main>
      </div>

      <footer className="border-t border-corp-border bg-corp-surface px-2 sm:px-4 py-1.5 flex flex-wrap items-center justify-between gap-1 text-[8px] sm:text-[11px] font-mono text-corp-muted z-30 shrink-0">
        <div className="flex items-center space-x-1.5 sm:space-x-3 flex-wrap">
          <span className="text-slate-400 font-medium">SISTEMA ARGUS // USO EXCLUSIVO</span>
          <span className="text-slate-600 hidden xs:inline">•</span>
          <span className="hidden sm:inline">{cameras.length} CÁMARAS VIALES</span>
        </div>
        <div className="flex items-center space-x-2 sm:space-x-4">
          <span className="text-slate-400">ARGUS v4.89 • MONITOREO</span>
        </div>
      </footer>
    </div>
  );
}
