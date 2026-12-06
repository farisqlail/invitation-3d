'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  gsap,
  ScrollSmoother,
  ScrollTrigger,
  SplitText,
  createSmoothScroller,
  ensureGsapPlugins,
  maskClipOnScroll,
  maskPhotoOnScroll,
  maskPhotosBatch,
  maskTextLinesOnScroll,
  scrollToTarget,
} from '@/lib/gsap-motion';

const HERO_SLIDES = [
  {
    id: 'rez-1746',
    src: '/assets/photos/rez-1746.jpg',
    alt: 'Faris & Vita meniup gelembung sabun di taman hutan',
    objectPosition: 'center center',
  },
  {
    id: 'rez-1213',
    src: '/assets/photos/rez-1213.jpg',
    alt: 'Faris & Vita mengendarai skuter di jalan taman berpohon rindang',
    objectPosition: 'center center',
  },
  {
    id: 'rez-1133',
    src: '/assets/photos/rez-1133.jpg',
    alt: 'Faris & Vita meluncur bersama di bawah naungan pepohonan',
    objectPosition: 'center center',
  },
];

const GALLERY_PHOTOS = [
  { id: 'rez-1406', src: '/assets/photos/rez-1406.jpg', alt: 'Faris & Vita berdiri di antara dua pohon besar' },
  { id: 'rez-1050', src: '/assets/photos/rez-1050.jpg', alt: 'Faris & Vita bersepeda skuter di jalan taman' },
  { id: 'rez-0240', src: '/assets/photos/rez-0240.jpg', alt: 'Genggaman tangan Faris & Vita' },
  { id: 'rez-0326', src: '/assets/photos/rez-0326.jpg', alt: 'Langkah kaki Faris & Vita bersebelahan' },
  { id: 'rez-0297', src: '/assets/photos/rez-0297.jpg', alt: 'Faris & Vita duduk bersama di bangku putih' },
  { id: 'rez-1213', src: '/assets/photos/rez-1213.jpg', alt: 'Faris & Vita bersepeda skuter melewati pepohonan' },
  { id: 'rez-0340', src: '/assets/photos/rez-0340.jpg', alt: 'Potret Vita memegang buket bunga dengan Faris di latar' },
  { id: 'rez-0322', src: '/assets/photos/rez-0322.jpg', alt: 'Detail langkah sepatu di jalur taman' },
  { id: 'rez-1836', src: '/assets/photos/rez-1836.jpg', alt: 'Vita meniup gelembung sabun di padang rumput' },
  { id: 'rez-1228', src: '/assets/photos/rez-1228.jpg', alt: 'Faris & Vita dari balik bingkai dua batang pohon' },
  { id: 'rez-0401', src: '/assets/photos/rez-0401.jpg', alt: 'Faris & Vita tertawa bersama sambil meniup gelembung' },
  { id: 'rez-0550', src: '/assets/photos/rez-0550.jpg', alt: 'Siluet gerak Faris & Vita bergandengan tangan bernuansa biru' },
  { id: 'rez-0788', src: '/assets/photos/rez-0788.jpg', alt: 'Faris & Vita berjalan di jalan setapak batu hutan' },
  { id: 'rez-1893', src: '/assets/photos/rez-1893.jpg', alt: 'Faris & Vita berjalan santai di jalan taman' },
  { id: 'rez-0669', src: '/assets/photos/rez-0669.jpg', alt: 'Faris & Vita berdiri di bawah pepohonan rindang' },
  { id: 'rez-1681', src: '/assets/photos/rez-1681.jpg', alt: 'Faris & Vita berlari gembira di lapangan taman' },
  { id: 'rez-1438', src: '/assets/photos/rez-1438.jpg', alt: 'Faris & Vita bersantai di akar pohon besar' },
  { id: 'rez-1133', src: '/assets/photos/rez-1133.jpg', alt: 'Faris & Vita mengendarai skuter beriringan' },
];

const GALLERY_BY_ID = Object.fromEntries(
  GALLERY_PHOTOS.map((photo, index) => [photo.id, { ...photo, index }])
);

const TABLET_GALLERY_COLUMNS = [
  [
    { id: 'rez-1406', height: 340 },
    { id: 'rez-1050', height: 160 },
    { id: 'rez-0340', height: 340 },
    { id: 'rez-1228', height: 300 },
  ],
  [
    { id: 'rez-0297', height: 300 },
    { id: 'rez-0240', height: 260 },
    { id: 'rez-1836', height: 200 },
    { id: 'rez-1893', height: 380 },
  ],
  [
    { id: 'rez-1213', height: 170 },
    { id: 'rez-0401', height: 340 },
    { id: 'rez-0550', height: 230 },
    { id: 'rez-1681', height: 400 },
  ],
];

const MOBILE_GALLERY_COLUMNS = [
  [
    { id: 'rez-1406', height: 260 },
    { id: 'rez-0240', height: 180 },
    { id: 'rez-0340', height: 250 },
    { id: 'rez-1228', height: 230 },
    { id: 'rez-1893', height: 180 },
  ],
  [
    { id: 'rez-0297', height: 240 },
    { id: 'rez-1213', height: 140 },
    { id: 'rez-0401', height: 260 },
    { id: 'rez-0550', height: 180 },
    { id: 'rez-1681', height: 280 },
  ],
];

const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Bangsal+Pancasila+UWKS+Jl.+Dukuh+Kupang+XXV+No.54+Surabaya';

function formatCounter(num) {
  return String(num).padStart(2, '0');
}

