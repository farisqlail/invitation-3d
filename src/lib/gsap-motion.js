import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { CustomEase } from 'gsap/CustomEase';
import { SplitText } from 'gsap/SplitText';

let pluginsRegistered = false;

export function ensureGsapPlugins() {
  if (typeof window === 'undefined' || pluginsRegistered) return;
  gsap.registerPlugin(ScrollTrigger, ScrollSmoother, ScrollToPlugin, CustomEase, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (!CustomEase.get('editorial')) {
    CustomEase.create('editorial', '0.22, 1, 0.36, 1');
  }
  pluginsRegistered = true;
}

export function createSmoothScroller({ wrapper, content, onUpdate } = {}) {
  ensureGsapPlugins();
  if (!wrapper || !content) return null;

  const isTouchDevice =
    ScrollTrigger.isTouch === 1 ||
    (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches);

  // Gunakan scroll native compositor di layar sentuh/mobile agar bebas lag
  if (isTouchDevice) {
    return null;
  }

  return ScrollSmoother.create({
    wrapper,
    content,
    smooth: 3.1,
    speed: 0.38,
    ease: 'power2.out',
    smoothTouch: 0,
    effects: false,
    normalizeScroll: false,
    onUpdate,
  });
}

export function scrollToTarget(target, duration = 1.25) {
  if (typeof window === 'undefined') return;
  ensureGsapPlugins();
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;

  if (prefersReduced) {
    el.scrollIntoView({ behavior: 'auto' });
    return;
  }

  const smoother = ScrollSmoother.get();
  if (smoother) {
    smoother.scrollTo(el, true, 'top top');
    return;
  }

  gsap.to(window, {
    duration,
    scrollTo: { y: el, offsetY: 0 },
    ease: 'power3.inOut',
    overwrite: 'auto',
  });
}

function attachReplayTriggers(trigger, onEnterPlay, onResetOffscreen) {
  const state = { active: false, killed: false };

  const enterTrigger = ScrollTrigger.create({
    trigger,
    start: 'top 90%',
    onEnter: () => {
      state.active = true;
      onEnterPlay();
    },
    onEnterBack: () => {
      if (!state.active) {
        state.active = true;
        onEnterPlay();
      }
    },
    onRefresh: (self) => {
      if (self.progress > 0 && !state.active) {
        state.active = true;
        onEnterPlay();
      }
    },
    onKill: () => {
      state.killed = true;
    },
  });

  ScrollTrigger.create({
    trigger,
    start: 'top 100%',
    onLeaveBack: () => {
      state.active = false;
      onResetOffscreen();
    },
  });

  state.enterTrigger = enterTrigger;
  return state;
}

/**
 * GSAP clip-path mask reveal for photos (container + inner img scale),
 * replaying whenever scrolled offscreen below and re-entered from above.
 */
export function maskPhotoOnScroll(target, triggerEl, opts = {}) {
  const elements = gsap.utils.toArray(target);
  elements.forEach((el, idx) => {
    const trigger = triggerEl
      ? typeof triggerEl === 'string'
        ? document.querySelector(triggerEl)
        : triggerEl
      : el;
    if (!el || !trigger) return;

    const innerImg = el.tagName === 'IMG' ? null : el.querySelector('img');
    const delay = (opts.delay ?? 0) + idx * (opts.stagger ?? 0);
    const duration = opts.duration ?? 1.05;

    const tl = gsap.timeline({ paused: true });
    tl.fromTo(
      el,
      {
        clipPath: opts.fromClip ?? 'inset(100% 0% 0% 0%)',
        autoAlpha: 0.01,
        willChange: 'clip-path, opacity',
      },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        autoAlpha: 1,
        duration,
        delay,
        ease: 'editorial',
        clearProps: 'willChange',
      }
    );

    if (innerImg) {
      tl.fromTo(
        innerImg,
        { scale: opts.scaleFrom ?? 1.09, force3D: true, willChange: 'transform' },
        {
          scale: 1,
          force3D: true,
          duration: duration + 0.15,
          delay,
          ease: 'editorial',
          clearProps: 'willChange',
        },
        0
      );
    }

    tl.progress(0);

    attachReplayTriggers(
      trigger,
      () => tl.restart(true),
      () => tl.pause(0)
    );
  });
}

/**
 * Batched GSAP clip-path mask reveal for photo grids (Galeri Kenangan, Archive),
 * replaying smoothly whenever tiles leave the bottom of the viewport and re-enter.
 */
