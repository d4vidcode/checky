'use client';

import { useI18n } from '@/lib/i18n-client';
import type { Lang } from '@/lib/i18n';

const LANGS: { code: Lang; label: string }[] = [
  { code: 'es', label: 'ES' },
  { code: 'en', label: 'EN' },
];

export function LanguageToggle({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.language.label}
      className={`inline-flex shrink-0 items-center rounded-full border border-corp-border bg-corp-subtle p-0.5 font-mono text-[10px] font-bold ${className}`}
    >
      {LANGS.map((item) => {
        const active = lang === item.code;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setLang(item.code)}
            aria-pressed={active}
            title={item.code === 'es' ? t.language.es : t.language.en}
            className={`rounded-full px-2.5 py-1 uppercase leading-none transition-all duration-150 ${
              active
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-corp-muted hover:text-corp-heading'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}