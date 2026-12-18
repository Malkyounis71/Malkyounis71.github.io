# Malk Younis — portfolio

A single-page portfolio site. Plain HTML, one CSS file, one vanilla JS file.
**No framework, no build step, no npm install.** Open `index.html` and it runs.

## Publish it on GitHub Pages

The repository must be named exactly `Malkyounis71.github.io` — that is what makes
GitHub serve it at `https://malkyounis71.github.io`.

1. Create a new **public** repository on GitHub called `Malkyounis71.github.io`.
   Do **not** add a README or a .gitignore from the GitHub form.
2. From this folder, run:

```bash
git init
git add .
git commit -m "Portfolio site"
git branch -M main
git remote add origin https://github.com/Malkyounis71/Malkyounis71.github.io.git
git push -u origin main
```

3. On GitHub: **Settings → Pages → Build and deployment**.
   Source: *Deploy from a branch*. Branch: `main`, folder: `/ (root)`. Save.
4. Wait a minute or two, then open <https://malkyounis71.github.io>.

Every later change is just `git add . && git commit -m "..." && git push`.

## Files

```
index.html                 the whole page
assets/css/style.css       all styling, with the design tokens at the top
assets/js/main.js          theme toggle, reveals, scroll stories, lightbox, contact form
assets/img/me.jpg          the About portrait (900×900, square — CSS makes it round)
assets/img/defect-*.png    Mobica, defect detection on the production line
assets/img/meeting-*.png   Mobica, the meeting summary assistant
assets/img/pixel-*.png     PixelFreeApi, segmentation and style transfer
Malk-Younis-CV.pdf         what the "Download CV" button serves
```

## Things you will want to change

| What | Where |
|---|---|
| **Accent colour** | `assets/css/style.css`, the `--accent` / `--accent-ink` / `--accent-soft` / `--on-accent` lines, once for dark and once for light. Changing those four changes the whole site. |
| **Contact form destination** | `assets/js/main.js`, the `FORM_ENDPOINT` constant. Left empty, Send opens the visitor's own mail app. Paste a [Formspree](https://formspree.io) or [web3forms](https://web3forms.com) URL there and it POSTs instead. |
| **Your email address** | `assets/js/main.js` (`EMAIL`) and the `mailto:` links in `index.html`. |
| **A new CV** | Replace `Malk-Younis-CV.pdf`, keeping the same filename. |
| **The portrait** | Replace `assets/img/me.jpg` with another **square** image. CSS crops it to a circle; a non-square file will look squashed. |
| **A screenshot** | Drop the file in `assets/img/`, then copy one `<button class="shot">` block and change `src`, `data-src`, `alt`, `data-cap` and the caption `<span>`. Two places use them: `.story-shots` inside a case study (the production-line frames), and the `#gallery` section at the bottom. Both share the same lightbox. |
| **Text, projects, skills** | All in `index.html`. Nothing is generated. |

## Notes

- Dark theme is the default; the choice is saved to `localStorage` and applied
  before the first paint, so the page never flashes the wrong colours.
- The hero and project diagrams are inline SVG — no images to load, and they
  recolour themselves with the theme. They are drawings, not screenshots.
- The **In the field** gallery is the real screenshots. They came off a phone, so
  they are small (roughly 280–420 px wide); the thumbnails are sized so the
  lightbox never has to upscale them. If a higher-resolution original turns up,
  replacing the file is enough — nothing depends on the dimensions.
- `prefers-reduced-motion` turns every animation off.
- Fonts come from Google Fonts (IBM Plex Sans + IBM Plex Mono). To go fully
  offline, download the woff2 files into `assets/fonts/` and swap the `<link>`
  in `index.html` for `@font-face` rules.