export default function WeddingInvitation({ guest = null }) {
  const [splashDone, setSplashDone] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const guestName = guest?.nama || '';

  const rootRef = useRef(null);
  const wrapperRef = useRef(null);
  const contentRef = useRef(null);
  const splashRef = useRef(null);
  const audioRef = useRef(null);
  const userPausedRef = useRef(false);
  const drawerRef = useRef(null);
  const lightboxRef = useRef(null);
  const lightboxImgRef = useRef(null);
  const hasMountedSlideRef = useRef(false);
  const wasLightboxOpenRef = useRef(false);
  const touchStartRef = useRef({ x: 0, y: 0 });
  const heroTouchStartXRef = useRef(0);

  // Master GSAP Masking Choreography (Hero + Replayable ScrollTrigger on every section)
  useLayoutEffect(() => {
    if (typeof window === 'undefined' || !rootRef.current) return;
    ensureGsapPlugins();

    let fallbackTimer = null;
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: reduce)', () => {
      fallbackTimer = setTimeout(() => {
        setSplashDone(true);
      }, 900);
      return () => {
        if (fallbackTimer) clearTimeout(fallbackTimer);
      };
    });

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // 0. Smooth inertia scroll (harus dibuat sebelum ScrollTrigger & animasi masking)
        createSmoothScroller({
          wrapper: wrapperRef.current,
          content: contentRef.current,
          onUpdate: (self) => {
            setScrolledPastHero(self.scrollTop() > 220);
          },
        });

        // 1. Hero Splash -> Masked Intro Timeline
        const heroClipEls = [
          '.s-hero__brand',
          '.s-hero__nav a',
          '.s-hero__actions',
          '.s-hero__aksara',
          '.s-hero__meta',
          '.s-hero__guest-pill',
          '.s-hero__slide-meta',
          '.s-hero__arsip-aksara',
          '.s-hero__arsip-bottom',
        ];
        gsap.set(heroClipEls, {
          clipPath: 'inset(100% -8% -25% -8%)',
          y: 14,
          autoAlpha: 0.01,
        });
        gsap.set('.s-hero__rule', { scaleX: 0, transformOrigin: 'center center' });
        gsap.set('.s-hero__sparkle', { autoAlpha: 0, scale: 0.5 });
        gsap.set('.s-hero__slides', { clipPath: 'inset(8% 0% 8% 0%)' });
        gsap.set('.s-hero__arsip-card', { clipPath: 'inset(100% 0% 0% 0%)', autoAlpha: 0.01 });
        gsap.set('.s-hero__arsip-thumb', { clipPath: 'inset(100% 0% 0% 0%)' });

        let disposed = false;

        const createHeroSplitReveal = (selector, { duration = 0.85, stagger = 0.06 } = {}) => {
          const el = rootRef.current?.querySelector(selector);
          if (!el) return null;

          const state = {
            split: null,
            tween: null,
            phase: 'idle',
            play: null,
          };

          const runReveal = (lines, startProgress = 0) => {
            if (disposed || !lines || lines.length === 0) {
              state.phase = 'done';
              return null;
            }
            if (state.tween) state.tween.kill();
            const tween = gsap.fromTo(
              lines,
              { yPercent: 115, autoAlpha: 0 },
              {
                yPercent: 0,
                autoAlpha: 1,
                duration,
                stagger,
                ease: 'editorial',
                clearProps: 'transform,opacity,visibility',
                onComplete: () => {
                  state.phase = 'done';
                },
              }
            );
            if (startProgress > 0 && startProgress < 1) {
              tween.progress(startProgress);
            }
            state.tween = tween;
            return tween;
          };

          state.play = () => {
            if (disposed) return;
            state.phase = 'playing';
            runReveal(state.split?.lines ?? []);
          };

          state.split = SplitText.create(el, {
            type: 'lines',
            mask: 'lines',
            linesClass: 's-split-line',
            autoSplit: true,
            onSplit: (self) => {
              if (disposed || !self.lines?.length) return;
              if (state.phase === 'done') {
                if (state.tween) state.tween.kill();
                gsap.set(self.lines, {
                  yPercent: 0,
                  autoAlpha: 1,
                  clearProps: 'transform,opacity,visibility',
                });
                return;
              }
              if (state.phase === 'playing') {
                const progress = state.tween ? state.tween.progress() : 0;
                runReveal(self.lines, progress);
                return;
              }
              gsap.set(self.lines, { yPercent: 115, autoAlpha: 0 });
            },
          });

          return state;
        };

        const heroTitleReveal = createHeroSplitReveal('.s-hero__title', {
          duration: 0.95,
          stagger: 0.08,
        });
        const heroSubReveal = createHeroSplitReveal('.s-hero__sub', {
          duration: 0.8,
          stagger: 0,
        });
        const heroAnnounceReveal = createHeroSplitReveal('.s-hero__announcement', {
          duration: 0.8,
          stagger: 0.05,
        });

        const introTl = gsap.timeline();
        if (splashRef.current) {
          introTl
            .fromTo(
              '.s-splash__logo, .s-splash__guest',
              { clipPath: 'inset(100% -8% -20% -8%)', autoAlpha: 0, y: 14 },
              {
                clipPath: 'inset(-20% -8% -20% -8%)',
                autoAlpha: 1,
                y: 0,
                duration: 0.7,
                stagger: 0.08,
                ease: 'editorial',
              }
            )
            .to(splashRef.current, {
              autoAlpha: 0,
              duration: 0.55,
              delay: 0.4,
              ease: 'power2.inOut',
              onComplete: () => setSplashDone(true),
            });
        } else {
          setSplashDone(true);
        }

        introTl
          .to(
            '.s-hero__slides',
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 1.35,
              ease: 'editorial',
              clearProps: 'clipPath',
            },
            '-=0.3'
          )
          .fromTo(
            '.s-hero__slide.is-active img',
            { scale: 1.08 },
            { scale: 1, duration: 1.45, ease: 'editorial', clearProps: 'transform' },
            '<'
          )
          .to(
            '.s-hero__brand, .s-hero__nav a, .s-hero__actions',
            {
              clipPath: 'inset(-25% -8% -25% -8%)',
              y: 0,
              autoAlpha: 1,
              duration: 0.7,
              stagger: 0.05,
              ease: 'editorial',
              clearProps: 'clipPath,transform,opacity,visibility',
            },
            '<+0.1'
          )
          .to(
            '.s-hero__rule',
            {
              scaleX: 1,
              duration: 0.75,
              ease: 'editorial',
              clearProps: 'transform',
            },
            '-=0.5'
          )
          .to(
            '.s-hero__aksara',
            {
              clipPath: 'inset(-25% -8% -25% -8%)',
              y: 0,
              autoAlpha: 1,
              duration: 0.75,
              ease: 'editorial',
              clearProps: 'clipPath,transform,opacity,visibility',
            },
            '<'
          );

        if (heroTitleReveal) {
          introTl.to(
            {},
            {
              duration: 0.95,
              onStart: heroTitleReveal.play,
            },
            '-=0.5'
          );
        }

        if (heroSubReveal) {
          introTl.to(
            {},
            {
              duration: 0.8,
              onStart: heroSubReveal.play,
            },
            '-=0.6'
          );
        }

        introTl
          .to(
            '.s-hero__meta, .s-hero__guest-pill, .s-hero__slide-meta',
            {
              clipPath: 'inset(-25% -8% -25% -8%)',
              y: 0,
              autoAlpha: 1,
              duration: 0.75,
              stagger: 0.08,
              ease: 'editorial',
              clearProps: 'clipPath,transform,opacity,visibility',
            },
            '-=0.55'
          );

        if (heroAnnounceReveal) {
          introTl.to(
            {},
            {
              duration: 0.8,
              onStart: heroAnnounceReveal.play,
            },
            '-=0.55'
          );
        }

        introTl
          .to(
            '.s-hero__arsip-card',
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              autoAlpha: 1,
              duration: 0.9,
              ease: 'editorial',
              clearProps: 'clipPath,opacity,visibility',
            },
            '-=0.65'
          )
          .to(
            '.s-hero__arsip-thumb',
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.85,
              ease: 'editorial',
              clearProps: 'clipPath',
            },
            '<+0.1'
          )
          .fromTo(
            '.s-hero__arsip-thumb img',
            { scale: 1.1 },
            { scale: 1, duration: 1.0, ease: 'editorial', clearProps: 'transform' },
            '<'
          )
          .to(
            '.s-hero__arsip-aksara, .s-hero__arsip-bottom',
            {
              clipPath: 'inset(-25% -8% -25% -8%)',
              y: 0,
              autoAlpha: 1,
              duration: 0.75,
              stagger: 0.08,
              ease: 'editorial',
              clearProps: 'clipPath,transform,opacity,visibility',
            },
            '<+0.15'
          )
          .to(
            '.s-hero__sparkle',
            {
              autoAlpha: 1,
              scale: 1,
              duration: 0.7,
              stagger: 0.1,
              ease: 'editorial',
            },
            '-=0.6'
          );

        gsap.to('.s-hero__sparkle', {
          scale: 0.84,
          opacity: 0.6,
          rotation: 8,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          stagger: 0.55,
          ease: 'sine.inOut',
          delay: 1.8,
        });

        // Subtle Hero scroll parallax
        gsap.to('.s-hero__slides', {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: '.s-hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });

        // 2. 02 Sambutan (every text & photo uses replayable GSAP masking)
        maskClipOnScroll('.s-sambutan__orbit', '.s-sambutan__copy', {
          fromClip: 'inset(0% 100% 0% 0%)',
          toClip: 'inset(0% 0% 0% 0%)',
          y: 0,
          duration: 1.25,
        });

        gsap.to('.s-sambutan__orbit', {
          y: 28,
          rotation: 2.5,
          ease: 'none',
          scrollTrigger: {
            trigger: '.s-sambutan',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
          },
        });

        maskClipOnScroll('.s-sambutan__watermark', '.s-sambutan__copy', {
          toAlpha: 0.16,
          y: 20,
          duration: 1.0,
        });
        maskClipOnScroll('.s-sambutan__copy > .s-eyebrow', '.s-sambutan__copy', { y: 14 });
        maskClipOnScroll('.s-sambutan__guest', '.s-sambutan__copy', { y: 14 });
        maskTextLinesOnScroll('.s-sambutan__greeting p', {
          trigger: '.s-sambutan__greeting',
          groupStagger: 0.06,
          stagger: 0.05,
        });
        maskClipOnScroll('.s-sambutan__jawa-block', '.s-sambutan__jawa-block', {
          y: 18,
          duration: 0.95,
        });

        maskPhotosBatch('.s-collage-card', { stagger: 0.1, duration: 1.0 });

        // 3. 03 Mempelai (replayable photo curtain masks + SplitText line masks)
        gsap.utils.toArray('.s-mempelai__person').forEach((person) => {
          const portrait = person.querySelector('.s-mempelai__portrait');
          const bio = person.querySelector('.s-mempelai__bio');
          const eyebrow = person.querySelector('.s-eyebrow');
          const name = person.querySelector('.s-mempelai__name');
          const fullname = person.querySelector('.s-mempelai__fullname');
          const parents = person.querySelectorAll('.s-mempelai__parents p');
          const goldRule = person.querySelector('.s-gold-rule');
          const desc = person.querySelector('.s-mempelai__desc');
          const pairWrap = person.querySelector('.s-mempelai__pair');
          const pairImgs = person.querySelectorAll('.s-mempelai__pair-img');

          if (portrait) maskPhotoOnScroll(portrait, person, { duration: 1.1 });
          if (eyebrow) maskClipOnScroll(eyebrow, bio, { y: 14, duration: 0.75 });
          if (name) maskTextLinesOnScroll(name, { trigger: bio, delay: 0.06, duration: 0.9 });
          if (fullname) {
            maskTextLinesOnScroll(fullname, { trigger: bio, delay: 0.14, duration: 0.8 });
          }
          if (parents.length > 0) {
            maskTextLinesOnScroll(parents, {
              trigger: bio,
              delay: 0.18,
              groupStagger: 0.05,
              duration: 0.8,
            });
          }
          if (goldRule) {
            maskClipOnScroll(goldRule, bio, { scaleXOnly: true, delay: 0.22, duration: 0.75 });
          }
          if (desc) {
            maskTextLinesOnScroll(desc, { trigger: bio, delay: 0.24, stagger: 0.05, duration: 0.85 });
          }
          if (pairImgs.length > 0) {
            maskPhotoOnScroll(pairImgs, pairWrap || person, { stagger: 0.14, duration: 1.0 });
          }
        });

        // 4. 04 Acara (replayable bubble banner mask + text line & aksara masks)
        maskPhotoOnScroll('.s-acara__band', '.s-acara__band', {
          duration: 1.15,
          scaleFrom: 1.07,
        });

        gsap.utils.toArray('.s-acara__row-tanggal, .s-acara__row-time').forEach((row) => {
          const label = row.querySelector('.s-acara__label');
          const aksara = row.querySelector('.s-acara__aksara');
          const daySpans = row.querySelectorAll('.s-acara__day span');
          const time = row.querySelector('.s-acara__time');

          if (label) maskTextLinesOnScroll(label, { trigger: row, duration: 0.85 });
          if (aksara) maskClipOnScroll(aksara, row, { delay: 0.08, y: 14 });
          if (daySpans.length > 0) {
            maskTextLinesOnScroll(daySpans, {
              trigger: row,
              delay: 0.1,
              groupStagger: 0.08,
              duration: 0.9,
            });
          }
          if (time) maskTextLinesOnScroll(time, { trigger: row, delay: 0.1, duration: 0.9 });
        });

        maskTextLinesOnScroll('.s-acara__note', {
          trigger: '.s-acara__note-wrap',
          stagger: 0.055,
          duration: 0.85,
        });

        maskTextLinesOnScroll('#lokasi .s-acara__label', { trigger: '#lokasi', duration: 0.85 });
        maskClipOnScroll('#lokasi .s-acara__aksara', '#lokasi', { delay: 0.08, y: 14 });
        maskTextLinesOnScroll('.s-acara__venue-text', {
          trigger: '.s-acara__venue-row',
          stagger: 0.07,
          duration: 0.9,
        });
        maskClipOnScroll('.s-acara__venue-ext', '.s-acara__venue-row', {
          delay: 0.2,
          y: 14,
          duration: 0.8,
        });
        maskTextLinesOnScroll('.s-acara__address, .s-acara__access p', {
          trigger: '.s-acara__venue-info',
          groupStagger: 0.07,
          stagger: 0.05,
          duration: 0.85,
        });
        maskClipOnScroll('.s-acara__maps-link', '.s-acara__venue-info', {
          delay: 0.22,
          y: 14,
        });

        // 5. 05 Galeri Kenangan (replayable header, grid tiles, and footer)
        maskClipOnScroll('.s-galeri__title-group .s-eyebrow', '.s-galeri__header', { y: 14 });
        maskTextLinesOnScroll('.s-galeri__title', {
          trigger: '.s-galeri__header',
          delay: 0.06,
          duration: 0.9,
        });
        maskClipOnScroll('.s-galeri__aksara', '.s-galeri__header', { delay: 0.12, y: 14 });
        maskClipOnScroll('.s-galeri__intro .s-gold-rule', '.s-galeri__intro', {
          scaleXOnly: true,
          duration: 0.75,
        });
        maskTextLinesOnScroll('.s-galeri__intro-text', {
          trigger: '.s-galeri__intro',
          delay: 0.08,
          stagger: 0.055,
          duration: 0.85,
        });

        maskClipOnScroll('.s-galeri__footer-caption', '.s-galeri__footer', { y: 14 });
        maskClipOnScroll('.s-galeri__cta', '.s-galeri__footer', { delay: 0.1, y: 16 });

        // 6. 06 Penutup (replayable wordmark, portrait, thanks, CTA, copyright)
        maskClipOnScroll('.s-penutup__aksara', '.s-penutup__wordmark', {
          y: 22,
          duration: 0.95,
        });
        maskClipOnScroll('.s-penutup__caption', '.s-penutup__wordmark', {
          delay: 0.1,
          y: 14,
        });
        maskPhotoOnScroll('.s-penutup__photo', '.s-penutup__thanks-row', { duration: 1.05 });
        maskTextLinesOnScroll('.s-penutup__thanks p', {
          trigger: '.s-penutup__thanks',
          groupStagger: 0.06,
          stagger: 0.05,
          duration: 0.85,
        });
        maskClipOnScroll('.s-penutup__copyright', '.s-penutup__footer', { y: 12, duration: 0.75 });
      }, rootRef);

      return () => {
        disposed = true;
        heroTitleReveal?.tween?.kill();
        heroSubReveal?.tween?.kill();
        heroAnnounceReveal?.tween?.kill();
        ctx.revert();
      };
    });

    // Responsive-scoped Collage parallax & Active Galeri Batch Masking
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 541px)', () => {
      const ctx = gsap.context(() => {
        gsap.to('.s-sambutan__col--a', {
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: '.s-sambutan__collage',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.1,
          },
        });
        gsap.to('.s-sambutan__col--b', {
          y: 26,
          ease: 'none',
          scrollTrigger: {
            trigger: '.s-sambutan__collage',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.1,
          },
        });
      }, rootRef);
      return () => ctx.revert();
    });

    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1025px)', () => {
      const ctx = gsap.context(() => {
        maskPhotosBatch('.s-galeri__grid-desktop .s-galeri__tile', {
          stagger: 0.055,
          duration: 0.9,
        });
      }, rootRef);
      return () => ctx.revert();
    });

    mm.add(
      '(prefers-reduced-motion: no-preference) and (min-width: 541px) and (max-width: 1024px)',
      () => {
        const ctx = gsap.context(() => {
          maskPhotosBatch('.s-galeri__grid-tablet .s-galeri__tile', {
            stagger: 0.06,
            duration: 0.9,
          });
        }, rootRef);
        return () => ctx.revert();
      }
    );

    mm.add('(prefers-reduced-motion: no-preference) and (max-width: 540px)', () => {
      const ctx = gsap.context(() => {
        maskPhotosBatch('.s-galeri__grid-mobile .s-galeri__tile', {
          stagger: 0.06,
          duration: 0.85,
        });
      }, rootRef);
      return () => ctx.revert();
    });

    if (document.fonts && typeof document.fonts.ready?.then === 'function') {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      mm.revert();
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, []);

  // Gentle mask/scale settle on Hero Slide Change
  useEffect(() => {
    if (!hasMountedSlideRef.current) {
      hasMountedSlideRef.current = true;
      return;
    }
    if (typeof window === 'undefined' || !rootRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const activeImg = rootRef.current.querySelector('.s-hero__slide.is-active img');
    if (activeImg) {
      gsap.fromTo(
        activeImg,
        { scale: 1.055 },
        { scale: 1, duration: 1.2, ease: 'power2.out', clearProps: 'transform' }
      );
    }
  }, [slideIndex]);

  // Smooth drawer entrance when toggled
  useEffect(() => {
    if (!menuOpen || !drawerRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.fromTo(
      drawerRef.current,
      { clipPath: 'inset(0% 0% 100% 0%)', autoAlpha: 0, y: -8 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        autoAlpha: 1,
        y: 0,
        duration: 0.34,
        ease: 'editorial',
        clearProps: 'clipPath,transform',
      }
    );
  }, [menuOpen]);

  // Smooth lightbox modal + slide image mask transition
  useEffect(() => {
    const smoother = ScrollSmoother.get();
    smoother?.paused(lightboxIndex !== null);
    if (!smoother) {
      document.body.style.overflow = lightboxIndex !== null ? 'hidden' : '';
    }
    if (lightboxIndex === null) {
      wasLightboxOpenRef.current = false;
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      wasLightboxOpenRef.current = true;
      return;
    }

    if (!wasLightboxOpenRef.current && lightboxRef.current) {
      wasLightboxOpenRef.current = true;
      const stage = lightboxRef.current.querySelector('.s-lightbox__stage');
      gsap.fromTo(lightboxRef.current, { opacity: 0 }, { opacity: 1, duration: 0.24, ease: 'power2.out' });
      if (stage) {
        gsap.fromTo(
          stage,
          { clipPath: 'inset(12% 0% 12% 0%)', opacity: 0 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 0.45,
            ease: 'editorial',
            clearProps: 'clipPath',
          }
        );
      }
    } else if (lightboxImgRef.current) {
      gsap.fromTo(
        lightboxImgRef.current,
        { clipPath: 'inset(0% 8% 0% 8%)', scale: 1.03, opacity: 0.4 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          opacity: 1,
          duration: 0.4,
          ease: 'editorial',
          clearProps: 'clipPath,transform',
        }
      );
    }
  }, [lightboxIndex]);

  // Autoplay Hero Carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4800);
    return () => clearInterval(interval);
  }, []);

  // Track scroll position for floating audio pill below hero
  useEffect(() => {
    const onScroll = () => {
      const currentY = ScrollSmoother.get()?.scrollTop() ?? window.scrollY;
      setScrolledPastHero(currentY > 220);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Keyboard navigation for Lightbox, Menu, and Hero Slides
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
        setMenuOpen(false);
        return;
      }
      if (lightboxIndex !== null) {
        if (e.key === 'ArrowRight') {
          setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % GALLERY_PHOTOS.length));
        } else if (e.key === 'ArrowLeft') {
          setLightboxIndex((prev) =>
            prev === null ? null : (prev - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
          );
        }
        return;
      }
      if (e.key === 'ArrowRight') {
        setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
      } else if (e.key === 'ArrowLeft') {
        setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex]);

  // Putar musik otomatis (tidak di-mute) saat halaman dibuka + fallback gestur pertama bila browser memblokir autoplay
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.muted = false;
    audio.defaultMuted = false;

    const gestureEvents = ['pointerdown', 'touchstart', 'click', 'keydown'];

    const removeGestureListeners = () => {
      gestureEvents.forEach((evt) => {
        window.removeEventListener(evt, handleFirstGesture, true);
      });
    };

    const tryPlayUnmuted = () => {
      if (userPausedRef.current) {
        removeGestureListeners();
        return;
      }
      audio.muted = false;
      audio.volume = 1;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlayingAudio(true);
            removeGestureListeners();
          })
          .catch(() => {
            setIsPlayingAudio(false);
          });
      }
    };

    function handleFirstGesture(e) {
      if (userPausedRef.current) {
        removeGestureListeners();
        return;
      }
      if (e?.target instanceof Element && e.target.closest('[data-audio-toggle="true"]')) {
        return;
      }
      tryPlayUnmuted();
    }

    gestureEvents.forEach((evt) => {
      window.addEventListener(evt, handleFirstGesture, { passive: true, capture: true });
    });

    tryPlayUnmuted();

    return () => {
      removeGestureListeners();
    };
  }, []);

  const toggleAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      userPausedRef.current = false;
      audio.muted = false;
      audio
        .play()
        .then(() => setIsPlayingAudio(true))
        .catch(() => setIsPlayingAudio(false));
    } else {
      userPausedRef.current = true;
      audio.pause();
      setIsPlayingAudio(false);
    }
  };

  const handleNavAnchorClick = (selector, e) => {
    e.preventDefault();
    setMenuOpen(false);
    scrollToTarget(selector);
  };

  const handleHeroTouchStart = (e) => {
    if (!e.touches || e.touches.length === 0) return;
    heroTouchStartXRef.current = e.touches[0].clientX;
  };

  const handleHeroTouchEnd = (e) => {
    if (!e.changedTouches || e.changedTouches.length === 0) return;
    const deltaX = e.changedTouches[0].clientX - heroTouchStartXRef.current;
    if (deltaX > 50) {
      setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
    } else if (deltaX < -50) {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }
  };

  const handleLightboxTouchStart = (e) => {
    if (!e.touches || e.touches.length === 0) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleLightboxTouchEnd = (e) => {
    if (lightboxIndex === null) return;
    if (!e.changedTouches || e.changedTouches.length === 0) return;
    const deltaX = e.changedTouches[0].clientX - touchStartRef.current.x;
    const deltaY = e.changedTouches[0].clientY - touchStartRef.current.y;
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX > 0) {
        setLightboxIndex((prev) => (prev - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length);
      } else {
        setLightboxIndex((prev) => (prev + 1) % GALLERY_PHOTOS.length);
      }
    }
  };

  const openGalleryPhoto = (id) => {
    const match = GALLERY_BY_ID[id];
    if (match) {
      setLightboxIndex(match.index);
    }
  };

  return (
    <div ref={rootRef} className="s-page-root">
      {/* Musik Latar */}
      <audio
        ref={audioRef}
        src="/audio/someone-to-stay-2m37.mp3"
        autoPlay
        loop
        preload="auto"
        playsInline
        onPlay={() => setIsPlayingAudio(true)}
        onPause={() => setIsPlayingAudio(false)}
      />

      {/* Tombol Audio Melayang saat scroll melewati Hero */}
      <button
        type="button"
        data-audio-toggle="true"
        onClick={toggleAudio}
        className={`s-audio-btn ${isPlayingAudio ? 'is-playing' : ''} ${
          scrolledPastHero ? 'is-visible' : 'is-in-hero'
        }`}
        aria-label={isPlayingAudio ? 'Matikan musik pernikahan' : 'Nyalakan musik pernikahan'}
      >
        <span className="s-audio-bars" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span>{isPlayingAudio ? 'Musik Aktif' : 'Musik Hening'}</span>
      </button>

      {/* 1. LAYAR PEMBUKA SPLASH */}
      {!splashDone && (
        <div ref={splashRef} className="s-splash" aria-hidden={splashDone}>
          <div className="s-splash__logo">
            <div className="s-splash__aksara-row" aria-hidden="true">
              <span className="s-splash__rule" />
              <span className="s-splash__aksara">ꦥꦮꦂꦠꦺꦴꦱ꧀ꦱꦸꦕꦶꦥꦭꦏꦿꦩ</span>
              <span className="s-splash__rule" />
            </div>
            <div className="s-splash__title-wrap">
              <svg className="s-splash__sparkle s-splash__sparkle--tl" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                <path d="M18 0 C18 11 25 18 36 18 C25 18 18 25 18 36 C18 25 11 18 0 18 C11 18 18 11 18 0 Z" fill="currentColor" />
              </svg>
              <h2 className="s-splash__title">Faris &amp; Vita</h2>
              <svg className="s-splash__sparkle s-splash__sparkle--br" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 0 C12 7.5 16.5 12 24 12 C16.5 12 12 16.5 12 24 C12 16.5 7.5 12 0 12 C7.5 12 12 7.5 12 0 Z" fill="currentColor" />
              </svg>
            </div>
            <p className="s-splash__sub">Undangan Pernikahan</p>
            <p className="s-splash__meta">10 JANUARI 2027 &nbsp;&middot;&nbsp; SURABAYA</p>
          </div>
          {guestName && (
            <div className="s-splash__guest">
              <span className="s-splash__guest-label">Kepada Yth.</span>
              <strong className="s-splash__guest-name">{guestName}</strong>
            </div>
          )}
        </div>
      )}

      {/* 2. KONTEN HALAMAN DALAM SCROLLSMOOTHER */}
      <div ref={wrapperRef} id="smooth-wrapper" className="s-smooth-wrapper">
        <div ref={contentRef} id="smooth-content" className="s-smooth-content">
          {/* SECTION 01: HERO EMERALD FULL-BLEED */}
          <section
            className="s-hero"
        onTouchStart={handleHeroTouchStart}
        onTouchEnd={handleHeroTouchEnd}
        aria-label="Undangan Pernikahan Faris & Vita"
      >
        <div className="s-hero__slides" aria-hidden="true">
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.id}
              className={`s-hero__slide ${idx === slideIndex ? 'is-active' : ''}`}
            >
              <img
                src={slide.src}
                alt={slide.alt}
                style={{ objectPosition: slide.objectPosition }}
                loading={idx === 0 ? 'eager' : 'lazy'}
              />
            </div>
          ))}
        </div>

        <div className="s-hero__overlay" aria-hidden="true" />

        {/* Top Bar */}
        <header className="s-hero__topbar">
          <a
            href="#sambutan"
            onClick={(e) => handleNavAnchorClick('#sambutan', e)}
            className="s-hero__brand"
          >
            Faris &amp; Vita
          </a>

          <nav className="s-hero__nav" aria-label="Navigasi Utama">
            <a href="#sambutan" onClick={(e) => handleNavAnchorClick('#sambutan', e)}>
              Sambutan
            </a>
            <a href="#mempelai" onClick={(e) => handleNavAnchorClick('#mempelai', e)}>
              Mempelai
            </a>
            <a href="#jadwal" onClick={(e) => handleNavAnchorClick('#jadwal', e)}>
              Jadwal
            </a>
            <a href="#lokasi" onClick={(e) => handleNavAnchorClick('#lokasi', e)}>
              Lokasi
            </a>
            <a href="#galeri" onClick={(e) => handleNavAnchorClick('#galeri', e)}>
              Galeri
            </a>
          </nav>

          <div className="s-hero__actions">
            <button
              type="button"
              data-audio-toggle="true"
              onClick={toggleAudio}
              className={`s-hero__audio ${isPlayingAudio ? 'is-playing' : ''}`}
              aria-label={isPlayingAudio ? 'Matikan musik pernikahan' : 'Nyalakan musik pernikahan'}
            >
              <span className="s-hero__audio-bars" aria-hidden="true">
                <span className="s-hero__bar s-hero__bar--1" />
                <span className="s-hero__bar s-hero__bar--2" />
                <span className="s-hero__bar s-hero__bar--3" />
              </span>
              <span className="s-hero__audio-label">
                {isPlayingAudio ? 'MUSIK AKTIF' : 'MUSIK HENING'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="s-hero__menu-btn"
              aria-expanded={menuOpen}
              aria-controls="hero-drawer-menu"
              aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            >
              <img
                src="/assets/figma/icon-menu.svg"
                alt=""
                width="18"
                height="12"
              />
            </button>
          </div>
        </header>

        {/* Drawer Menu Tablet & Mobile */}
        {menuOpen && (
          <nav
            ref={drawerRef}
            id="hero-drawer-menu"
            className="s-hero__drawer"
            aria-label="Menu Navigasi"
          >
            <button type="button" onClick={(e) => handleNavAnchorClick('#sambutan', e)}>
              Sambutan
            </button>
            <button type="button" onClick={(e) => handleNavAnchorClick('#mempelai', e)}>
              Mempelai
            </button>
            <button type="button" onClick={(e) => handleNavAnchorClick('#jadwal', e)}>
              Jadwal Acara
            </button>
            <button type="button" onClick={(e) => handleNavAnchorClick('#lokasi', e)}>
              Lokasi
            </button>
            <button type="button" onClick={(e) => handleNavAnchorClick('#galeri', e)}>
              Galeri Kenangan
            </button>
          </nav>
        )}

        {/* Center Lockup */}
        <div className="s-hero__lockup">
          <div className="s-hero__aksara-row">
            <span className="s-hero__rule" aria-hidden="true" />
            <span className="s-hero__aksara s-aksara">ꦥꦮꦂꦠꦺꦴꦱ꧀ꦱꦸꦕꦶꦥꦭꦏꦿꦩ</span>
            <span className="s-hero__rule" aria-hidden="true" />
          </div>

          <h1 className="s-hero__title">Faris &amp; Vita</h1>
          <p className="s-hero__sub">Undangan Pernikahan</p>
          <p className="s-hero__meta">10 JANUARI 2027 &nbsp;·&nbsp; SURABAYA</p>

          {guestName && (
            <div className="s-hero__guest-pill" aria-label={`Kepada Yth. ${guestName}`}>
              <span>Kepada Yth.</span>
              <strong>{guestName}</strong>
            </div>
          )}

          <img
            src="/assets/figma/sparkle-lg.svg"
            alt=""
            width="30"
            height="30"
            className="s-hero__sparkle s-hero__sparkle--lg"
            aria-hidden="true"
          />
          <img
            src="/assets/figma/sparkle-md.svg"
            alt=""
            width="18"
            height="18"
            className="s-hero__sparkle s-hero__sparkle--md"
            aria-hidden="true"
          />
          <img
            src="/assets/figma/sparkle-sm.svg"
            alt=""
            width="12"
            height="12"
            className="s-hero__sparkle s-hero__sparkle--sm"
            aria-hidden="true"
          />
        </div>

        <div className="s-hero__spacer" aria-hidden="true" />

        {/* Bottom Row: Caption + Arsip Card */}
        <div className="s-hero__bottom">
          <div className="s-hero__caption">
            <div className="s-hero__slide-meta">
              <span className="s-hero__slide-count">
                {formatCounter(slideIndex + 1)} / {formatCounter(HERO_SLIDES.length)}
              </span>
              <div className="s-hero__slide-bars" role="tablist" aria-label="Pilih foto utama">
                {HERO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === slideIndex}
                    aria-label={`Tampilkan foto hero ${idx + 1}`}
                    onClick={() => setSlideIndex(idx)}
                    className={`s-hero__slide-bar ${idx === slideIndex ? 'is-active' : ''}`}
                  />
                ))}
              </div>
            </div>

            <p className="s-hero__announcement">
              Dengan penuh rasa syukur dan sukacita, kami mengumumkan bahwa akad nikah serta
              resepsi pernikahan kami akan diselenggarakan pada hari Minggu, 10 Januari 2027 di
              Bangsal Pancasila UWKS Surabaya. Segala persiapan tulus kami hadirkan sebagai
              ungkapan terima kasih mendalam kepada Bapak/Ibu/Saudara/i yang senantiasa mendoakan
              dan mendampingi langkah kami. Kehadiran serta doa restu Anda merupakan kehormatan
              terbesar bagi kami untuk mengawali perjalanan hidup baru ini.
            </p>
          </div>

          <a
            href="#galeri"
            onClick={(e) => handleNavAnchorClick('#galeri', e)}
            className="s-hero__arsip-card"
          >
            <div className="s-hero__arsip-thumb">
              <img
                src="/assets/photos/rez-1824.jpg"
                alt="Cerita dan galeri hari bahagia Faris & Vita"
                loading="eager"
              />
            </div>

            <div className="s-hero__arsip-content">
              <div className="s-hero__arsip-aksara s-aksara">
                ꦩꦠꦸꦂ
                <br />
                ꦤꦸꦮꦸꦤ꧀
              </div>

              <div className="s-hero__arsip-bottom">
                <span className="s-hero__arsip-sub">
                  Cerita &amp; galeri
                  <br />
                  hari bahagia
                </span>
                <img
                  src="/assets/figma/arrow-right.svg"
                  alt=""
                  width="24"
                  height="16"
                  className="s-hero__arsip-arrow"
                  aria-hidden="true"
                />
              </div>
            </div>

            <img
              src="/assets/figma/arrow-right.svg"
              alt=""
              width="24"
              height="16"
              className="s-hero__arsip-arrow-mobile"
              aria-hidden="true"
            />
          </a>
        </div>
      </section>

      {/* 3. SECTION 02: SAMBUTAN & KOLASE 6 FOTO */}
      <section id="sambutan" className="s-sambutan">
        <div className="s-sambutan__row">
          <div className="s-sambutan__copy">
            <img
              src="/assets/figma/orbit.svg"
              alt=""
              width="700"
              height="468"
              className="s-sambutan__orbit"
              aria-hidden="true"
            />

            <div className="s-sambutan__watermark s-aksara" aria-hidden="true">
              <span>ꦏ</span>
              <span>ꦠꦸꦂ</span>
            </div>

            {guestName && (
              <div className="s-sambutan__guest">
                <span className="s-sambutan__guest-label">Kepada Yth.</span>
                <strong className="s-sambutan__guest-name">{guestName}</strong>
              </div>
            )}

            <p className="s-eyebrow">SAMBUTAN</p>

            <div className="s-sambutan__greeting">
              <p>Bismillahirrohmanirrohim.</p>
              <p>Dengan memohon rahmat dan ridho Allah SWT,</p>
              <p>
                kami bermaksud menyelenggarakan
                <br />
                pernikahan putra-putri kami.
              </p>
              <p>
                Sebagai wujud rasa syukur kepada Bapak/Ibu/Saudara/i yang senantiasa mendukung
                serta mendoakan langkah kami, kami mengundang kehadiran Anda untuk berbagi
                kebahagiaan pada hari istimewa ini.
              </p>
              <p>
                Merupakan suatu kehormatan dan kebahagiaan mendalam apabila Anda berkenan hadir
                serta memberikan doa restu.
              </p>
            </div>

            <div className="s-sambutan__jawa-block">
              <p className="s-sambutan__jawa s-aksara">
                ꦏꦠꦸꦂ ꦥꦚ꧀ꦗꦼꦤꦼꦔꦤꦶꦥꦸꦤ꧀ ꦥꦫ ꦱꦼꦱꦼꦥꦸꦃ꧈ ꦥꦶꦤꦶꦱꦼꦥꦸꦃ꧈ ꦱꦲ ꦥꦫ ꦫꦮꦸꦃ ꦲꦶꦁꦏꦁ ꦢꦲꦠ꧀ ꦏꦶꦤꦸꦂꦩꦠꦤ꧀꧉ ꦲꦮꦶꦠ꧀ ꦱꦏꦶꦁ ꦧꦼꦂꦏꦃ ꦱꦲ ꦫꦃꦩꦠꦶꦥꦸꦤ꧀ ꦒꦸꦱ꧀ꦠꦶ ꦲꦶꦁꦏꦁ ꦩꦲ ꦲꦒꦸꦁ꧈ ꦏꦸꦭ ꦱꦏꦭꦶꦪꦤ꧀ ꦧꦝꦺ ꦔ꧀ꦭꦼꦏ꧀ꦱꦤꦤꦶ ꦥꦮꦂꦠꦺꦴꦱ꧀ ꦱꦸꦕꦶ ꦥꦭꦏꦿꦩ꧉ ꦥꦚꦸꦮꦸꦤ꧀ ꦏꦸꦭ ꦱꦏꦭꦶꦪꦤ꧀꧈ ꦩꦸꦒꦶ ꦒꦸꦱ꧀ꦠꦶ ꦠꦤ꧀ꦱꦃ ꦥꦫꦶꦁ ꦧꦼꦂꦏꦃ꧈ ꦏꦠꦼꦤ꧀ꦠꦽꦩꦤ꧀꧈ ꦱꦲ ꦏꦫꦲꦂꦗꦤ꧀ ꦝꦸꦩꦠꦼꦁ ꦱꦼꦢꦪ ꦭꦩ꧀ꦥꦃ ꦏꦸꦭ ꦱꦏꦭꦶꦪꦤ꧀ ꦲꦶꦁ ꦠꦼꦩ꧀ꦧꦺ ꦧꦸꦫꦶ꧉
              </p>
            </div>
          </div>

          <div className="s-sambutan__collage">
            <div className="s-sambutan__col s-sambutan__col--a">
              <div className="s-collage-card s-collage-card--450">
                <img
                  src="/assets/photos/rez-0256.jpg"
                  alt="Faris & Vita saling bertatap di bangku taman"
                  loading="lazy"
                />
              </div>
              <div className="s-collage-card s-collage-card--380">
                <img
                  src="/assets/photos/rez-1675.jpg"
                  alt="Faris & Vita berlari ceria di padang rumput"
                  style={{ objectPosition: 'center 46%' }}
                  loading="lazy"
                />
              </div>
              <div className="s-collage-card s-collage-card--376">
                <img
                  src="/assets/photos/rez-0889.jpg"
                  alt="Faris & Vita duduk di bawah naungan pohon rimbun"
                  style={{ objectPosition: 'center 62%' }}
                  loading="lazy"
                />
              </div>
            </div>

            <div className="s-sambutan__col s-sambutan__col--b">
              <div className="s-collage-card s-collage-card--450">
                <img
                  src="/assets/photos/rez-1804.jpg"
                  alt="Faris & Vita bermain gelembung sabun di padang rumput"
                  loading="lazy"
                />
              </div>
              <div className="s-collage-card s-collage-card--450">
                <img
                  src="/assets/photos/rez-0817.jpg"
                  alt="Faris & Vita berjalan di jalan setapak pepohonan"
                  loading="lazy"
                />
              </div>
              <div className="s-collage-card s-collage-card--300">
                <img
                  src="/assets/photos/rez-1616.jpg"
                  alt="Faris & Vita bergandengan tangan dari belakang"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SECTION 03: PROFIL MEMPELAI (VITA & FARIS) */}
      <section id="mempelai" className="s-mempelai">
        <div className="s-mempelai__inner">
          {/* Vita */}
          <article className="s-mempelai__person s-mempelai__person--vita">
            <div className="s-mempelai__portrait">
              <img
                src="/assets/photos/rez-1470.jpg"
                alt="Ardina Vita Rika Pratiwi — Potret Utama"
                loading="lazy"
              />
            </div>

            <div className="s-mempelai__bio">
              <p className="s-eyebrow">MEMPELAI WANITA</p>
              <h2 className="s-mempelai__name">Vita</h2>
              <div className="s-mempelai__details">
                <p className="s-mempelai__fullname">Ardina Vita Rika Pratiwi</p>
                <div className="s-mempelai__parents">
                  <p>Putri dari Bapak Hariyanto</p>
                  <p>&amp; Ibu Retno</p>
                </div>
                <span className="s-gold-rule" aria-hidden="true" />
                <p className="s-mempelai__desc">
                  Tumbuh dalam kehangatan keluarga di Sidoarjo, sosok yang penuh perhatian,
                  menyukai ketenangan, perjalanan, serta momen-momen sederhana yang bermakna.
                </p>
              </div>
            </div>

            <div className="s-mempelai__pair">
              <div className="s-mempelai__pair-img">
                <img
                  src="/assets/photos/rez-1474.jpg"
                  alt="Ardina Vita Rika Pratiwi — Potret 1"
                  loading="lazy"
                />
              </div>
              <div className="s-mempelai__pair-img">
                <img
                  src="/assets/photos/rez-1502.jpg"
                  alt="Ardina Vita Rika Pratiwi — Potret 2"
                  loading="lazy"
                />
              </div>
            </div>
          </article>

          {/* Faris */}
          <article className="s-mempelai__person s-mempelai__person--faris">
            <div className="s-mempelai__portrait">
              <img
                src="/assets/photos/rez-1543.jpg"
                alt="Faris Rizqilail — Potret Utama"
                loading="lazy"
              />
            </div>

            <div className="s-mempelai__bio">
              <p className="s-eyebrow">MEMPELAI PRIA</p>
              <h2 className="s-mempelai__name">Faris</h2>
              <div className="s-mempelai__details">
                <p className="s-mempelai__fullname">Faris Rizqilail</p>
                <div className="s-mempelai__parents">
                  <p>Putra kedua dari Bapak Dadang</p>
                  <p>&amp; Ibu Agustin</p>
                </div>
                <span className="s-gold-rule" aria-hidden="true" />
                <p className="s-mempelai__desc">
                  Tumbuh dalam kehangatan keluarga di Surabaya, sosok yang penuh perhitungan,
                  menyukai ketenangan, berbagi kenangan, serta hal-hal kecil yang sederhana.
                </p>
              </div>
            </div>

            <div className="s-mempelai__pair">
              <div className="s-mempelai__pair-img">
                <img
                  src="/assets/photos/rez-1574.jpg"
                  alt="Faris Rizqilail — Potret 1"
                  loading="lazy"
                />
              </div>
              <div className="s-mempelai__pair-img">
                <img
                  src="/assets/photos/rez-1606.jpg"
                  alt="Faris Rizqilail — Potret 2"
                  loading="lazy"
                />
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* 5. SECTION 04: BANNER FOTO + JADWAL & LOKASI ACARA (#0B3D2E) */}
      <section id="jadwal" className="s-acara">
        <div className="s-acara__band">
          <img
            src="/assets/photos/rez-0431.jpg"
            alt="Faris & Vita meniup gelembung sabun bersama"
            loading="lazy"
          />
        </div>

        <div className="s-acara__inner">
          <div className="s-acara__row-tanggal">
            <div className="s-acara__label-group">
              <span className="s-acara__label">Hari &amp; Tanggal</span>
              <span className="s-acara__aksara s-aksara">ꦢꦶꦤ꧀ꦠꦼꦤ꧀ꦭꦤ꧀ꦱꦸꦂꦪ</span>
            </div>
            <div className="s-acara__day">
              <span>Minggu, 10</span>
              <span>Januari 2027</span>
            </div>
          </div>

          <div className="s-acara__row-time">
            <div className="s-acara__label-group">
              <span className="s-acara__label">Akad Nikah</span>
              <span className="s-acara__aksara s-aksara">ꦲꦶꦗꦧ꧀ꦏꦺꦴꦧꦸꦭ꧀</span>
            </div>
            <div className="s-acara__time">08:00 WIB</div>
          </div>

          <div className="s-acara__row-time">
            <div className="s-acara__label-group">
              <span className="s-acara__label">Resepsi Pernikahan</span>
              <span className="s-acara__aksara s-aksara">ꦥꦲꦂꦒꦾꦤ꧀ꦠꦼꦩꦤ꧀ꦠꦺꦤ꧀</span>
            </div>
            <div className="s-acara__time">10.00 - 12.30 WIB</div>
          </div>

          <div className="s-acara__note-wrap">
            <p className="s-acara__note">
              Registrasi tamu dilakukan langsung di pintu utama gedung sebelum acara dimulai.
              Kehadiran tepat waktu dan doa restu Bapak/Ibu/Saudara/i merupakan kebahagiaan
              serta kehormatan besar bagi kami sekeluarga.
            </p>
          </div>

          <div id="lokasi" className="s-acara__lokasi">
            <div className="s-acara__label-group">
              <span className="s-acara__label">Lokasi Acara</span>
              <span className="s-acara__aksara s-aksara">ꦱꦱꦤꦥꦲꦂꦒꦾꦤ꧀</span>
            </div>

            <div className="s-acara__venue-row">
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="s-acara__venue-title"
              >
                <span className="s-acara__venue-text">
                  Bangsal
                  <br />
                  Pancasila
                  <br />
                  Surabaya
                </span>
                <span className="s-acara__venue-ext">
                  <img
                    src="/assets/figma/external-lg.svg"
                    alt="Buka Petunjuk Arah di Google Maps"
                    width="40"
                    height="40"
                  />
                </span>
              </a>

              <div className="s-acara__venue-info">
                <p className="s-acara__address">
                  Jl. Dukuh Kupang XXV No.54, Dukuh Kupang, Kec. Dukuhpakis, Surabaya, Jawa Timur
                </p>
                <div className="s-acara__access">
                  <p>Kampus Universitas Wijaya Kusuma Surabaya (UWKS)</p>
                  <p>Akses sangat mudah melalui Gerbang Tol Satelit / Jl. Mayjen Sungkono Surabaya</p>
                </div>
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="s-acara__maps-link"
                >
                  <span>Petunjuk Arah Google Maps</span>
                  <img
                    src="/assets/figma/external-sm.svg"
                    alt=""
                    width="20"
                    height="20"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. SECTION 05: GALERI KENANGAN (#F4EFE6) */}
      <section id="galeri" className="s-galeri">
        <div className="s-galeri__inner">
          <div className="s-galeri__header">
            <div className="s-galeri__title-group">
              <p className="s-eyebrow">GALERI</p>
              <h2 className="s-galeri__title">Galeri Kenangan</h2>
              <p className="s-galeri__aksara s-aksara">ꦒꦭꦺꦫꦶ ꦏꦼꦤꦔꦤ꧀</p>
            </div>

            <div className="s-galeri__intro">
              <span className="s-gold-rule" aria-hidden="true" />
              <p className="s-galeri__intro-text">
                Sekilas cerita kami dalam bingkai — langkah kecil, tawa, dan sore yang hangat
                sebelum hari bahagia.
              </p>
            </div>
          </div>

          {/* Desktop 5-Row Asymmetric Bento (18 foto) */}
          <div className="s-galeri__grid-desktop">
            <div className="s-galeri__drow s-galeri__drow--1">
              <button
                type="button"
                onClick={() => openGalleryPhoto('rez-1406')}
                className="s-galeri__tile s-galeri__tile--r1-tall"
                aria-label={GALLERY_BY_ID['rez-1406'].alt}
              >
                <img src={GALLERY_BY_ID['rez-1406'].src} alt={GALLERY_BY_ID['rez-1406'].alt} loading="lazy" />
              </button>

              <div className="s-galeri__dstack">
                <button
                  type="button"
                  onClick={() => openGalleryPhoto('rez-1050')}
                  className="s-galeri__tile s-galeri__tile--r1-wide"
                  aria-label={GALLERY_BY_ID['rez-1050'].alt}
                >
                  <img src={GALLERY_BY_ID['rez-1050'].src} alt={GALLERY_BY_ID['rez-1050'].alt} loading="lazy" />
                </button>
                <div className="s-galeri__dpair">
                  <button
                    type="button"
                    onClick={() => openGalleryPhoto('rez-0240')}
                    className="s-galeri__tile s-galeri__tile--r1-sq"
                    aria-label={GALLERY_BY_ID['rez-0240'].alt}
                  >
                    <img src={GALLERY_BY_ID['rez-0240'].src} alt={GALLERY_BY_ID['rez-0240'].alt} loading="lazy" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openGalleryPhoto('rez-0326')}
                    className="s-galeri__tile s-galeri__tile--r1-sq"
                    aria-label={GALLERY_BY_ID['rez-0326'].alt}
                  >
                    <img src={GALLERY_BY_ID['rez-0326'].src} alt={GALLERY_BY_ID['rez-0326'].alt} loading="lazy" />
                  </button>
                </div>
              </div>
            </div>

            <div className="s-galeri__drow s-galeri__drow--2">
              {['rez-0297', 'rez-1213', 'rez-0340'].map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => openGalleryPhoto(id)}
                  className="s-galeri__tile s-galeri__tile--r2"
                  aria-label={GALLERY_BY_ID[id].alt}
                >
                  <img src={GALLERY_BY_ID[id].src} alt={GALLERY_BY_ID[id].alt} loading="lazy" />
                </button>
              ))}
            </div>

            <div className="s-galeri__drow s-galeri__drow--3">
              <div className="s-galeri__dstack">
                <button
                  type="button"
                  onClick={() => openGalleryPhoto('rez-0322')}
                  className="s-galeri__tile s-galeri__tile--240"
                  aria-label={GALLERY_BY_ID['rez-0322'].alt}
                >
                  <img src={GALLERY_BY_ID['rez-0322'].src} alt={GALLERY_BY_ID['rez-0322'].alt} loading="lazy" />
                </button>
                <button
                  type="button"
                  onClick={() => openGalleryPhoto('rez-1836')}
                  className="s-galeri__tile s-galeri__tile--336"
                  aria-label={GALLERY_BY_ID['rez-1836'].alt}
                >
                  <img src={GALLERY_BY_ID['rez-1836'].src} alt={GALLERY_BY_ID['rez-1836'].alt} loading="lazy" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => openGalleryPhoto('rez-1228')}
                className="s-galeri__tile s-galeri__tile--600"
                aria-label={GALLERY_BY_ID['rez-1228'].alt}
              >
                <img src={GALLERY_BY_ID['rez-1228'].src} alt={GALLERY_BY_ID['rez-1228'].alt} loading="lazy" />
              </button>

              <div className="s-galeri__dstack">
                <button
                  type="button"
                  onClick={() => openGalleryPhoto('rez-0401')}
                  className="s-galeri__tile s-galeri__tile--336"
                  aria-label={GALLERY_BY_ID['rez-0401'].alt}
                >
                  <img src={GALLERY_BY_ID['rez-0401'].src} alt={GALLERY_BY_ID['rez-0401'].alt} loading="lazy" />
                </button>
                <button
                  type="button"
                  onClick={() => openGalleryPhoto('rez-0550')}
                  className="s-galeri__tile s-galeri__tile--240"
                  aria-label={GALLERY_BY_ID['rez-0550'].alt}
                >
                  <img src={GALLERY_BY_ID['rez-0550'].src} alt={GALLERY_BY_ID['rez-0550'].alt} loading="lazy" />
                </button>
              </div>
            </div>

            <div className="s-galeri__drow s-galeri__drow--4">
              {['rez-0788', 'rez-1893', 'rez-0669', 'rez-1681'].map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => openGalleryPhoto(id)}
                  className="s-galeri__tile s-galeri__tile--r4"
                  aria-label={GALLERY_BY_ID[id].alt}
                >
                  <img src={GALLERY_BY_ID[id].src} alt={GALLERY_BY_ID[id].alt} loading="lazy" />
                </button>
              ))}
            </div>

            <div className="s-galeri__drow s-galeri__drow--5">
              <button
                type="button"
                onClick={() => openGalleryPhoto('rez-1438')}
                className="s-galeri__tile s-galeri__tile--r5"
                aria-label={GALLERY_BY_ID['rez-1438'].alt}
              >
                <img src={GALLERY_BY_ID['rez-1438'].src} alt={GALLERY_BY_ID['rez-1438'].alt} loading="lazy" />
              </button>
              <button
                type="button"
                onClick={() => openGalleryPhoto('rez-1133')}
                className="s-galeri__tile s-galeri__tile--r5"
                aria-label={GALLERY_BY_ID['rez-1133'].alt}
              >
                <img src={GALLERY_BY_ID['rez-1133'].src} alt={GALLERY_BY_ID['rez-1133'].alt} loading="lazy" />
              </button>
            </div>
          </div>

          {/* Tablet 3-Column Masonry (12 foto) */}
          <div className="s-galeri__grid-tablet">
            {TABLET_GALLERY_COLUMNS.map((col, colIdx) => (
              <div key={`t-col-${colIdx}`} className="s-galeri__mcol">
                {col.map((item) => {
                  const photo = GALLERY_BY_ID[item.id];
                  return (
                    <button
                      key={`t-${colIdx}-${item.id}`}
                      type="button"
                      onClick={() => openGalleryPhoto(item.id)}
                      className="s-galeri__tile"
                      style={{ aspectRatio: `230 / ${item.height}` }}
                      aria-label={photo.alt}
                    >
                      <img src={photo.src} alt={photo.alt} loading="lazy" />
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Mobile 2-Column Masonry (10 foto) */}
          <div className="s-galeri__grid-mobile">
            {MOBILE_GALLERY_COLUMNS.map((col, colIdx) => (
              <div key={`m-col-${colIdx}`} className="s-galeri__mcol">
                {col.map((item) => {
                  const photo = GALLERY_BY_ID[item.id];
                  return (
                    <button
                      key={`m-${colIdx}-${item.id}`}
                      type="button"
                      onClick={() => openGalleryPhoto(item.id)}
                      className="s-galeri__tile"
                      style={{ aspectRatio: `163 / ${item.height}` }}
                      aria-label={photo.alt}
                    >
                      <img src={photo.src} alt={photo.alt} loading="lazy" />
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="s-galeri__footer">
            <p className="s-galeri__footer-caption">
              <span className="s-galeri__count-desktop">18 dari 145 momen · Surabaya</span>
              <span className="s-galeri__count-tablet">12 dari 145 momen · Surabaya</span>
              <span className="s-galeri__count-mobile">10 dari 145 momen · Surabaya</span>
            </p>

            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              className="s-galeri__cta"
            >
              <span className="s-galeri__cta-label">LIHAT SEMUA FOTO</span>
              <span className="s-galeri__cta-divider" aria-hidden="true" />
              <span className="s-galeri__cta-count">{GALLERY_PHOTOS.length}</span>
              <img
                src="/assets/figma/gallery-arrow.svg"
                alt=""
                width="18"
                height="12"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </section>

      {/* 7. SECTION 06: PENUTUP & MATUR NUWUN SANGET (#F4EFE6) */}
      <footer className="s-penutup">
        <div className="s-penutup__inner">
          <div className="s-penutup__wordmark">
            <h2 className="s-penutup__aksara s-aksara">ꦩꦠꦸꦂꦤꦸꦮꦸꦤ꧀ꦱꦔꦼꦠ꧀</h2>
            <p className="s-penutup__caption">MATUR NUWUN SANGET</p>
          </div>

          <div className="s-penutup__thanks-row">
            <div className="s-penutup__photo">
              <img
                src="/assets/photos/rez-0906.jpg"
                alt="Potret Ucapan Terima Kasih Faris & Vita di atas alas piknik"
                loading="lazy"
              />
            </div>

            <div className="s-penutup__thanks">
              <p>
                Terima kasih yang sebesar-besarnya atas doa restu, kebaikan hati, dan dukungan
                tulus yang senantiasa diberikan kepada kami berdua.
              </p>
              <p>
                Merupakan kehormatan dan kebahagiaan besar apabila Bapak/Ibu/Saudara/i berkenan
                hadir pada hari bahagia kami.
              </p>
            </div>
          </div>

          <div className="s-penutup__footer">
            <p className="s-penutup__copyright">© 2027 Faris &amp; Vita.</p>
          </div>
        </div>
      </footer>
        </div>
      </div>

      {/* Lightbox Carousel Galeri Kenangan (tanpa caption teks di bawah foto) */}
      {lightboxIndex !== null && (
        <div
          ref={lightboxRef}
          className="s-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Galeri Foto Faris & Vita"
          onClick={() => setLightboxIndex(null)}
          onTouchStart={handleLightboxTouchStart}
          onTouchEnd={handleLightboxTouchEnd}
        >
          <div className="s-lightbox__inner" onClick={(e) => e.stopPropagation()}>
            <div className="s-lightbox__top">
              <span className="s-lightbox__code">
                {formatCounter(lightboxIndex + 1)} / {formatCounter(GALLERY_PHOTOS.length)}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="s-lightbox__close"
                aria-label="Tutup galeri foto"
              >
                Tutup ✕
              </button>
            </div>

            <div className="s-lightbox__stage">
              <img
                ref={lightboxImgRef}
                src={GALLERY_PHOTOS[lightboxIndex].src}
                alt={GALLERY_PHOTOS[lightboxIndex].alt}
              />
            </div>

            <div className="s-lightbox__controls">
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((prev) => (prev - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length)
                }
                className="s-lightbox__btn"
                aria-label="Foto sebelumnya"
              >
                ‹ Sebelumnya
              </button>
              <button
                type="button"
                onClick={() => setLightboxIndex((prev) => (prev + 1) % GALLERY_PHOTOS.length)}
                className="s-lightbox__btn"
                aria-label="Foto berikutnya"
              >
                Berikutnya ›
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
