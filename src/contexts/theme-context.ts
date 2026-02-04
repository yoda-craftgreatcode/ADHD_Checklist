import { createContext } from "react";

export type Theme = "light" | "dark";

/** DaisyUI theme names; change only here to switch light/dark themes. */
export const DAISY_THEME: Record<Theme, string> = {
  light: "emerald",
  dark: "night",
};

export interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
