/**
 * Shernika S S — Portfolio Website Scripts
 * Features:
 * - Intro splash screen with typewriter animation, theme sync, and sessionStorage guard
 * - Site-wide animated bubble background with throttled desktop mouse parallax
 * - Scroll reveal pop-ups, animated timeline line, and stat number counters
 * - Project and Achievement filter chips
 * - Accessible centered detail modal with focus trap and scroll lock
 * - Theme switcher (Light / Dark) with system preference detection and localStorage persistence
 * - Hire Me scroll + focus, local Resume PDF download, and Contact Form delivery to shernika06@gmail.com
 */

function bootstrapPortfolio() {
  initIntroSplash();
  initThemeSwitcher();
  initAmbientAudio();
  initBubbleBackground();
  initStatsMarquee();
  initScrollReveal();
  initStatCounters();
  initProjectFilters();
  initAchievementFilters();
  initDetailModal();
  initHireMeButton();
  initResumeDownload();
  initContactForm();
  initPhotoHandler();
  initNavScrollSpy();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapPortfolio);
} else {
  bootstrapPortfolio();
}

/* ==========================================================================
   0. Intro Splash Screen
   ========================================================================== */
function initIntroSplash() {
  const root = document.documentElement;
  const splash = document.getElementById('intro-splash');
  const typedEl = document.getElementById('splash-typed');
  const splashKey = 'shernika-splash-shown';

  if (!splash || !typedEl) {
    root.classList.remove('splash-active', 'splash-scroll-lock');
    root.classList.add('home-revealed');
    return;
  }

  let alreadyShown = false;
  try {
    alreadyShown = sessionStorage.getItem(splashKey) === 'true';
  } catch (e) { }

  if (alreadyShown || !root.classList.contains('splash-active')) {
    splash.remove();
    root.classList.remove('splash-active', 'splash-scroll-lock');
    root.classList.add('home-revealed');
    return;
  }

  try {
    sessionStorage.setItem(splashKey, 'true');
  } catch (e) { }

  const fullText = 'Welcome to the portfolio of Shernika S S';
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let cleanedUp = false;
  function cleanupSplash() {
    if (cleanedUp) return;
    cleanedUp = true;
    splash.remove();
    root.classList.remove('splash-active', 'splash-scroll-lock');
    root.classList.add('home-revealed', 'has-splash-reveal');
  }

  function startFadeOut(fadeMs) {
    splash.classList.add('is-fading');
    const onTransitionEnd = (e) => {
      if (e.target === splash && e.propertyName === 'opacity') {
        splash.removeEventListener('transitionend', onTransitionEnd);
        cleanupSplash();
      }
    };
    splash.addEventListener('transitionend', onTransitionEnd);
    setTimeout(cleanupSplash, fadeMs + 80);
  }

  if (prefersReducedMotion) {
    typedEl.textContent = fullText;
    splash.classList.add('is-reduced-enter');
    setTimeout(() => startFadeOut(350), 800);
    return;
  }

  const typingDuration = 1500;
  const holdDuration = 500;
  let startTime = null;
  let lastCount = -1;

  function step(timestamp) {
    if (startTime === null) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / typingDuration, 1);
    const charCount = Math.floor(progress * fullText.length);

    if (charCount !== lastCount) {
      typedEl.textContent = fullText.slice(0, charCount);
      lastCount = charCount;
    }

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      typedEl.textContent = fullText;
      setTimeout(() => startFadeOut(500), holdDuration);
    }
  }

  requestAnimationFrame(step);
}

/* ==========================================================================
   1. Theme Switcher
   ========================================================================== */
function initThemeSwitcher() {
  const lightBtn = document.getElementById('theme-light-btn');
  const darkBtn = document.getElementById('theme-dark-btn');
  const root = document.documentElement;
  const storageKey = 'shernika-theme-choice';

  if (!lightBtn || !darkBtn) return;

  const prefersDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function syncRootTheme(theme) {
    root.setAttribute('data-theme', theme);
    root.classList.remove('theme-dark', 'theme-light');
    root.classList.add(theme === 'dark' ? 'theme-dark' : 'theme-light');
  }

  function updateButtons(theme) {
    if (theme === 'dark') {
      darkBtn.setAttribute('aria-pressed', 'true');
      lightBtn.setAttribute('aria-pressed', 'false');
    } else {
      lightBtn.setAttribute('aria-pressed', 'true');
      darkBtn.setAttribute('aria-pressed', 'false');
    }
  }

  function applyTheme(theme, save = true) {
    syncRootTheme(theme);
    updateButtons(theme);
    if (save) {
      try {
        localStorage.setItem(storageKey, theme);
      } catch (e) { }
    }
  }

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(storageKey);
  } catch (e) { }

  if (savedTheme === 'dark' || savedTheme === 'light') {
    applyTheme(savedTheme, false);
  } else {
    const initialTheme = prefersDarkQuery.matches ? 'dark' : 'light';
    syncRootTheme(initialTheme);
    updateButtons(initialTheme);
  }

  lightBtn.addEventListener('click', () => applyTheme('light', true));
  darkBtn.addEventListener('click', () => applyTheme('dark', true));

  prefersDarkQuery.addEventListener('change', (e) => {
    let currentSaved = null;
    try {
      currentSaved = localStorage.getItem(storageKey);
    } catch (err) { }

    if (!currentSaved) {
      const newSysTheme = e.matches ? 'dark' : 'light';
      syncRootTheme(newSysTheme);
      updateButtons(newSysTheme);
    }
  });
}

