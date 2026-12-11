# Adewoye Ayomide Matthew: Portfolio

Flat HTML/CSS/JavaScript portfolio. No build step.

## Run

```bash
python3 -m http.server 8000 --bind 127.0.0.1
# open http://127.0.0.1:8000/
```

## Structure

- `index.html`: page (hero, projects, skills, resume, contact, socials)
- `styles.css`: design system
- `script.js`: theme, header menus, filter tabs, dialogs, form, entrances
- `assets/fonts/`: Geist (variable), Geist Mono (variable), Instrument Serif (italic)
- `assets/icons/`: coloured brand SVGs copied from Iconify sets (MySQL, PostgreSQL, R, SPSS)
- `assets/img/`: optimised portrait avatar and project screenshots (WebP + JPG)
- `assets/anime.min.js`: vendored Anime.js 3.2.2 (MIT)
- `assets/resume.pdf`: downloadable résumé

## Design notes

- Colour tokens, radius scale, and typography follow the reference design in
  `references/` (shadcn/ui neutral tokens, light and dark used as-is).
- Layout: 640px centred column, divide-y list rows, Instrument Serif italic
  section titles, slide/blur entrances.

## Credits

- Fonts: Geist & Geist Mono (Vercel, OFL), Instrument Serif (OFL)
- Interface icons: Solar (Linear) via the Iconify CDN web component
- Brand icons: Iconify logo sets, copied into `assets/icons/` and inlined where monochrome
- Animation: Anime.js 3.2.2 (MIT), vendored locally
