# Elegast theme

Bootstrap is pinned to **5.3.9**. The source imports the full Bootstrap Sass entry point, so its components, responsive variants, helpers, and utility API are present. The Elegast design tokens are defined locally; the full Bootstrap component set remains available.

## Build

Run `build.bat` from Explorer or a command prompt. It installs the exact versions in `package-lock.json` when needed and writes `theme-elegast.css` beside the source.

Open `preview.html` to see the component samples. Add `?theme=light` or `?theme=dark` to lock its initial display to a specific mode.

## Color modes

Bootstrap's `data-bs-theme` attribute supports either page-wide or component-level modes:

```html
<html lang="ru" data-bs-theme="light">
```

For a small persistent switch, include `theme-mode.js` early in the document and add a control:

```html
<button type="button" data-elegast-theme-toggle aria-pressed="false">
  Переключить тему
</button>
```

The helper starts from the operating-system preference, remembers an explicit light/dark choice, and exposes `window.elegastTheme.setMode("auto" | "light" | "dark")`. Individual Bootstrap components can still force their own mode with `data-bs-theme="light"` or `data-bs-theme="dark"`.

Nunito Sans stays first in the font stack and is loaded from Google Fonts as the theme typeface. If the font service is unavailable, the system font stack is used.