/* ==========================================================================
   1B. Background Music (80% Volume + On/Off Controls)
   ========================================================================== */
function initAmbientAudio() {
  const onBtn = document.getElementById('audio-on-btn');
  const offBtn = document.getElementById('audio-off-btn');
  const audioEl = document.getElementById('bg-music');
  if (!onBtn || !offBtn || !audioEl) return;

  const storageKey = 'shernika-audio-pref';
  const targetVolume = 0.8; // 80% audible volume
  let isEnabled = false;
  let fadeTimer = null;

  audioEl.volume = targetVolume;

  function updateUI(on) {
    onBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    offBtn.setAttribute('aria-pressed', on ? 'false' : 'true');
  }

  function clearFade() {
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }

  function fadeVolumeTo(target, durationMs, onDone) {
    clearFade();
    const startVol = audioEl.volume;
    const steps = 16;
    const stepMs = Math.max(15, Math.floor(durationMs / steps));
    let step = 0;

    fadeTimer = setInterval(() => {
      step += 1;
      const ratio = Math.min(step / steps, 1);
      audioEl.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * ratio));
      if (ratio >= 1) {
        clearFade();
        if (onDone) onDone();
      }
    }, stepMs);
  }

  async function enableAudio(savePref = true) {
    isEnabled = true;
    updateUI(true);
    if (savePref) {
      try {
        localStorage.setItem(storageKey, 'on');
      } catch (e) { }
    }

    try {
      audioEl.volume = targetVolume;
      await audioEl.play();
    } catch (e) {
      // Browser blocked autoplay until user gesture
    }
  }

  function disableAudio(savePref = true) {
    isEnabled = false;
    updateUI(false);
    if (savePref) {
      try {
        localStorage.setItem(storageKey, 'off');
      } catch (e) { }
    }

    if (!audioEl.paused) {
      fadeVolumeTo(0, 350, () => {
        if (!isEnabled) {
          audioEl.pause();
          audioEl.volume = targetVolume;
        }
      });
    }
  }

  let removeGestureListeners = () => { };

  onBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    removeGestureListeners();
    enableAudio(true);
  });

  offBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    removeGestureListeners();
    disableAudio(true);
  });

  let savedPref = null;
  try {
    savedPref = localStorage.getItem(storageKey);
  } catch (e) { }

  if (savedPref === 'off') {
    updateUI(false);
  } else {
    isEnabled = true;
    updateUI(true);

    const startOnFirstGesture = (e) => {
      if (e.target && e.target.closest && e.target.closest('#audio-off-btn')) {
        removeGestureListeners();
        return;
      }
      if (isEnabled) {
        enableAudio(false);
      }
      removeGestureListeners();
    };

    const events = ['pointerdown', 'keydown', 'touchstart'];
    removeGestureListeners = () => {
      events.forEach((ev) => document.removeEventListener(ev, startOnFirstGesture));
    };
    events.forEach((ev) => document.addEventListener(ev, startOnFirstGesture, { passive: true }));
  }

  document.addEventListener('visibilitychange', () => {
    if (!isEnabled) return;
    if (document.hidden) {
      if (!audioEl.paused) {
        audioEl.pause();
      }
    } else {
      audioEl.volume = targetVolume;
      audioEl.play().catch(() => {});
    }
  });
}

/* ==========================================================================
   2. Site-Wide Animated Bubble Background + Desktop Mouse Parallax
   ========================================================================== */
