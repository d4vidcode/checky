'use client';

import Link from 'next/link';
import { useI18n } from '@/lib/i18n-client';
import { LanguageToggle } from '@/components/language-toggle';

export function SiteHeader({
  camerasCount,
  camerasLoading = false,
  utcTime,
  localTime,
}: {
  camerasCount?: number;
  camerasLoading?: boolean;
  utcTime: string;
  localTime: string;
}) {
  const { t } = useI18n();
  return (
    <header className="sticky top-0 z-30 flex min-h-[52px] shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#1E293B] bg-[#111922] px-3 py-2 sm:px-4 xl:static">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3.5">
        <div className="flex items-center gap-2 sm:gap-2.5">
          <Link href="/" className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#1E293B] bg-[#0B0F14] text-[#0084d1]">
            <i className="fa-solid fa-shield-halved text-xs"></i>
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1">
              <Link href="/" className="truncate text-base font-bold tracking-tight text-white sm:text-lg md:text-xl">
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
        {typeof camerasCount === 'number' && (
          <div className="flex items-center whitespace-nowrap rounded border border-[#1E293B] bg-[#111922] px-2 py-1 font-mono text-[11px] text-[#0084d1]">
            <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-[#0084d1] live-dot"></span>
            <span className="font-medium">
              {camerasLoading ? '—' : camerasCount}
              <span className="hidden sm:inline"> {t.dashboard.cameras}</span>
            </span>
          </div>
        )}
        <Link href="/admin" className="flex items-center gap-1.5 rounded border border-[#1E293B] bg-[#111922] px-2 py-1 font-mono text-[11px] text-slate-300 transition-colors hover:border-slate-500 hover:text-white">
          <i className="fa-solid fa-sliders text-[11px]"></i>
          <span className="hidden sm:inline">{t.admin.viewDashboard}</span>
        </Link>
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
    </header>
  );
}