export function maskPhotosBatch(selector, opts = {}) {
  const elements = gsap.utils.toArray(selector);
  if (elements.length === 0) return;

  const setMaskedState = (els) => {
    gsap.set(els, {
      clipPath: opts.fromClip ?? 'inset(100% 0% 0% 0%)',
      autoAlpha: 0.01,
      willChange: 'clip-path, opacity',
    });
    els.forEach((el) => {
      const img = el.tagName === 'IMG' ? el : el.querySelector('img');
      if (img) gsap.set(img, { scale: opts.scaleFrom ?? 1.08 });
    });
  };

  setMaskedState(elements);

  const playBatch = (batch) => {
    gsap.to(batch, {
      clipPath: 'inset(0% 0% 0% 0%)',
      autoAlpha: 1,
      duration: opts.duration ?? 0.95,
      stagger: opts.stagger ?? 0.055,
      ease: 'editorial',
      overwrite: 'auto',
      clearProps: 'willChange',
    });

    const imgs = batch
      .map((el) => (el.tagName === 'IMG' ? el : el.querySelector('img')))
      .filter(Boolean);
    if (imgs.length > 0) {
      gsap.to(imgs, {
        scale: 1,
        force3D: true,
        duration: (opts.duration ?? 0.95) + 0.15,
        stagger: opts.stagger ?? 0.055,
        ease: 'editorial',
        overwrite: 'auto',
      });
    }
  };

  ScrollTrigger.batch(elements, {
    start: opts.start ?? 'top 90%',
    onEnter: playBatch,
    onEnterBack: playBatch,
  });

  ScrollTrigger.batch(elements, {
    start: 'top 100%',
    onLeaveBack: (batch) => {
      gsap.killTweensOf(batch);
      const imgs = batch
        .map((el) => (el.tagName === 'IMG' ? el : el.querySelector('img')))
        .filter(Boolean);
      if (imgs.length > 0) gsap.killTweensOf(imgs);
      setMaskedState(batch);
    },
  });
}

/**
 * GSAP SplitText line-mask reveal for Latin text elements.
 * Replays cleanly when scrolled back up and down again, without clipping descenders or italic swashes.
 */
export function maskTextLinesOnScroll(selector, opts = {}) {
  const elements = gsap.utils.toArray(selector);
  elements.forEach((el, elIdx) => {
    if (!el || !el.textContent?.trim()) return;

    const trigger = opts.trigger
      ? typeof opts.trigger === 'string'
        ? document.querySelector(opts.trigger)
        : opts.trigger
      : el;
    if (!trigger) return;

    let currentTl = null;
    const baseDelay = (opts.delay ?? 0) + elIdx * (opts.groupStagger ?? 0);

    const triggerState = attachReplayTriggers(
      trigger,
      () => currentTl?.restart(true),
      () => currentTl?.pause(0)
    );

    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 's-split-line',
      autoSplit: true,
      onSplit: (self) => {
        if (triggerState.killed || !el.isConnected || !self.lines?.length) return;

        const wasPlaying = currentTl?.isActive() ?? false;
        const prevProgress = currentTl ? currentTl.progress() : 0;
        if (currentTl) currentTl.kill();

        const tl = gsap.timeline({ paused: true });
        tl.fromTo(
          self.lines,
          { yPercent: 115, autoAlpha: 0, force3D: true, willChange: 'transform, opacity' },
          {
            yPercent: 0,
            autoAlpha: 1,
            force3D: true,
            duration: opts.duration ?? 0.85,
            delay: baseDelay,
            stagger: opts.stagger ?? 0.065,
            ease: 'editorial',
            clearProps: 'willChange',
          }
        );

        currentTl = tl;
        const rect = trigger.getBoundingClientRect();
        if (triggerState.active || rect.top < window.innerHeight * 0.9) {
          triggerState.active = true;
          if (wasPlaying && prevProgress > 0 && prevProgress < 1) {
            tl.progress(prevProgress).play();
          } else {
            tl.progress(1);
          }
        } else {
          tl.progress(0);
        }
      },
    });
  });
}

/**
 * GSAP clip-path mask reveal for Aksara Jawa blocks (preserves Javanese ligatures/sandhangan),
 * buttons, links, rules, and single-element surfaces.
 */
export function maskClipOnScroll(target, triggerEl, opts = {}) {
  const elements = gsap.utils.toArray(target);
  elements.forEach((el, idx) => {
    const trigger = triggerEl
      ? typeof triggerEl === 'string'
        ? document.querySelector(triggerEl)
        : triggerEl
      : el;
    if (!el || !trigger) return;

    const delay = (opts.delay ?? 0) + idx * (opts.stagger ?? 0);
    const tl = gsap.timeline({ paused: true });

    if (opts.scaleXOnly) {
      tl.fromTo(
        el,
        { scaleX: 0, transformOrigin: opts.origin ?? 'left center' },
        {
          scaleX: 1,
          duration: opts.duration ?? 0.8,
          delay,
          ease: 'editorial',
        }
      );
    } else {
      tl.fromTo(
        el,
        {
          clipPath: opts.fromClip ?? 'inset(100% -8% -25% -8%)',
          y: opts.y ?? 18,
          autoAlpha: 0.01,
          willChange: 'clip-path, transform, opacity',
        },
        {
          clipPath: opts.toClip ?? 'inset(-25% -8% -25% -8%)',
          y: 0,
          autoAlpha: opts.toAlpha ?? 1,
          duration: opts.duration ?? 0.9,
          delay,
          ease: 'editorial',
          clearProps: 'willChange',
        }
      );
    }

    tl.progress(0);

    attachReplayTriggers(
      trigger,
      () => tl.restart(true),
      () => tl.pause(0)
    );
  });
}

export { gsap, ScrollTrigger, ScrollSmoother, SplitText };