function initBubbleBackground() {
  const container = document.getElementById('bubble-bg');
  if (!container) return;

  const specs = [
    { x: 6, size: 180, dur: 24, delay: -3, sway: 24, blur: 5, color: 'var(--bubble-gold)', depth: 14 },
    { x: 76, size: 150, dur: 20, delay: -11, sway: -20, blur: 4, color: 'var(--bubble-navy)', depth: 10 },
    { x: 22, size: 88, dur: 17, delay: -6, sway: 18, blur: 3, color: 'var(--bubble-gold)', depth: 18 },
    { x: 62, size: 210, dur: 28, delay: -17, sway: -26, blur: 6, color: 'var(--bubble-navy)', depth: 8 },
    { x: 10, size: 130, dur: 22, delay: -14, sway: 22, blur: 4, color: 'var(--bubble-navy)', depth: 12 },
    { x: 80, size: 165, dur: 25, delay: -8, sway: -18, blur: 5, color: 'var(--bubble-gold)', depth: 15 },
    { x: 44, size: 68, dur: 15, delay: -4, sway: 16, blur: 2, color: 'var(--bubble-gold)', depth: 20 },
    { x: 48, size: 195, dur: 29, delay: -21, sway: 24, blur: 6, color: 'var(--bubble-gold)', depth: 9 },
    { x: 32, size: 108, dur: 19, delay: -12, sway: -18, blur: 3, color: 'var(--bubble-navy)', depth: 16 },
    { x: 70, size: 82, dur: 16, delay: -2, sway: 15, blur: 3, color: 'var(--bubble-gold)', depth: 19 },
    { x: 16, size: 175, dur: 27, delay: -19, sway: -22, blur: 5, color: 'var(--bubble-gold)', depth: 11 },
    { x: 84, size: 58, dur: 14, delay: -9, sway: 14, blur: 2, color: 'var(--bubble-navy)', depth: 22 },
    { x: 5, size: 74, dur: 18, delay: -7, sway: -15, blur: 3, color: 'var(--bubble-gold)', depth: 17 },
    { x: 56, size: 126, dur: 23, delay: -15, sway: 19, blur: 4, color: 'var(--bubble-navy)', depth: 13 },
    { x: 38, size: 142, dur: 26, delay: -23, sway: -21, blur: 4, color: 'var(--bubble-navy)', depth: 12 },
    { x: 68, size: 50, dur: 15, delay: -1, sway: 12, blur: 2, color: 'var(--bubble-gold)', depth: 21 }
  ];

  const wrappers = [];
  const frag = document.createDocumentFragment();

  specs.forEach((b) => {
    const wrap = document.createElement('div');
    wrap.className = 'bubble-parallax';
    wrap.style.setProperty('--bx', `${b.x}%`);
    wrap.style.setProperty('--bsize', `${b.size}px`);
    wrap.dataset.depth = String(b.depth);

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.style.setProperty('--bdur', `${b.dur}s`);
    bubble.style.setProperty('--bdelay', `${b.delay}s`);
    bubble.style.setProperty('--bsway', `${b.sway}px`);
    bubble.style.setProperty('--bblur', `${b.blur}px`);
    bubble.style.setProperty('--bcolor', b.color);

    wrap.appendChild(bubble);
    frag.appendChild(wrap);
    wrappers.push(wrap);
  });

  container.appendChild(frag);

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  if (reducedMotion || !finePointer) return;

  let ticking = false;
  let normX = 0;
  let normY = 0;

  window.addEventListener('mousemove', (e) => {
    normX = (e.clientX / window.innerWidth - 0.5) * 2;
    normY = (e.clientY / window.innerHeight - 0.5) * 2;
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        for (let i = 0; i < wrappers.length; i++) {
          const depth = Number(wrappers[i].dataset.depth) || 12;
          const tx = (normX * depth).toFixed(1);
          const ty = (normY * depth).toFixed(1);
          wrappers[i].style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        }
        ticking = false;
      });
    }
  }, { passive: true });
}

/* ==========================================================================
   2B. Stats Marquee (Right-to-Left, Pause on Hover/Touch)
   ========================================================================== */
function initStatsMarquee() {
  const marquees = document.querySelectorAll('.stats-marquee');
  if (!marquees.length) return;

  marquees.forEach((wrapper) => {
    const grid = wrapper.querySelector('.stats-grid');
    if (!grid) return;

    const originals = Array.from(grid.children);
    originals.forEach((card, idx) => {
      const counter = card.querySelector('.stat-counter');
      if (counter) {
        counter.dataset.statIndex = String(idx);
      }
    });

    originals.forEach((card, idx) => {
      const clone = card.cloneNode(true);
      clone.dataset.clone = 'true';
      clone.setAttribute('aria-hidden', 'true');
      clone.classList.add('is-visible');
      const cloneCounter = clone.querySelector('.stat-counter');
      if (cloneCounter) {
        cloneCounter.dataset.statIndex = String(idx);
        cloneCounter.dataset.isCloneCounter = 'true';
      }
      grid.appendChild(clone);
    });

    grid.classList.add('is-marquee');

    wrapper.addEventListener('pointerdown', () => wrapper.classList.add('is-paused'));
    wrapper.addEventListener('pointerup', () => wrapper.classList.remove('is-paused'));
    wrapper.addEventListener('pointercancel', () => wrapper.classList.remove('is-paused'));
    wrapper.addEventListener('pointerleave', () => wrapper.classList.remove('is-paused'));
  });
}

/* ==========================================================================
   3. Scroll Reveal Pop-ups & Timeline Line
   ========================================================================== */
function initScrollReveal() {
  const staggerGroups = document.querySelectorAll('.reveal-stagger');
  staggerGroups.forEach((group) => {
    const items = group.querySelectorAll('.reveal');
    items.forEach((item, idx) => {
      const delay = Math.min(idx * 0.06, 0.36);
      item.style.setProperty('--reveal-delay', `${delay}s`);
    });
  });

  const revealEls = document.querySelectorAll('.reveal');
  const timeline = document.getElementById('experience-timeline');

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    if (timeline) timeline.classList.add('line-drawn');
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

  revealEls.forEach((el) => observer.observe(el));

  if (timeline) {
    const tlObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          timeline.classList.add('line-drawn');
          obs.unobserve(timeline);
        }
      });
    }, { threshold: 0.08 });
    tlObserver.observe(timeline);
  }
}

/* ==========================================================================
   4. Animated Stat Counters
   ========================================================================== */
