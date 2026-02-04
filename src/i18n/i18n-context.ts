import { createContext } from "react";
import type { TranslationKey } from "./translations/en";

export type Locale = "en" | "ro";

export interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey) => string;
}

export const I18nContext = createContext<I18nContextValue | null>(null);
