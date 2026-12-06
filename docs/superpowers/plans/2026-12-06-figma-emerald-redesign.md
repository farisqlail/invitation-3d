# Figma v2 Emerald Wedding Invitation Implementation Plan

**Goal:** Redesign the main wedding invitation (`/`, `/u/[slug]`) to match Figma `v1` (`Faris & Vita — Wedding Invitation v2 (Emerald)`) across Desktop (`1440px`), Tablet (`834px`), and Mobile (`390px`), and align `/archive`, `/kirim`, and metadata/SVG assets to the new Emerald/Cream/Gold palette.

**Architecture:** Preserve Next.js App Router + centralized `.s-*` CSS custom properties in `src/app/globals.css`, replacing the uncommitted scatter-hero changes in `src/components/WeddingInvitation.jsx`. Store all 34 Figma photo assets locally in `public/assets/photos/` and Figma SVG icons in `public/assets/figma/`.

**Tech Stack:** Next.js 16, React 19, Vanilla CSS (`globals.css`), Google Fonts (`Cormorant Garamond`, `Noto Serif JP`, `Jost`, `Noto Sans Javanese`).

**Spec:** `docs/superpowers/specs/2026-12-06-figma-emerald-redesign.md`

---

### Task 1: Download & Verify Figma Assets
- Download all 34 photo assets (`rez-*.png`) into `public/assets/photos/` and 9 icon/ornament assets into `public/assets/figma/` using `curl -fsSL`.
- Verify every downloaded file is non-empty and valid image/SVG, and inspect SVG root dimensions/colors.

### Task 2: Update Palette, Brand SVGs, Metadata, and Archive/Share Views
- **Files:** `public/assets/logo-dark.svg`, `src/app/layout.jsx`, `src/app/u/[slug]/page.jsx`, `src/components/ArchiveView.jsx`.
- Update `logo-dark.svg` maroon fills (`#58111A`, `#3D0C11`) to `#0B3D2E` and `#12553F`.
- Update `layout.jsx` (`themeColor: '#0B3D2E'`, OG image `/assets/photos/rez-1746.png`) and `u/[slug]/page.jsx` (OG image `/assets/photos/rez-1746.png`).
- Update `ArchiveView.jsx` copy styling, inline colors (`#3D0C11` -> `#0B3D2E`, `#D4AF37` preserved), badge `/assets/figma/archive-badge.png`, and replace old placeholder portraits (`vita-*`, `faris-*`, `thanks-*`, `hero-*`, `special-thumb`) with matching Figma prewedding photos.

### Task 3: Rebuild `WeddingInvitation.jsx` Markup for Figma v2 Emerald
- **Files:** `src/components/WeddingInvitation.jsx`.
- Implement all 6 sections matching Figma node structure and copy:
  - Splash overlay (`#F4EFE6` + emerald `logo-dark.svg` + guest name if present)
  - `01 Hero`: 3-slide carousel (`REZ_1746`, `REZ_1050`, `REZ_1133`), top bar (desktop nav + audio pill; tablet/mobile audio + menu drawer), centered lockup + 3 sparkle SVGs + optional guest chip, bottom slide indicator (`01 / 03`) + announcement + `Arsip Card` (`REZ_1824`)
  - `02 Sambutan`: Orbit SVG + `ꦏꦠꦸꦂ` watermark + eyebrow + greeting copy + Aksara Jawa block + 2-column 6-photo collage
  - `03 Mempelai`: Vita (`REZ_1470` + bio + `REZ_1474`/`REZ_1502`) & Faris (`REZ_1543` + bio + `REZ_1574`/`REZ_1606`)
  - `04 Acara`: Full-width `REZ_0431` banner + `#0B3D2E` schedule (`Minggu, 10 Januari 2027`, `Akad Nikah 08:00 WIB`, `Resepsi Pernikahan 11:00 WIB`, registration note) + `Lokasi Acara` (`Bangsal Pancasila Surabaya` + Maps link)
  - `05 Galeri`: `Galeri Kenangan` header + 18-photo bento grid (desktop 5 rows / tablet 3 masonry cols 12 photos / mobile 2 masonry cols 10 photos) + click-to-zoom lightbox + `LIHAT SEMUA FOTO | 145` CTA linking to `/archive`
  - `06 Penutup`: `ꦩꦠꦸꦂꦤꦸꦮꦸꦤ꧀ꦱꦔꦼꦠ꧀` wordmark + thanks row (`REZ_0906` + `archive-badge.png`) + footer `© 2027 Faris & Vita.`

### Task 4: Implement Responsive Styles in `src/app/globals.css`
- **Files:** `src/app/globals.css`.
- Update `:root` tokens to Emerald (`#0B3D2E`, `#12553F`), Cream (`#F4EFE6`), Ivory (`#FDFBF7`), Warm Beige (`#E5DEC9`), Gold (`#D4AF37`, `#C5B358`), Teak (`#9C7A54`).
- Write clean, pixel-faithful CSS for Desktop (`>= 1025px`), Tablet (`541px–1024px`), and Mobile (`<= 540px`) plus Archive & Kirim themes and Lightbox modal.

### Task 5: Build & Visual Verification
- Run `npm run build` and verify zero errors/warnings.
- Start Next.js production/dev server and capture screenshots across Desktop (`1440×900`), Tablet (`834×1112`), and Mobile (`390×844`) plus `/archive` and `/kirim` and `/u/<slug>` using Playwright/headless browser; verify zero broken images, zero horizontal overflow, legible text, and visual parity with Figma.
