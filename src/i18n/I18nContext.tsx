import { useCallback, useMemo, useState, type ReactNode } from "react";
import { I18nContext } from "./i18n-context";
import { en } from "./translations/en";
import { ro } from "./translations/ro";
import type { Locale } from "./i18n-context";
import type { TranslationKey } from "./translations/en";

const translations: Record<Locale, Record<TranslationKey, string>> = {
  en: en as Record<TranslationKey, string>,
  ro,
};

interface I18nProviderProps {
  children: ReactNode;
  defaultLocale?: Locale;
}

export function I18nProvider({
  children,
  defaultLocale = "ro",
}: I18nProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);
  const setLocale = useCallback((next: Locale) => setLocaleState(next), []);
  const t = useCallback(
    (key: TranslationKey) => translations[locale][key] ?? key,
    [locale],
  );
  const value = useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
