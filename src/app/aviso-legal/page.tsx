'use client';

import Link from 'next/link';
import { useI18n, usePageTitle } from '@/lib/i18n-client';
import { SiteHeader } from '@/components/header';
import { SiteFooter } from '@/components/footer';

import { useState, useEffect } from 'react';

export default function LegalPage() {
  const { t } = useI18n();
  usePageTitle(t.meta.legalTitle);
  const [now, setNow] = useState<Date | null>(null);
  const [camerasCount, setCamerasCount] = useState<number | undefined>(undefined);
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    setNow(new Date());
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    fetch('/api/cameras', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setCamerasCount(Array.isArray(d.cameras) ? d.cameras.length : 0))
      .catch(() => setCamerasCount(0));
  }, []);
  const utcTime = now ? now.toUTCString().split(' ')[4] : '--:--:--';
  const localTime = now ? now.toLocaleTimeString('es-PE', { hour12: false, timeZone: 'America/Lima' }) : '--:--:--';

  return (
    <div className="min-h-dvh bg-[#080E14] font-sans text-slate-200 antialiased flex flex-col">
      <SiteHeader utcTime={utcTime} localTime={localTime} camerasCount={camerasCount} />

      <main className="mx-auto w-full max-w-2xl flex-1 p-4 sm:p-6">
        <div className="mb-5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-wide text-slate-400">
          <span className="flex h-7 w-7 items-center justify-center rounded border border-[#1E293B] bg-[#0B0F14] text-[#0084d1]">
            <i className="fa-solid fa-scale-balanced text-[11px]"></i>
          </span>
          Checky // Información legal
        </div>

        <div className="rounded-lg border border-[#1E293B] bg-[#111922] p-5 sm:p-7">
          <h1 className="text-xl font-semibold text-white sm:text-2xl">{t.legal.title}</h1>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-wide text-[#0084d1]">
            {t.legal.subtitle}
          </p>

          <div className="mt-5 space-y-4 text-[13px] leading-relaxed text-slate-400">
          <p>{t.legal.p1}</p>
          <p>{t.legal.p2}</p>
          <p>{t.legal.p3}</p>
          <p>{t.legal.p4}</p>
          <p>
            {t.legal.p5Intro}
            <a href="https://github.com/d4vidcode/checky/issues" target="_blank" rel="noreferrer" className="text-[#0084d1] hover:underline">{t.legal.p5Link}</a>
            {t.legal.p5Outro}
          </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#1E293B] pt-4 font-mono text-[11px]">
            <Link href="/" className="text-slate-400 transition-colors hover:text-white">{t.legal.back}</Link>
            <span className="text-slate-500">Checky v4.89</span>
          </div>
        </div>
      </main>

      <SiteFooter roadCameras={camerasCount ?? 0} />
    </div>
  );
}