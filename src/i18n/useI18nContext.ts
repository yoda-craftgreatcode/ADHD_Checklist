import { useContext } from "react";
import { I18nContext } from "./i18n-context";
import type { I18nContextValue } from "./i18n-context";

export function useI18nContext(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (ctx === null) {
    throw new Error("useI18nContext must be used within I18nProvider");
  }
  return ctx;
}