function initStatCounters() {
  const counters = document.querySelectorAll('.stat-counter:not([data-is-clone-counter="true"])');
  if (!counters.length) return;

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function syncCounterText(el, text) {
    el.textContent = text;
    const marquee = el.closest('.stats-marquee');
    const idx = el.dataset.statIndex;
    if (marquee && idx !== undefined) {
      const clones = marquee.querySelectorAll(
        `.stat-counter[data-is-clone-counter="true"][data-stat-index="${idx}"]`
      );
      clones.forEach((c) => {
        c.textContent = text;
      });
    }
  }

  function setFinalValue(el) {
    const target = el.dataset.target || '0';
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    syncCounterText(el, `${prefix}${target}${suffix}`);
  }

  function animateCounter(el) {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';

    if (reducedMotion) {
      setFinalValue(el);
      return;
    }

    const targetNum = parseInt(el.dataset.target, 10) || 0;
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duration = Math.min(900 + targetNum * 15, 1400);
    let start = null;

    function tick(ts) {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * targetNum);
      syncCounterText(el, `${prefix}${current}${suffix}`);
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        setFinalValue(el);
      }
    }

    syncCounterText(el, `${prefix}0${suffix}`);
    requestAnimationFrame(tick);
  }

  if (!('IntersectionObserver' in window) || reducedMotion) {
    counters.forEach(setFinalValue);
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  counters.forEach((c) => observer.observe(c));
}

/* ==========================================================================
   5. Project & Achievement Filter Chips
   ========================================================================== */
function initProjectFilters() {
  const buttons = document.querySelectorAll('[data-filter]');
  const cards = document.querySelectorAll('#projects-grid .project-card');
  if (!buttons.length || !cards.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      cards.forEach((card) => {
        const cats = (card.dataset.category || '').split(/\s+/);
        const show = filter === 'all' || cats.includes(filter);
        card.classList.remove('is-filtering-in');
        if (show) {
          card.classList.remove('is-hidden', 'is-filtering-out');
          card.classList.add('is-visible');
          void card.offsetWidth;
          card.classList.add('is-filtering-in');
        } else {
          card.classList.add('is-hidden');
        }
      });
    });
  });
}

function initAchievementFilters() {
  const buttons = document.querySelectorAll('[data-achieve-filter]');
  const sourceList = document.getElementById('achieve-timeline');
  const marqueeWrapper = document.getElementById('milestones-marquee');
  if (!sourceList || !marqueeWrapper) return;

  const sourceRows = Array.from(sourceList.querySelectorAll('.achieve-row'));
  if (!sourceRows.length) return;

  sourceList.classList.add('is-source-hidden');

  function createTrack(items, direction) {
    const track = document.createElement('div');
    track.className = `milestones-track milestones-track--${direction}`;
    const dur = Math.max(items.length * 6, 18);
    track.style.setProperty('--marquee-dur', `${dur}s`);

    items.forEach((item) => {
      const node = item.cloneNode(true);
      node.classList.add('is-visible');
      track.appendChild(node);
    });

    items.forEach((item) => {
      const clone = item.cloneNode(true);
      clone.dataset.clone = 'true';
      clone.setAttribute('aria-hidden', 'true');
      clone.classList.add('is-visible');
      track.appendChild(clone);
    });

    return track;
  }

  function renderMarquee(filter) {
    marqueeWrapper.querySelectorAll('.milestones-track').forEach((t) => t.remove());

    const matching = sourceRows.filter((row) => {
      const cat = row.dataset.achieveCat || '';
      return filter === 'all' || cat === filter;
    });

    if (!matching.length) return;

    if (matching.length >= 4) {
      const mid = Math.ceil(matching.length / 2);
      const row1 = matching.slice(0, mid);
      const row2 = matching.slice(mid);
      marqueeWrapper.appendChild(createTrack(row1, 'rtl'));
      marqueeWrapper.appendChild(createTrack(row2, 'ltr'));
    } else {
      marqueeWrapper.appendChild(createTrack(matching, 'rtl'));
    }
  }

  renderMarquee('all');

  marqueeWrapper.addEventListener('pointerdown', () => marqueeWrapper.classList.add('is-paused'));
  marqueeWrapper.addEventListener('pointerup', () => marqueeWrapper.classList.remove('is-paused'));
  marqueeWrapper.addEventListener('pointercancel', () => marqueeWrapper.classList.remove('is-paused'));
  marqueeWrapper.addEventListener('pointerleave', () => marqueeWrapper.classList.remove('is-paused'));
  marqueeWrapper.addEventListener('touchstart', () => marqueeWrapper.classList.add('is-paused'), { passive: true });
  marqueeWrapper.addEventListener('touchend', () => marqueeWrapper.classList.remove('is-paused'), { passive: true });
  marqueeWrapper.addEventListener('touchcancel', () => marqueeWrapper.classList.remove('is-paused'), { passive: true });

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.achieveFilter;
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderMarquee(filter);
    });
  });
}

/* ==========================================================================
   6. Accessible Modal Pop-Up (Projects & Spotlights)
   ========================================================================== */
