import { useI18nContext } from "./useI18nContext";

/**
 * Returns the translate function and current locale.
 * Use t(key) to get the translated string for the active locale.
 */
export function useTranslate() {
  const { t, locale, setLocale } = useI18nContext();
  return { t, locale, setLocale };
}
