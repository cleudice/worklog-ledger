import { useEffect } from "react";
import { useLedgerStore } from "../store/ledgerStore";
import { THEMES } from "../theme/tokens";

/** Escreve os tokens do tema atual como CSS custom properties no elemento raiz,
 * pra qualquer componente poder usar var(--wl-bg) etc sem precisar de prop drilling. */
export function useThemeVars() {
  const theme = useLedgerStore((s) => s.theme);

  useEffect(() => {
    const tokens = THEMES[theme];
    const root = document.documentElement;
    for (const [key, value] of Object.entries(tokens)) {
      root.style.setProperty(`--wl-${key}`, value);
    }
    root.style.setProperty("--wl-scheme", theme === "dark" ? "dark" : "light");
  }, [theme]);

  return THEMES[theme];
}