const MODAL_DATA = {
  'spot-dream2reality': {
    meta: ['Spotlight', '24 Sep 2026', '1st Prize'],
    title: '1st Prize, Dream2Reality Idea Competition',
    subtitle: 'CSR initiative by Atlas Copco Group, Trident Pneumatics Pvt Ltd & PSG-STEP · Hosted at SXCCE by IIC',
    paragraphs: [
      '23 teams presented at the competition hosted at St. Xavier\'s Catholic College of Engineering by the Institution\'s Innovation Council. Our team won 1st Prize and the winning team was selected for the Regional Level.',
      'Idea & Prototype: A hygienic device that vacuums wet hair and residue from drain strainers and packs it into a biodegradable package, built as a 3D prototype.'
    ],
    bullets: [
      'Team of four: Ariya Sree S, Haris Aniruth, Haris Aswath and Shernika.',
      'Attended the Dream2Reality Idea Validation Workshop prior to the finale.',
      'Built on experience from many earlier hackathons and idea competitions before this win.'
    ],
    chips: ['1st Prize (23 Teams)', 'Regional Level Qualifier', '3D Prototype', 'Idea Validation Workshop'],
    closing: 'Participation Certificate, Appreciation Certificate, 1st Prize. Trust the process.'
  },
  'spot-stem-champion': {
    meta: ['Spotlight', '2026', 'IEEE TryEngineering'],
    title: 'IEEE STEM Champion 2026',
    subtitle: 'Announced at IEEE STEM Summit 2026 · Recognised on SXCCE Official Page',
    paragraphs: [
      'Selected as one of 26 volunteers worldwide out of 147 applications, and one of 3 representatives from SXCCE.',
      'Recognised for pre-university STEM outreach through school visits and hands-on technical activities.'
    ],
    bullets: [
      'Ran the FunZone at IntelliTech 2026 for visiting school students, featuring gesture-controlled games, a computer-vision invisible cloak, and interactive quizzes.',
      'Also recognised by St. Xavier\'s Catholic College of Engineering (SXCCE) on its official page.'
    ],
    chips: ['26 of 147 Worldwide', '1 of 3 from SXCCE', 'Pre-University STEM Outreach', 'IntelliTech 2026 FunZone'],
    closing: ''
  },
  'proj-harvest-zero': {
    meta: ['2026', 'Judged Project', 'AI · Web'],
    title: 'Harvest Zero',
    subtitle: 'My role: Full-stack & multi-role dashboard architecture',
    paragraphs: [
      'AI-powered agricultural supply chain platform designed to reduce post-harvest loss by connecting every stakeholder in the chain.'
    ],
    bullets: [
      'Features five dedicated dashboards: farmer, transport, cold storage, buyer, and admin.',
      'Developed as a judged innovation project addressing real farming and supply-chain coordination challenges.'
    ],
    chips: ['React', 'TypeScript', 'AI', 'Supply Chain'],
    closing: ''
  },
  'proj-bizai': {
    meta: ['2026', 'Hackathon', 'AI · Web'],
    title: 'BizAI (KadaiBot)',
    subtitle: 'My role: Product design & full-stack implementation',
    paragraphs: [
      'Smart shop management platform tailored for kirana store owners and MSMEs, featuring AI-assisted inventory and billing.'
    ],
    bullets: [
      'Presented at the Capestart 24-Hour Hackathon.',
      'Cleared the Preliminary Round and Round 1 at Hackathon 360° 4.0 (international level) and selected for Open Challenge Round 2.'
    ],
    chips: ['AI', 'React', 'Kirana / MSME', 'Hackathon 360° 4.0'],
    closing: ''
  },
  'proj-shadow-network': {
    meta: ['2025–2026', 'Mesh + LoRa', 'IoT'],
    title: 'Emergency Shadow Network',
    subtitle: 'My role: Hybrid Wi-Fi + LoRa mesh architecture & expo presenter',
    paragraphs: [
      'Disaster communication and GPS rescue system built on hybrid Wi-Fi + LoRa mesh nodes to preserve connectivity when cellular towers fail.'
    ],
    bullets: [
      'Submitted at IEEE MOVE-A-THON 2025.',
      'Presented at Project Expo 2K26 (14 Mar 2026), building on an earlier Consideration Award at the first expo.'
    ],
    chips: ['LoRa', 'Wi-Fi Mesh', 'GPS Rescue', 'IoT'],
    closing: ''
  },
  'proj-opportunity-portal': {
    meta: ['2026', 'CapeXtreme Round 2', 'AI · Web'],
    title: 'Student Opportunity Portal',
    subtitle: 'My role: Full-stack developer & finalist team builder',
    paragraphs: [
      'AI-powered unified portal that gathers student hackathons and opportunities in one accessible place.'
    ],
    bullets: [
      'Selected as one of 30 teams out of about 370 at the CapeXtreme 24-hour national hackathon (Round 2).'
    ],
    chips: ['AI', 'Web Scraping', 'React', 'CapeXtreme Round 2'],
    closing: ''
  },
  'proj-drying-assistant': {
    meta: ['2026', 'Arduino Contest', 'IoT'],
    title: 'Smart Clothes Drying Assistant',
    subtitle: 'My role: Embedded sensing & automation prototyping',
    paragraphs: [
      'ESP32-based IoT assistant that monitors conditions and helps decide when and where clothes should dry.'
    ],
    bullets: [
      'Developed as an Arduino contest entry using embedded sensor feedback.'
    ],
    chips: ['ESP32', 'Arduino', 'IoT Sensors'],
    closing: ''
  },
  'proj-assignment-tracker': {
    meta: ['2026', 'FastAPI · React', 'AI · Web'],
    title: 'AI Assignment Tracker',
    subtitle: 'My role: End-to-end backend API & frontend developer',
    paragraphs: [
      'Full-stack academic workflow application pairing a FastAPI backend with a React TypeScript front end and role-based authentication.'
    ],
    bullets: [
      'Supports role-based access control and structured assignment tracking.'
    ],
    chips: ['FastAPI', 'React', 'TypeScript', 'Role-Based Auth'],
    closing: ''
  },
  'proj-sxcce-portal': {
    meta: ['2026', 'Spring Boot', 'Web'],
    title: 'SXCCE Assignment Portal',
    subtitle: 'My role: Java Spring Boot & MySQL authentication developer',
    paragraphs: [
      'Role-based Spring Boot web application for assignment submission and grading, alongside a secure Student and Teacher Authentication System.'
    ],
    bullets: [
      'Built using Java, Spring Boot, Maven, IntelliJ IDEA, MySQL, HTML, CSS, and JavaScript.'
    ],
    chips: ['Java', 'Spring Boot', 'Maven', 'MySQL', 'HTML · CSS · JS'],
    closing: ''
  },
  'proj-neuromorphic': {
    meta: ['2026', 'Seminar', 'AI'],
    title: 'Neuromorphic Computing',
    subtitle: 'My role: Technical researcher & seminar presenter',
    paragraphs: [
      'Part II technical seminar at SXCCE focused on high-speed badminton tracking with event cameras and bridging event-based vision to healthcare applications.'
    ],
    bullets: [
      'Explores low-latency neuromorphic event-camera sensing and cross-domain healthcare applications.'
    ],
    chips: ['Event Cameras', 'Neuromorphic Computing', 'Healthcare'],
    closing: ''
  },
  'proj-aeroguard': {
    meta: ['2026', 'MSME Idea Hackathon 2026', 'IoT · AI · Web'],
    title: 'AeroGuard',
    subtitle: 'My role: System concept, sensor integration & React dashboard design',
    paragraphs: [
      'Biomimetic, propeller-free, bird-inspired autonomous platform for industrial air monitoring and sampling. Currently at the simulation stage.'
    ],
    bullets: [
      'Combines ESP32 microcontrollers, environmental sensors, camera-based navigation, and a React monitoring dashboard.'
    ],
    chips: ['ESP32', 'Environmental Sensors', 'Camera Navigation', 'React Dashboard'],
    closing: ''
  },
  'proj-skillfox': {
    meta: ['2026', 'Campus Elevate Hackathon \'26', 'AI · Web'],
    title: 'SkillFox',
    subtitle: 'My role: Full-stack rapid prototyping & Vercel deployment',
    paragraphs: [
      'AI-based platform that identifies placement skill gaps for students and guides them toward target roles.'
    ],
    bullets: [
      'Full-stack app built and deployed on Vercel in 6 hours during Campus Elevate Hackathon \'26.'
    ],
    chips: ['AI', 'Full-Stack', 'Vercel', '6-Hour Build'],
    closing: ''
  },
  'proj-welcome-back': {
    meta: ['8 Aug 2026', 'Event Web App', 'Web'],
    title: 'IEEE Welcome Back Quiz App',
    subtitle: 'My role: Developer & event organiser',
    paragraphs: [
      'Live event web application built for IEEE Welcome Back 2026 supporting about 200 participants.'
    ],
    bullets: [
      'Handled team registration, quiz flow, real-time result tracking, and live leaderboard.',
      'Built with React, TypeScript, TanStack Start, Tailwind CSS, Supabase, and Vercel.'
    ],
    chips: ['React', 'TypeScript', 'TanStack Start', 'Tailwind CSS', 'Supabase', 'Vercel'],
    closing: ''
  },
  'proj-smart-home': {
    meta: ['2026', 'IEEE SSCS Arduino Proficiency Challenge 2026', 'IoT · AI'],
    title: 'Smart Home Automation',
    subtitle: 'My role: Hardware automation & ML drying estimation',
    paragraphs: [
      'Automated smart-home prototype developed for the IEEE SSCS Arduino Proficiency Challenge 2026.'
    ],
    bullets: [
      'Includes an automatic clothes-drying rack, touch-sensor door and lighting control, and an ML-based drying estimate.'
    ],
    chips: ['Arduino', 'Touch Sensors', 'Machine Learning', 'IoT'],
    closing: ''
  }
};

