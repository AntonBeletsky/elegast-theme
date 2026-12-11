/* Elegast light/dark mode helper. Bootstrap CSS reads the data-bs-theme attribute. */
(() => {
  "use strict";

  const root = document.documentElement;
  const key = "elegast-color-mode";
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const validModes = new Set(["light", "dark", "auto"]);

  const readPreference = () => {
    try {
      const value = window.localStorage.getItem(key);
      if (validModes.has(value)) return value;
    } catch {
      // Fall back to the initial HTML attribute when browser storage is unavailable.
    }
    const initialMode = root.getAttribute("data-bs-theme");
    return validModes.has(initialMode) ? initialMode : "auto";
  };

  let preference = readPreference();

  const resolvedMode = () => preference === "auto" ? (media.matches ? "dark" : "light") : preference;

  const render = () => {
    const mode = resolvedMode();
    root.setAttribute("data-bs-theme", mode);
    document.querySelectorAll("[data-elegast-theme-toggle]").forEach((button) => {
      button.setAttribute("aria-pressed", String(mode === "dark"));
      if (!button.hasAttribute("aria-label")) {
        button.setAttribute("aria-label", mode === "dark" ? "Переключить на светлую тему" : "Переключить на тёмную тему");
      }
    });
  };

  const setMode = (mode) => {
    if (!validModes.has(mode)) return;
    preference = mode;
    try {
      window.localStorage.setItem(key, mode);
    } catch {
      // The page still switches themes when browser storage is unavailable.
    }
    render();
  };

  window.elegastTheme = {
    getMode: () => preference,
    setMode,
    toggle: () => setMode(resolvedMode() === "dark" ? "light" : "dark")
  };

  // Apply before the rest of the page is painted to avoid a light/dark flash.
  render();

  const bindToggleButtons = () => {
    document.querySelectorAll("[data-elegast-theme-toggle]").forEach((button) => {
      button.addEventListener("click", () => window.elegastTheme.toggle());
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindToggleButtons, { once: true });
  } else {
    bindToggleButtons();
  }

  const onSystemChange = () => {
    if (preference === "auto") render();
  };
  if (typeof media.addEventListener === "function") {
    media.addEventListener("change", onSystemChange);
  } else {
    media.addListener(onSystemChange);
  }
})();

