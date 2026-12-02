export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "ga-theme";

/**
 * Roda antes da primeira pintura (inline no <body>): aplica o tema salvo e
 * evita o flash do tema errado. Sem preferência salva, o tema é o claro.
 */
export const themeInitScript = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");document.documentElement.dataset.theme=t==="dark"?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}`;

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function toggleTheme(): Theme {
  const next: Theme = readTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Armazenamento bloqueado: o tema vale só nesta visita.
  }
  return next;
}