function initDetailModal() {
  const modal = document.getElementById('detail-modal');
  const closeBtn = document.getElementById('modal-close-btn');
  const metaEl = document.getElementById('modal-meta');
  const titleEl = document.getElementById('modal-title');
  const subtitleEl = document.getElementById('modal-subtitle');
  const imageWrapEl = document.getElementById('modal-image-wrap');
  const imageEl = document.getElementById('modal-image');
  const bodyEl = document.getElementById('modal-body');
  const chipsEl = document.getElementById('modal-chips');
  const closingEl = document.getElementById('modal-closing');
  const root = document.documentElement;

  if (!modal || !closeBtn) return;

  let lastTrigger = null;

  function showModalElement(triggerEl) {
    lastTrigger = triggerEl || document.activeElement;
    modal.hidden = false;
    root.classList.add('modal-open');
    requestAnimationFrame(() => {
      modal.classList.add('is-open');
      closeBtn.focus();
    });
  }

  function openGalleryModal(triggerEl) {
    const src = triggerEl.dataset.lightboxSrc;
    if (!src) return;
    const title = triggerEl.dataset.lightboxTitle || 'Event Photo';
    const caption = triggerEl.dataset.lightboxCaption || '';
    const imgAlt = triggerEl.querySelector('img')?.getAttribute('alt') || title;

    metaEl.innerHTML = '<span class="project-tag">Gallery</span>';
    titleEl.textContent = title;
    subtitleEl.textContent = caption;
    if (imageWrapEl && imageEl) {
      imageEl.src = src;
      imageEl.alt = imgAlt;
      imageWrapEl.hidden = false;
    }
    bodyEl.innerHTML = '';
    chipsEl.innerHTML = '';
    closingEl.textContent = '';

    showModalElement(triggerEl);
  }

  function openModal(id, triggerEl) {
    const data = MODAL_DATA[id];
    if (!data) return;

    if (imageWrapEl && imageEl) {
      imageWrapEl.hidden = true;
      imageEl.removeAttribute('src');
    }

    metaEl.innerHTML = data.meta
      .map((m, i) => `<span class="${i === 0 ? 'project-tag' : 'year-tag'}">${m}</span>`)
      .join('');
    titleEl.textContent = data.title;
    subtitleEl.textContent = data.subtitle;

    bodyEl.innerHTML = '';
    data.paragraphs.forEach((p) => {
      const pEl = document.createElement('p');
      pEl.textContent = p;
      bodyEl.appendChild(pEl);
    });
    if (data.bullets && data.bullets.length) {
      const ul = document.createElement('ul');
      ul.className = 'bullet-list';
      data.bullets.forEach((b) => {
        const li = document.createElement('li');
        li.innerHTML = `<span class="bullet-dot" aria-hidden="true"></span><span></span>`;
        li.querySelector('span:last-child').textContent = b;
        ul.appendChild(li);
      });
      bodyEl.appendChild(ul);
    }

    chipsEl.innerHTML = (data.chips || [])
      .map((c) => `<span class="tech-chip">${c}</span>`)
      .join('');

    closingEl.textContent = data.closing || '';

    showModalElement(triggerEl);
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.classList.remove('is-open');
    root.classList.remove('modal-open');

    const finish = () => {
      modal.hidden = true;
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    };

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      finish();
    } else {
      setTimeout(finish, 240);
    }
  }

  document.addEventListener('click', (e) => {
    const galleryBtn = e.target.closest('.gallery-trigger');
    if (galleryBtn) {
      openGalleryModal(galleryBtn);
      return;
    }

    const detailBtn = e.target.closest('[data-modal-target]');
    if (detailBtn) {
      e.stopPropagation();
      openModal(detailBtn.dataset.modalTarget, detailBtn);
      return;
    }

    const trigger = e.target.closest('.modal-trigger');
    if (trigger && trigger.dataset.modalId) {
      openModal(trigger.dataset.modalId, trigger);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (modal.hidden) {
      const galleryBtn = e.target.closest('.gallery-trigger');
      if (galleryBtn && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        openGalleryModal(galleryBtn);
        return;
      }

      const trigger = e.target.closest('.modal-trigger');
      if (trigger && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        openModal(trigger.dataset.modalId, trigger);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }

    if (e.key === 'Tab') {
      const focusable = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });
}

/* ==========================================================================
   7. Hire Me & Local Resume Download
   ========================================================================== */
function initHireMeButton() {
  const hireBtn = document.getElementById('btn-hire-me');
  const contactSection = document.getElementById('contact');
  const nameInput = document.getElementById('contact-name');

  if (!hireBtn || !contactSection) return;

  hireBtn.addEventListener('click', (e) => {
    e.preventDefault();
    contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (nameInput) {
      setTimeout(() => {
        nameInput.focus({ preventScroll: true });
      }, 450);
    }
  });
}

function initResumeDownload() {
  const resumeBtn = document.getElementById('btn-resume');
  if (!resumeBtn) return;

  resumeBtn.addEventListener('click', async (e) => {
    if (window.location.protocol === 'file:') {
      return;
    }

    e.preventDefault();
    const fileUrl = resumeBtn.getAttribute('href') || 'Shernika_S_S_Resume.pdf';
    const fileName = resumeBtn.getAttribute('download') || 'Shernika_S_S_Resume.pdf';

    try {
      const response = await fetch(fileUrl);
      if (!response.ok) throw new Error('Failed to fetch resume');
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const tempLink = document.createElement('a');
      tempLink.href = blobUrl;
      tempLink.download = fileName;
      document.body.appendChild(tempLink);
      tempLink.click();
      document.body.removeChild(tempLink);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch (err) {
      const fallbackLink = document.createElement('a');
      fallbackLink.href = fileUrl;
      fallbackLink.download = fileName;
      document.body.appendChild(fallbackLink);
      fallbackLink.click();
      document.body.removeChild(fallbackLink);
    }
  });
}

/* ==========================================================================
   8. Contact Form — Send to shernika06@gmail.com (with email app fallback)
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');
  const sendBtn = document.getElementById('send-btn');
  const targetEmail = 'shernika06@gmail.com';

  if (!form || !statusEl || !sendBtn) return;

  let timer = null;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = (document.getElementById('contact-name').value || '').trim();
    const email = (document.getElementById('contact-email').value || '').trim();
    const subject = (document.getElementById('contact-subject').value || '').trim();
    const message = (document.getElementById('contact-message').value || '').trim();

    if (!name || !email || !subject || !message) {
      showStatus('Please fill in all fields before sending.', 'error');
      return;
    }

    const originalBtnHTML = sendBtn.innerHTML;
    sendBtn.disabled = true;
    sendBtn.innerHTML = '<span>Sending...</span>';

    const payloadText =
      `Subject: ${subject}
From: ${name} <${email}>
To: ${targetEmail}

Message:
${message}`;

    let sentDirectly = false;

    if (window.location.protocol !== 'file:') {
      try {
        const res = await fetch(`https://formsubmit.co/ajax/${targetEmail}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            name,
            email,
            subject,
            message,
            _subject: `Portfolio Inquiry: ${subject}`,
            _replyto: email,
            _captcha: 'false',
            _template: 'table'
          })
        });

        if (res.ok) {
          const data = await res.json();
          if (data && (data.success === 'true' || data.success === true)) {
            sentDirectly = true;
          }
        }
      } catch (err) {
        sentDirectly = false;
      }
    }

    sendBtn.disabled = false;

    if (sentDirectly) {
      showStatus(`Message sent to ${targetEmail}! Thank you for reaching out.`, 'success');
      form.reset();
      sendBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        <span>Sent!</span>
      `;
      setTimeout(() => {
        sendBtn.innerHTML = originalBtnHTML;
      }, 2500);
      return;
    }

    sendBtn.innerHTML = originalBtnHTML;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(payloadText);
      } else {
        fallbackCopyText(payloadText);
      }
    } catch (err) {
      fallbackCopyText(payloadText);
    }

    const mailtoBody = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    const mailtoUrl = `mailto:${targetEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailtoBody)}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(targetEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailtoBody)}`;
    window.location.href = mailtoUrl;

    showStatusWithLinks(
      `Ready to send to ${targetEmail} (message copied to clipboard). `,
      gmailUrl,
      mailtoUrl
    );
  });

  function fallbackCopyText(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    let success = false;
    try {
      success = document.execCommand('copy');
    } catch (e) {
      success = false;
    }
    document.body.removeChild(textarea);
    return success;
  }

  function showStatus(msg, type) {
    if (timer) clearTimeout(timer);
    statusEl.textContent = msg;
    statusEl.className = `form-status show ${type}`;
    timer = setTimeout(() => {
      statusEl.className = 'form-status';
    }, 7000);
  }

  function showStatusWithLinks(msg, gmailUrl, mailtoUrl) {
    if (timer) clearTimeout(timer);
    statusEl.textContent = '';
    statusEl.appendChild(document.createTextNode(msg));

    const gmailLink = document.createElement('a');
    gmailLink.href = gmailUrl;
    gmailLink.target = '_blank';
    gmailLink.rel = 'noopener noreferrer';
    gmailLink.textContent = 'Open in Gmail';
    gmailLink.style.color = 'var(--gold)';
    gmailLink.style.fontWeight = '600';
    gmailLink.style.marginRight = '10px';
    statusEl.appendChild(gmailLink);

    const mailLink = document.createElement('a');
    mailLink.href = mailtoUrl;
    mailLink.textContent = 'Open Email App';
    mailLink.style.color = 'var(--gold)';
    mailLink.style.fontWeight = '600';
    statusEl.appendChild(mailLink);

    statusEl.className = 'form-status show success';
    timer = setTimeout(() => {
      statusEl.className = 'form-status';
    }, 12000);
  }
}

/* ==========================================================================
   9. Photo Fallback Handler
   ========================================================================== */
function initPhotoHandler() {
  const img = document.getElementById('profile-img');
  const fallback = document.getElementById('photo-fallback');

  if (!img || !fallback) return;

  img.addEventListener('load', () => {
    img.style.display = 'block';
    fallback.style.display = 'none';
  });

  img.addEventListener('error', () => {
    img.style.display = 'none';
    fallback.style.display = 'flex';
  });

  if (img.complete && img.naturalWidth > 0) {
    img.style.display = 'block';
    fallback.style.display = 'none';
  } else if (img.complete && img.naturalWidth === 0) {
    img.style.display = 'none';
    fallback.style.display = 'flex';
  }
}

/* ==========================================================================
   10. Active Navigation Scroll Spy
   ========================================================================== */
function initNavScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links .nav-item');

  if (!sections.length || !navLinks.length) return;

  const observerOptions = {
    root: null,
    rootMargin: '-80px 0px -60% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          const href = link.getAttribute('href');
          if (href === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach((section) => observer.observe(section));
}
