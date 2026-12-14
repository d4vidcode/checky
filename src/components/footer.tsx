'use client';

import Link from 'next/link';
import { useI18n } from '@/lib/i18n-client';

export function SiteFooter({ roadCameras = 0 }: { roadCameras?: number }) {
  const { t } = useI18n();
  return (
    <footer className="z-30 flex shrink-0 flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border-t border-[#1E293B] bg-[#111922] py-2 font-mono text-[11px] text-slate-300 sm:px-4 sm:text-xs" style={{ paddingLeft: 'max(0.75rem, env(safe-area-inset-left))', paddingRight: 'max(0.75rem, env(safe-area-inset-right))' }}>
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
        <span className="font-medium text-slate-200">{t.admin.footer}</span>
        <span className="hidden text-slate-600 sm:inline">•</span>
        <span className="hidden sm:inline">{roadCameras} {t.dashboard.roadCameras}</span>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <Link href="/aviso-legal" className="flex items-center gap-1 text-slate-300 transition-colors hover:text-white"><i className="fa-solid fa-scale-balanced text-[11px] sm:text-xs"></i><span>{t.dashboard.legalNotice}</span></Link>
        <span className="text-slate-600">•</span>
        <a href="https://github.com/d4vidcode/checky" target="_blank" rel="noreferrer" className="flex items-center gap-1 text-slate-300 transition-colors hover:text-white"><i className="fa-brands fa-github text-[11px] sm:text-xs"></i><span>Github</span></a>
        <span className="text-slate-500">•</span>
        <span className="text-slate-300">Checky v4.89<span className="hidden sm:inline"> • {t.dashboard.monitoringLabel}</span></span>
      </div>
    </footer>
  );
}