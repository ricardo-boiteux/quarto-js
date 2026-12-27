// O script inline em index.html le esta mesma chave antes da primeira pintura.
export const THEME_KEY = "quatro-theme";

export function initTheme(toggle, { root = document.documentElement, storage } = {}) {
  toggle.checked = root.dataset.theme === "dark";

  toggle.addEventListener("change", () => {
    const theme = toggle.checked ? "dark" : "light";
    root.dataset.theme = theme;
    try {
      // Com armazenamento bloqueado, o proprio acesso a localStorage lanca erro.
      (storage ?? localStorage).setItem(THEME_KEY, theme);
    } catch {
      // O tema continua valendo ate recarregar a pagina.
    }
  });
}
