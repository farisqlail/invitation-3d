# Faris & Vita Wedding Invitation — Figma v2 Emerald Redesign Spec

## Intent & Scope
Align the wedding invitation web application (`/`, `/u/[slug]`, `/archive`, `/kirim`) with the approved Figma `v1` (`Faris & Vita — Wedding Invitation v2 (Emerald)`) design across Desktop (`1440px`), Tablet (`834px`), and Mobile (`390px`) viewports, replacing the uncommitted local scatter-hero changes and unifying the entire site under the Emerald, Cream, and Gold palette.

## Color & Typography Tokens
- **Emerald Dark:** `#0B3D2E` (primary dark section & hero background, primary ink on cream)
- **Emerald Surface:** `#12553F` (Arsip card fill, secondary body copy on cream, closing wordmark & footer ink)
- **Cream Surface:** `#F4EFE6` (light section backgrounds: Sambutan, Mempelai, Galeri, Penutup, Kirim)
- **Ivory:** `#FDFBF7` (primary text on dark)
- **Beige:** `#E5DEC9` (secondary text on dark, borders)
- **Gold / Gold Soft:** `#D4AF37` / `#C5B358` (titles, sparkles, borders, Aksara sub-labels)
- **Teak:** `#9C7A54` (section eyebrows)
- **Fonts:** `Cormorant Garamond`, `Noto Serif JP`, `Jost`, `Noto Sans Javanese` (loaded in `src/app/layout.jsx`)

## Sections & Responsive Behavior
1. **Splash Overlay:** `#F4EFE6` background with Emerald & Gold `logo-dark.svg` + optional personalized guest name.
2. **01 Hero:** Full-bleed `REZ_1746` backdrop (+ slides `02`/`03` via wide prewedding shots), deep emerald gradient overlay, Top Bar (`Faris & Vita`, nav links on desktop, `MUSIK HENING/AKTIF` pill + drawer menu on tablet/mobile), centered lockup (`ꦥꦮꦂꦠꦺꦴꦱ꧀ꦱꦸꦕꦶꦥꦭꦏꦿꦩ`, `Faris & Vita`, `Undangan Pernikahan`, `10 JANUARI 2027 · SURABAYA`, sparkles), bottom `01 / 03` slide controls & announcement, and Emerald/Gold `Arsip Card` (`REZ_1824`) linking to `/archive` (horizontal layout on mobile).
3. **02 Sambutan:** Left column greeting + Javanese Aksara block + Orbit SVG & `ꦏꦠꦸꦂ` watermark; right 2-column staggered collage of 6 photos (`REZ_0259`, `REZ_0900`, `REZ_1965`, `REZ_0283`, `REZ_0817`, `REZ_1616`), stacked vertically on tablet/mobile.
4. **03 Mempelai:** Asymmetric Vita (`REZ_1470` + `REZ_1474`/`REZ_1502`) & Faris (`REZ_1543` + `REZ_1574`/`REZ_1606`) profiles matching Figma Desktop, Tablet (portrait+bio top row, photo pair below), and Mobile (portrait first, bio, photo pair).
5. **04 Acara:** Full-width `REZ_0431` banner followed by `#0B3D2E` schedule rows (`Minggu, 10 Januari 2027`, `Akad Nikah 08:00 WIB`, `Resepsi Pernikahan 11:00 WIB`) with subtle gold hairline dividers, registration note, and `Lokasi Acara` (`Bangsal Pancasila Surabaya` + Google Maps CTA).
6. **05 Galeri:** `Galeri Kenangan` header + 18-photo asymmetric 5-row bento grid on desktop, 12-photo 3-column masonry on tablet, 10-photo 2-column masonry on mobile, click-to-zoom lightbox, and `LIHAT SEMUA FOTO | 145 ->` pill linking to `/archive`.
7. **06 Penutup:** `ꦩꦠꦸꦂꦤꦸꦮꦸꦤ꧀ꦱꦔꦼꦠ꧀` (`128px` `#12553F`), closing note + `REZ_0906` + `Buka Arsip Kenangan & Cerita Kami` + `archive-badge.png`, and `© 2027 Faris & Vita.` footer.
8. **Archive & Share Pages:** Update `/archive` (`ArchiveView.jsx`) and `/kirim` (`ShareGuestsClient.jsx`) colors to Emerald/Cream/Gold and replace placeholder couple portraits in `/archive` with matching prewedding photos.
