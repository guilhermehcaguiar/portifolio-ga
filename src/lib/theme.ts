export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "ga-theme";

/** Cor da barra do navegador em cada tema (igual ao token --bg). */
export const THEME_COLORS: Record<Theme, string> = {
  light: "#F4F3EF",
  dark: "#0F0F0E",
};

/**
 * Roda antes da primeira pintura (inline no <body>). Usa a escolha salva;
 * sem ela, segue o tema do sistema. Também alinha a cor da barra do navegador
 * ao tema aplicado, evitando o flash do tema errado.
 */
export const themeInitScript = `(function(){var d=document.documentElement,t;try{t=localStorage.getItem("${THEME_STORAGE_KEY}")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.dataset.theme=t;var c=t==="dark"?"${THEME_COLORS.dark}":"${THEME_COLORS.light}";document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.removeAttribute("media");m.content=c})})()`;

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => {
      meta.removeAttribute("media");
      meta.content = THEME_COLORS[theme];
    });
}

export function toggleTheme(): Theme {
  const next: Theme = readTheme() === "dark" ? "light" : "dark";
  applyTheme(next);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Armazenamento bloqueado: o tema vale só nesta visita.
  }
  return next;
}

/** Sem escolha salva, acompanha mudanças do tema do sistema durante a visita. */
export function followSystemTheme(): () => void {
  const query = matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => {
    try {
      if (localStorage.getItem(THEME_STORAGE_KEY)) return;
    } catch {
      // Sem armazenamento: segue o sistema.
    }
    applyTheme(query.matches ? "dark" : "light");
  };
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
