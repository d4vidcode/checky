'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  LANG_COOKIE,
  LANG_STORAGE_KEY,
  detectLang,
  getDictionary,
  normalizeLang,
  type Dictionary,
  type Lang,
} from './i18n';

type I18nValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dictionary;
};

const I18nContext = createContext<I18nValue | null>(null);

function persistLang(lang: Lang) {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // localStorage puede estar bloqueado
  }

  try {
    document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
  } catch {
    // cookies deshabilitadas
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  // El HTML se prerenderiza en español; al montar se aplica el idioma guardado.
  const [lang, setLangState] = useState<Lang>('es');

  useEffect(() => {
    const detected = detectLang();
    setLangState((current) => (current === detected ? current : detected));
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    const value = normalizeLang(next);
    persistLang(value);
    setLangState(value);
  }, []);

  const value = useMemo<I18nValue>(
    () => ({ lang, setLang, t: getDictionary(lang) }),
    [lang, setLang]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) {
    throw new Error('useI18n debe usarse dentro de <I18nProvider>');
  }
  return value;
}

/** Mantiene el título de la pestaña en el idioma activo. */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
