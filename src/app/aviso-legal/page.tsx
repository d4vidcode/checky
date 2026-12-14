'use client';

import Link from 'next/link';
import { useI18n, usePageTitle } from '@/lib/i18n-client';
import { LanguageToggle } from '@/components/language-toggle';

export default function LegalPage() {
  const { t } = useI18n();
  usePageTitle(t.meta.legalTitle);

  return (
    <div className="min-h-dvh bg-[#080E14] font-sans text-slate-200 antialiased flex flex-col">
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
                  >
                    Checky - Urban Cameras
                  </Link>
                </div>
                <span className="block truncate font-sans text-[14px] font-medium text-slate-400 sm:text-[14px]">
                  Monitoreo de Cámaras Viales
                </span>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3.5">
            <button type="button" aria-label="Menu" className="flex h-8 w-8 items-center justify-center rounded border border-[#1E293B] bg-[#111922] text-slate-400 transition-colors hover:border-slate-500 hover:text-white md:hidden">
              <i className="fa-solid fa-bars text-xs"></i>
            </button>
            <div className="hidden items-center gap-2 sm:gap-3.5 md:flex">
              <div className="flex items-center whitespace-nowrap rounded border border-[#1E293B] bg-[#111922] px-2 py-1 font-mono text-[11px] text-[#0084d1]">
                <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-[#0084d1]"></span>
                <span className="font-medium">— <span className="hidden sm:inline"> Cámaras</span></span>
              </div>
              <Link
                href="/admin"
                className="flex items-center gap-1.5 rounded border border-[#1E293B] bg-[#111922] px-2 py-1 font-mono text-[11px] text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
                title="Administrar cámaras"
              >
                <i className="fa-solid fa-sliders text-[11px]"></i>
                <span className="hidden sm:inline">Admin</span>
              </Link>
              <LanguageToggle />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 p-4 sm:p-6">
        <div className="mb-5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-wide text-slate-400">
          <span className="flex h-7 w-7 items-center justify-center rounded border border-[#1E293B] bg-[#0B0F14] text-[#0084d1]">
            <i className="fa-solid fa-scale-balanced text-[11px]"></i>
          </span>
          Checky // Información legal
        </div>

        <div className="rounded-lg border border-[#1E293B] bg-[#111922] p-5 sm:p-7">
          <h1 className="text-xl font-semibold text-white sm:text-2xl">Aviso legal</h1>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-wide text-[#0084d1]">
            Descargo de responsabilidad
          </p>

          <div className="mt-5 space-y-4 text-[13px] leading-relaxed text-slate-400">
            <p>
              Las transmisiones de las cámaras que aparecen en Checky son contenidos públicos
              disponibles en internet. Checky no opera, no aloja ni graba esas transmisiones:
              únicamente las recopila y las presenta de una forma más cómoda y ordenada.
            </p>
            <p>
              Los derechos sobre las imágenes y las transmisiones pertenecen a sus respectivos
              titulares. Este sitio no se atribuye la propiedad de dichos contenidos ni los utiliza
              para vigilancia, seguimiento o identificación de personas.
            </p>
            <p>
              La disponibilidad, la calidad y la continuidad de las cámaras dependen de sus fuentes
              originales. La información se muestra tal cual, sin garantías de ningún tipo.
            </p>
            <p>
              El uso de este sitio y de la información mostrada es responsabilidad exclusiva del
              usuario.
            </p>
            <p>
              Si eres titular de una cámara o de una transmisión y quieres que se retire de este
              sitio, puedes solicitarlo en el{' '}
              <a
                href="https://github.com/d4vidcode/checky/issues"
                target="_blank"
                rel="noreferrer"
                className="text-[#0084d1] hover:underline"
              >
                repositorio del proyecto
              </a>{' '}
              y se atenderá lo antes posible.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#1E293B] pt-4 font-mono text-[11px]">
            <Link href="/" className="text-slate-400 transition-colors hover:text-white">← Volver al monitoreo</Link>
            <span className="text-slate-500">Checky v4.89</span>
          </div>
        </div>
      </main>

      <footer className="z-30 flex shrink-0 flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border-t border-[#1E293B] bg-[#111922] py-2 font-mono text-[11px] text-slate-300 sm:px-4 sm:text-xs" style={{ paddingLeft: 'max(0.75rem, env(safe-area-inset-left))', paddingRight: 'max(0.75rem, env(safe-area-inset-right))' }}>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
          <span className="font-medium text-slate-200">Sistema Checky // Administración</span>
          <span className="hidden text-slate-600 sm:inline">•</span>
          <span className="hidden sm:inline">Cámaras viales</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <Link href="/aviso-legal" className="flex items-center gap-1 text-slate-300 transition-colors hover:text-white"><i className="fa-solid fa-scale-balanced text-[11px] sm:text-xs"></i><span>{t.dashboard.legalNotice}</span></Link><span className="text-slate-600">•</span><a href="https://github.com/d4vidcode/checky" target="_blank" rel="noreferrer" className="flex items-center gap-1 text-slate-300 transition-colors hover:text-white"><i className="fa-brands fa-github text-[11px] sm:text-xs"></i><span>Github</span></a><span className="text-slate-500">•</span><span className="text-slate-300">Checky v4.89<span className="hidden sm:inline"> • {t.dashboard.monitoringLabel}</span></span></div>
      </footer>
    </div>
  );
}