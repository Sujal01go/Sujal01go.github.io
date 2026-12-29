/**
 * SUJAL KUMAR — Portfolio Interactive Engine
 * White Sketchy Ink-on-Paper (jawadOS) + Liquid Motion & Dot-Matrix (munito.dev)
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initScrollAndNav();
  initStickyNote();
  initLocalClock();
  initWaveParticles();
  initHalftonePhotoPortrait();
  initScrollIlluminatedAbout();
  initJourneyTimeline();
  initProjectFilters();
  initBlogFilters();
  initReaderModal();
  initProjectSpecimens();
  initCommandPalette();
  initDoodleMode();
  initContactControls();
  initVisitorCounter();
  initLiveCodingStats();
});

/* ==========================================================================
   HELPERS & THEME PALETTE
   ========================================================================== */
function getTheme() {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function getPalette() {
  const dark = getTheme() === 'dark';
  return {
    dark,
    ink: dark ? '#f4f4f1' : '#121212',
    muted: dark ? '#a5a5a1' : '#4b5563',
    accent: dark ? '#ff6d3b' : '#ff5a1f',
    accentSoft: dark ? 'rgba(255, 109, 59, 0.22)' : 'rgba(255, 90, 31, 0.13)',
    orange: dark ? '#fb7185' : '#e11d48',
    emerald: dark ? '#34d399' : '#059669',
    emeraldBg: dark ? 'rgba(52, 211, 153, 0.20)' : 'rgba(5, 150, 105, 0.16)',
    rose: dark ? '#fb7185' : '#e11d48',
    roseBg: dark ? 'rgba(251, 113, 133, 0.20)' : 'rgba(225, 29, 72, 0.16)',
    amber: dark ? '#fbbf24' : '#d97706',
    violet: dark ? '#a78bfa' : '#7c3aed',
    grid: dark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(18, 18, 18, 0.12)',
    line: dark ? 'rgba(255, 255, 255, 0.26)' : 'rgba(18, 18, 18, 0.34)',
    surface: dark ? 'rgba(29, 29, 28, 0.94)' : 'rgba(242, 242, 238, 0.94)'
  };
}

let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

function setupDpiCanvas(canvas, width, height) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.floor(width));
  const h = Math.max(1, Math.floor(height));
  if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

function copyText(text, label) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => showToast(`${label} copied: ${text}`))
      .catch(() => fallbackCopy(text, label));
  } else {
    fallbackCopy(text, label);
  }
}

function fallbackCopy(text, label) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(`${label} copied: ${text}`);
  } catch (e) {
    showToast(`${label}: ${text}`);
  }
  document.body.removeChild(ta);
}

/* ==========================================================================
   THEME TOGGLE (Default White Paper ↔ Ink Night)
   ========================================================================== */
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem('sujal-sketch-theme', theme); } catch (e) {}
  const meta = document.getElementById('metaThemeColor');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#121212' : '#ffffff');
  window.dispatchEvent(new CustomEvent('portfolio-theme-change', { detail: theme }));
}

function toggleTheme() {
  const next = getTheme() === 'light' ? 'dark' : 'light';
  setTheme(next);
  showToast(next === 'dark' ? 'Night ink mode' : 'White paper mode');
}

function initThemeToggle() {
  document.getElementById('themeToggleBtn')?.addEventListener('click', toggleTheme);
  document.getElementById('dockThemeBtn')?.addEventListener('click', toggleTheme);
}

/* ==========================================================================
   SCROLL PROGRESS, MENU BAR & SCROLLSPY
   ========================================================================== */
function initScrollAndNav() {
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgressBar');
  const collapseBtn = document.getElementById('navCollapseBtn');
  const mobileNav = document.getElementById('mobileNav');
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"], .mobile-nav-grid a[href^="#"], .floating-dock a[href^="#"]'));

  function closeDrawer() {
    mobileNav?.classList.remove('open');
    collapseBtn?.setAttribute('aria-expanded', 'false');
    if (collapseBtn) {
      collapseBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="8" x2="20" y2="8"/><line x1="4" y1="16" x2="20" y2="16"/></svg>`;
    }
  }

  collapseBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = mobileNav.classList.toggle('open');
    collapseBtn.setAttribute('aria-expanded', String(isOpen));
    collapseBtn.innerHTML = isOpen
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="8" x2="20" y2="8"/><line x1="4" y1="16" x2="20" y2="16"/></svg>`;
  });

  mobileNav?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeDrawer));
  document.addEventListener('click', (e) => {
    if (mobileNav?.classList.contains('open') && !mobileNav.contains(e.target) && !collapseBtn?.contains(e.target)) {
      closeDrawer();
    }
  });

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progressBar) progressBar.style.width = `${Math.min(100, (y / maxScroll) * 100).toFixed(2)}%`;
      if (header) header.classList.toggle('is-scrolled', y > 110);

      let activeId = 'home';
      const probe = y + 190;
      for (const s of sections) {
        const top = s.getBoundingClientRect().top + y;
        if (probe >= top) activeId = s.id;
      }
      if (y + window.innerHeight >= document.documentElement.scrollHeight - 40) activeId = 'contact';

      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${activeId}`));
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ==========================================================================
   STICKY NOTE & IST CLOCK
   ========================================================================== */
function initStickyNote() {
  const note = document.getElementById('heroStickyNote');
  if (!note) return;
  try {
    if (sessionStorage.getItem('sujal-sticky-sketch') === '1') note.classList.add('is-dismissed');
  } catch (e) {}

  document.getElementById('dismissStickyBtn')?.addEventListener('click', () => {
    note.classList.add('is-dismissed');
    try { sessionStorage.setItem('sujal-sticky-sketch', '1'); } catch (e) {}
  });
  document.getElementById('stickyDrawBtn')?.addEventListener('click', () => window.toggleDoodleMode?.(true));
  document.getElementById('stickyCmdBtn')?.addEventListener('click', () => window.openCommandPalette?.());
}

function initLocalClock() {
  const heroClock = document.getElementById('heroLocalTime');
  const menuClock = document.getElementById('menuClock');
  const footerClock = document.getElementById('footerLocalTime');

  function tick() {
    try {
      const now = new Date();
      const shortT = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
      const fullT = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now);
      if (heroClock) heroClock.textContent = `${shortT} IST`;
      if (menuClock) menuClock.textContent = `${shortT} IST`;
      if (footerClock) footerClock.textContent = `${fullT} IST`;
    } catch (e) {}
  }
  tick();
  setInterval(tick, 1000);
}

/* ==========================================================================
   WAVE HORIZON PARTICLES (munito.dev signature)
   ========================================================================== */
function initWaveParticles() {
  const canvas = document.getElementById('waveParticlesTop');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let dots = [], w = 0, h = 0;
  function seed() {
    const r = canvas.parentElement.getBoundingClientRect();
    w = r.width || window.innerWidth;
    h = r.height || 90;
    setupDpiCanvas(canvas, w, h);
    const n = Math.min(44, Math.max(16, Math.floor(w / 34)));
    dots = Array.from({ length: n }, () => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.78,
      r: 1.2 + Math.random() * 1.9,
      speed: 0.14 + Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2
    }));
  }
  seed();
  window.addEventListener('resize', seed);

  function frame(ts) {
    const ctx = canvas.getContext('2d');
    const p = getPalette();
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      d.x += d.speed;
      if (d.x > w + 5) d.x = -5;
      const py = d.y + Math.sin(ts * 0.0014 + d.phase) * 4;
      ctx.globalAlpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(ts * 0.002 + d.phase));
      ctx.fillStyle = d.phase > 3.1 ? p.accent : p.ink;
      ctx.beginPath();
      ctx.arc(d.x, py, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ==========================================================================
   ANIMATED HALFTONE DOT-MATRIX PORTRAIT (sampled from custom avatar)
   Features:
    - Real cobalt-blue circle wash + ink halftone color fidelity
    - Continuous breathing diagonal wave ripple across all dots
    - Soft plotter scanline sweep gliding top-to-bottom
    - Subtle sparkling cobalt dots
    - Magnetic spring cursor/touch displacement & cobalt glow
    - Smooth click/hover flip to full illustrated avatar
   ========================================================================== */
function initHalftonePhotoPortrait() {
  const card = document.getElementById('portraitToggleCard');
  const canvas = document.getElementById('halftoneCanvas');
  const photo = document.getElementById('matrixRealPhoto');
  const label = document.getElementById('portraitModeLabel');
  if (!card || !canvas || !photo) return;

  const flipBtn = document.getElementById('flipPortraitBtn');
  let showingAvatar = false;

  function togglePortraitMode() {
    showingAvatar = !showingAvatar;
    card.classList.toggle('show-photo', showingAvatar);
    if (label) label.textContent = showingAvatar ? 'avatar.live' : 'halftone.live';
    if (!showingAvatar) startLoop();
  }

  card.addEventListener('click', togglePortraitMode);
  flipBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePortraitMode();
  });
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePortraitMode(); }
  });

  const ptr = { x: -999, y: -999, active: false };
  let dots = [], cw = 296, ch = 296;
  let rafId = null, isVisible = true;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function sampleAvatar() {
    if (!photo.complete || !photo.naturalWidth) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    cw = rect.width || 296;
    ch = rect.height || 296;
    setupDpiCanvas(canvas, cw, ch);

    const cols = 44;
    const cell = cw / cols;
    const rows = Math.round(ch / cell);

    const off = document.createElement('canvas');
    off.width = cols;
    off.height = rows;
    const octx = off.getContext('2d');
    octx.drawImage(photo, 0, 0, cols, rows);

    try {
      const data = octx.getImageData(0, 0, cols, rows).data;
      dots = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = (r * cols + c) * 4;
          const R = data[i], G = data[i + 1], B = data[i + 2];
          const lum = (0.299 * R + 0.587 * G + 0.114 * B) / 255;
          const isAccentPin = (R - B > 38 && R - G > 16);
          const darkness = Math.min(1, Math.max(0, 1 - Math.pow(lum, 0.9)));
          if (darkness < 0.08 && !isAccentPin) continue;
          dots.push({
            x: c * cell + cell / 2,
            y: r * cell + cell / 2,
            rNorm: r / rows,
            cNorm: c / cols,
            darkness: isAccentPin ? Math.max(darkness, 0.62) : darkness,
            isAccent: isAccentPin,
            maxR: cell * 0.45,
            phase: (r * 0.24) + (c * 0.19) + (Math.random() * 0.4),
            twinkle: Math.random() * Math.PI * 2
          });
        }
      }
      renderFrame(performance.now());
    } catch (e) {
      card.classList.add('show-photo');
    }
  }

  function renderFrame(ts) {
    const ctx = canvas.getContext('2d');
    const p = getPalette();
    const t = ts * 0.001;
    ctx.clearRect(0, 0, cw, ch);

    // Subtle plotter scanline sweeping smoothly top-to-bottom
    const scanY = ((t * 0.22) % 1.35 - 0.15) * ch;
    const scanGrad = ctx.createLinearGradient(0, scanY - 26, 0, scanY + 26);
    scanGrad.addColorStop(0, 'rgba(255, 90, 31, 0)');
    scanGrad.addColorStop(0.5, p.dark ? 'rgba(255, 109, 59, 0.20)' : 'rgba(255, 90, 31, 0.14)');
    scanGrad.addColorStop(1, 'rgba(255, 90, 31, 0)');
    ctx.fillStyle = scanGrad;
    ctx.fillRect(0, scanY - 26, cw, 52);

    // Crisp drifting scan hairline
    ctx.strokeStyle = p.accent;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, scanY);
    ctx.lineTo(cw, scanY);
    ctx.stroke();
    ctx.globalAlpha = 1;

    for (const d of dots) {
      // Diagonal breathing ripple wave
      const wave = prefersReduced ? 0 : Math.sin(t * 2.2 - d.phase) * 0.18;
      // Gentle sparkle pulse on cobalt dots
      const sparkle = d.isAccent && !prefersReduced ? Math.sin(t * 3.1 + d.twinkle) * 0.16 : 0;
      // Distance to scanline boost
      const scanDist = Math.abs(d.y - scanY);
      const scanBoost = !prefersReduced && scanDist < 28 ? (1 - scanDist / 28) * 0.42 : 0;

      // Magnetic cursor repulsion + swell
      let ox = 0, oy = 0, ptrBoost = 0;
      if (ptr.active) {
        const dx = d.x - ptr.x;
        const dy = d.y - ptr.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 68 && dist > 0.1) {
          const pull = 1 - dist / 68;
          ox = (dx / dist) * pull * 5.2;
          oy = (dy / dist) * pull * 5.2;
          ptrBoost = pull * 0.55;
        }
      }

      const baseScale = d.darkness * (1 + wave + sparkle);
      const rad = Math.max(0.55, d.maxR * Math.min(1.22, baseScale + scanBoost * 0.45 + ptrBoost * 0.45));

      ctx.beginPath();
      ctx.arc(d.x + ox, d.y + oy, rad, 0, Math.PI * 2);

      if (ptrBoost > 0.22 || scanBoost > 0.22 || d.isAccent) {
        ctx.fillStyle = p.accent;
        ctx.globalAlpha = d.isAccent ? 0.92 : 0.92;
      } else {
        ctx.fillStyle = p.ink;
        ctx.globalAlpha = 0.88;
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function loop(ts) {
    if (!isVisible || showingAvatar) {
      rafId = null;
      return;
    }
    renderFrame(ts);
    rafId = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (prefersReduced || rafId !== null || !isVisible || showingAvatar) return;
    rafId = requestAnimationFrame(loop);
  }

  if (photo.complete && photo.naturalWidth) {
    sampleAvatar();
    startLoop();
  }
  photo.addEventListener('load', () => {
    sampleAvatar();
    startLoop();
  });

  window.addEventListener('portfolio-theme-change', () => renderFrame(performance.now()));
  if ('ResizeObserver' in window) new ResizeObserver(() => { sampleAvatar(); }).observe(canvas.parentElement);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
      if (isVisible) startLoop();
    }, { threshold: 0.05 }).observe(card);
  }

  card.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    ptr.x = e.clientX - r.left;
    ptr.y = e.clientY - r.top;
    ptr.active = true;
    startLoop();
  });
  card.addEventListener('pointerleave', () => {
    ptr.active = false;
    ptr.x = -999; ptr.y = -999;
  });

  card.addEventListener('click', () => {
    if (!showingAvatar) startLoop();
  });
}

/* ==========================================================================
   SCROLL-ILLUMINATED ABOUT PROSE
   ========================================================================== */
function initScrollIlluminatedAbout() {
  const paras = Array.from(document.querySelectorAll('#editorialAbout .editorial-p'));
  if (!paras.length) return;
  function update() {
    const mid = window.innerHeight * 0.66;
    paras.forEach((p, idx) => p.classList.toggle('is-lit', idx === 0 || p.getBoundingClientRect().top < mid));
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ==========================================================================
   JOURNEY TIMELINE
   ========================================================================== */
const journeyChapters = [
  {
    num: '2025', unit: 'chapter 01', file: 'notes/2025-foundations.md',
    kicker: 'NIT Jalandhar · Foundations',
    title: 'Started B.Tech in Mathematics & Computing',
    body: 'Joined NIT Jalandhar, built strong mathematical roots (Linear Algebra, Discrete Math, Probability), started C++ STL & LeetCode problem solving, and earned a 9.02 CGPA (top 10% of the batch).',
    tags: ['C++ STL', 'Python', '9.02 CGPA', 'Discrete Math']
  },
  {
    num: "Jan '26", unit: 'chapter 02', file: 'notes/2026-01-flutter.md',
    kicker: 'Mobile Engineering · First Major App',
    title: 'Shipped Sanjeevani & AstroTrack in Flutter',
    body: 'Built Sanjeevani (cross-platform herbal wellness app with Firebase Auth, Firestore & Material 3) and AstroTrack (offline-first star tracker using Hipparcos J2000 spherical trigonometry).',
    tags: ['Flutter', 'Dart', 'Firebase', 'Material 3']
  },
  {
    num: "May '26", unit: 'chapter 03', file: 'notes/2026-05-opensource.md',
    kicker: 'Open Source & Hackathons',
    title: 'GSSoC Contributor & Multi-Agent AI Builder',
    body: 'Contributed to open-source repos in GirlScript Summer of Code, ranked Top 10 nationwide at the BIS Innovation Hackathon, and built a LangGraph multi-agent dev team for Flip the Switch.',
    tags: ['GSSoC', 'LangGraph', 'BIS Top 10', 'Git Workflows']
  },
  {
    num: "Sep '26", unit: 'chapter 04', file: 'notes/2026-09-rag.md',
    kicker: 'Applied AI & Cloud Pipelines',
    title: 'Financial RAG Engine & ISRO IIRS Certification',
    body: 'Built an end-to-end SEC 10-K/10-Q intelligence platform using PyMuPDF4LLM, Azure AI Search hybrid retrieval, GPT-4o extraction, PostgreSQL & FastAPI — alongside ISRO IIRS AI/ML training.',
    tags: ['FastAPI', 'Azure OpenAI', 'PostgreSQL', 'ISRO IIRS']
  },
  {
    num: 'Now →', unit: 'chapter 05', file: 'notes/now-systems.md',
    kicker: 'Campus Node · Systems Programming',
    title: 'Exchange Matching Engine & Deloitte Cyber Sim',
    body: 'Building Campus Node event software at NITJ, developing a modern C++ L3 order-book matching engine (FIFO), completing Deloitte Cyber Simulation, and seeking Summer 2027 internships.',
    tags: ['C++ Systems', 'Campus Node', 'Deloitte Sim', 'Summer 2027']
  }
];

function initJourneyTimeline() {
  const tabs = Array.from(document.querySelectorAll('.timeline-tab'));
  const fill = document.getElementById('timelineTrackFill');
  const panel = document.getElementById('timelinePanel');
  if (!tabs.length || !panel) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const idx = parseInt(tab.getAttribute('data-step'), 10);
      const ch = journeyChapters[idx];
      if (!ch) return;

      tabs.forEach((t, i) => {
        t.classList.toggle('active', i === idx);
        t.classList.toggle('is-past', i < idx);
        t.setAttribute('aria-selected', String(i === idx));
      });
      if (fill) fill.style.width = `${(idx / (tabs.length - 1)) * 100}%`;

      panel.classList.add('is-switching');
      setTimeout(() => {
        document.getElementById('tlFileTitle').textContent = ch.file;
        document.getElementById('tlNumber').textContent = ch.num;
        document.getElementById('tlUnit').textContent = ch.unit;
        document.getElementById('tlKicker').textContent = ch.kicker;
        document.getElementById('tlTitle').textContent = ch.title;
        document.getElementById('tlBody').textContent = ch.body;
        document.getElementById('tlTags').innerHTML = ch.tags.map(t => `<span class="mono-tag">${t}</span>`).join('');
        panel.classList.remove('is-switching');
      }, 140);
    });
  });
}

/* ==========================================================================
   PROJECT & BLOG FILTERS
   ========================================================================== */
function initProjectFilters() {
  const btns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');
  const moreWrap = document.getElementById('projectsMoreWrap');
  const moreBtn = document.getElementById('toggleMoreProjectsBtn');
  let expanded = false;
  let activeFilter = 'all';

  function applyVisibility() {
    cards.forEach(card => {
      const cats = card.getAttribute('data-category') || '';
      const isExtra = card.hasAttribute('data-extra-project');
      const matchesFilter = activeFilter === 'all' || cats.includes(activeFilter);
      card.classList.toggle('is-hidden', !matchesFilter);
      card.classList.toggle('is-collapsed', activeFilter === 'all' && isExtra && !expanded);
    });

    if (moreWrap && moreBtn) {
      moreWrap.hidden = activeFilter !== 'all';
      moreBtn.setAttribute('aria-expanded', String(expanded));
      moreBtn.textContent = expanded ? 'Show Less ↑' : 'Show 2 More Projects ↓';
    }
  }

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.getAttribute('data-filter');
      applyVisibility();
    });
  });

  moreBtn?.addEventListener('click', () => {
    expanded = !expanded;
    applyVisibility();
    if (expanded) {
      // Ensure newly revealed simulation canvases start smoothly
      cards.forEach(card => {
        if (card.hasAttribute('data-extra-project')) {
          const canvas = card.querySelector('.project-specimen-canvas');
          if (canvas) startSpecimen(canvas);
        }
      });
    }
  });

  applyVisibility();
}

function initBlogFilters() {
  const btns = document.querySelectorAll('.blog-filter-btn');
  const rows = document.querySelectorAll('.blog-row');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.getAttribute('data-blog-filter');
      rows.forEach(r => r.classList.toggle('is-hidden', f !== 'all' && r.getAttribute('data-blog-cat') !== f));
    });
  });
}

/* ==========================================================================
   DATABASES: PROJECTS + BLOG ARTICLES
   ========================================================================== */
const projectKeys = ['investintel', 'matching_engine', 'sanjeevani', 'astrotrack', 'multiagent', 'aditya'];

const projectDatabase = {
  investintel: {
    title: 'Financial Intelligence & RAG Engine',
    category: 'AI / Backend Engineering',
    status: 'Resume Core · 2026',
    phases: '6 of 6 phases closed',
    github: 'https://github.com/Sujal01go/AI-Invester-intelligence-platform',
    overview: 'Converts SEC 10-K/10-Q corporate disclosures into structured Markdown, builds hybrid keyword + vector indexes in Azure AI Search, and extracts quantitative KPIs into PostgreSQL using FastAPI and GPT-4o.',
    technologies: ['Python', 'FastAPI', 'Azure OpenAI', 'Azure AI Search', 'PostgreSQL', 'Docker', 'PyMuPDF4LLM', 'GPT-4o'],
    keyFeatures: [
      'PyMuPDF4LLM PDF-to-Markdown ingestion preserving financial tables and disclosure headings.',
      'Hybrid BM25 keyword + vector retrieval via Azure AI Search for grounded evidence.',
      'Automated extraction of revenue, net income, cash flow & risk factors into PostgreSQL.',
      'FastAPI REST endpoints for fiscal-year scoping and cross-company analysis.'
    ],
    architecture: '10-K/10-Q PDFs → PyMuPDF4LLM → Azure AI Search (Hybrid) → GPT-4o → PostgreSQL → FastAPI'
  },
  matching_engine: {
    title: 'Exchange Matching Engine',
    category: 'C++ / Systems Programming',
    status: 'Resume Core · WIP',
    phases: '3 of 6 phases closed',
    github: 'https://github.com/Sujal01go',
    overview: 'Modern C++ simulation of core financial exchange operations: order intake, L3 order-book management, price-time priority (FIFO) matching, and trade execution.',
    technologies: ['C++', 'STL', 'L3 Order Book', 'Price-Time Priority', 'CMake'],
    keyFeatures: [
      'L3 order book supporting buy/sell limit and market order management.',
      'Price-time priority (FIFO) matching core and deterministic execution paths.',
      'Cache-conscious data structures exploring object lifetime & memory layout trade-offs.',
      'Honest build log: latency figures omitted until properly benchmarked.'
    ],
    architecture: 'Order Intake → FIFO Matching Core → Cache-Conscious Book → Execution Dispatcher'
  },
  sanjeevani: {
    title: 'Sanjeevani — Herbal Wellness App',
    category: 'Mobile App / Healthcare',
    status: 'Resume Core · Jan–Feb 2026',
    phases: '5 of 5 phases closed',
    github: 'https://github.com/Sujal01go/sanjeevani',
    overview: 'Cross-platform Flutter wellness app with symptom-based herb recommendations, Firebase Auth, user profiles, and cart workflows across Android, iOS, and Web.',
    technologies: ['Flutter', 'Dart', 'Firebase Auth', 'Cloud Firestore', 'Material Design 3'],
    keyFeatures: [
      'Single-codebase delivery across Android, iOS, and Web via Flutter & Dart.',
      'Symptom-to-herb recommendation engine matching user needs to medicinal plants.',
      'Firebase Authentication & Cloud Firestore powering profiles and cart flows.'
    ],
    architecture: 'Flutter Material 3 UI → Symptom Matching → Firebase Auth & Firestore → Cart Flow'
  },
  astrotrack: {
    title: 'AstroTrack — Star Tracker Engine',
    category: 'Applied Math / Mobile',
    status: 'Offline First',
    phases: '5 of 5 phases closed',
    github: 'https://github.com/Sujal01go/star-tracker',
    overview: 'Offline-first mobile astronomy app built with Flutter and Dart converting Hipparcos J2000 coordinates into local horizontal Alt/Az positions via spherical trigonometry and AR sensors.',
    technologies: ['Flutter', 'Dart', 'Hipparcos Catalogue', 'Spherical Trig', 'AR Sensors'],
    keyFeatures: [
      'Real-time J2000.0 RA/Dec to local Altitude & Azimuth transformation.',
      'Local Sidereal Time (LST) & GMST calculations running completely offline.',
      'Device sensor fusion aligning stars with the physical night sky.'
    ],
    architecture: 'Hipparcos Catalog → Spherical Coord Transform → Sensor Fusion → Canvas Renderer'
  },
  multiagent: {
    title: 'Multi-Agent Engineering Team',
    category: 'AI Multi-Agent Systems',
    status: 'Flip the Switch Hackathon',
    phases: '4 of 4 phases closed',
    github: 'https://github.com/Sujal01go/switch-hackathon',
    overview: 'Autonomous developer collective (Planner, Coder, Reviewer, QA) coordinating over Telegram via Switch protocol, orchestrated with LangGraph state machines and SQLite checkpointers.',
    technologies: ['Python', 'LangGraph', 'Switch Protocol', 'Telegram Bot API', 'SQLite'],
    keyFeatures: [
      'Role-specialized Planner, Senior Coder, Reviewer, and QA agents.',
      'Deterministic turn-taking and state transitions with LangGraph StateGraph.',
      'Persistent checkpointing backed by SQLite.'
    ],
    architecture: 'Telegram → Switch Gateway → LangGraph State Machine → Worker Agents → Output Diff'
  },
  aditya: {
    title: 'Aditya-L1 Solar Flare Forecasting',
    category: 'ML Research / Space Science',
    status: 'Research Interest',
    phases: '2 of 5 phases closed',
    github: 'https://github.com/Sujal01go',
    overview: 'Deep learning research exploring solar flare nowcasting using multi-spectral X-ray time-series observations from ISRO’s Aditya-L1 observatory (SoLEXS & HEL1OS).',
    technologies: ['Python', 'Time-Series', 'Transformers', 'ISRO Datasets'],
    keyFeatures: [
      'Multi-instrument X-ray flux waveform alignment.',
      'Temporal self-attention Transformer studying pre-flare flux patterns.'
    ],
    architecture: 'ISRO Telemetry → Waveform Alignment → Temporal Transformer → Flare Probability'
  }
};

const blogKeys = ['rag-sec', 'cpp-orderbook', 'astrotrack-math', 'first-year-lessons'];

const blogDatabase = {
  'rag-sec': {
    title: 'Building a Hybrid RAG Pipeline for SEC 10-K Filings',
    date: 'Nov 2026',
    readTime: '5 min read',
    tag: 'AI / Backend',
    body: `
      <p>When I started building the <strong>Financial Intelligence &amp; RAG Engine</strong>, my biggest surprise wasn't the LLM prompt — it was how badly standard PDF parsers destroy financial tables. Columns collapse, footnote numbers drift onto the wrong rows, and suddenly your model confuses <em>Operating Cash Flow</em> with <em>Net Income</em>.</p>
      <h4>1. Structure-preserving ingestion</h4>
      <p>Switching to <code>PyMuPDF4LLM</code> turned multi-column 10-K pages into clean Markdown tables with headings intact. Chunking around section headers instead of blind fixed character counts kept disclosure context together.</p>
      <h4>2. Why hybrid search beats pure vector search</h4>
      <p>Exact financial terms like <code>"ASC 606"</code> or <code>"Q4 FY25"</code> sometimes lose to semantic neighbours in pure embedding search. Pairing BM25 keyword scoring with dense vector similarity inside Azure AI Search gave far sharper evidence chunks.</p>
      <pre>PDF (10-K / 10-Q)
  → PyMuPDF4LLM (Markdown + tables)
  → Azure AI Search (BM25 + vector hybrid)
  → GPT-4o structured KPI extraction
  → PostgreSQL (reliable analytical queries)</pre>
      <h4>3. Separate retrieval from analytics</h4>
      <p>Letting PostgreSQL store normalized KPIs while Azure AI Search handles messy narrative citations kept both sides honest: structured SQL answers stay deterministic, and prose answers stay grounded in retrieved excerpts.</p>
    `
  },
  'cpp-orderbook': {
    title: "Why I'm Building an L3 Order Book in Modern C++",
    date: 'Oct 2026',
    readTime: '4 min read',
    tag: 'Systems',
    body: `
      <p>Most student projects sit high above the hardware behind HTTP frameworks. I wanted one project where every design choice — container layout, object lifetime, allocation pattern — actually mattered. So I started building an <strong>L3 Exchange Matching Engine</strong> in C++.</p>
      <h4>What makes L3 interesting?</h4>
      <p>Unlike aggregated top-of-book feeds, an L3 order book tracks every individual resting order at each price level in strict <strong>price-time priority (FIFO)</strong>. Cancelling an order in the middle of a queue quickly while keeping matching fast forces you to think carefully about data structures.</p>
      <h4>Honest progress over fake numbers</h4>
      <p>You'll notice I marked this project <strong>50% (3 of 6 phases)</strong> and deliberately left out latency numbers. Publishing "50ns matching" without proper warmup, pinned threads, and realistic order-flow replay doesn't prove engineering rigor — benchmarking properly comes once the core invariants and tests are locked down.</p>
    `
  },
  'astrotrack-math': {
    title: 'Offline Spherical Trigonometry in Flutter (AstroTrack)',
    date: 'Aug 2026',
    readTime: '4 min read',
    tag: 'Mobile / Math',
    body: `
      <p>As a Mathematics &amp; Computing student, I love projects where classroom math directly lights up a phone screen. <strong>AstroTrack</strong> turns raw star-catalog coordinates from the Hipparcos dataset into a live, offline night-sky map using Flutter &amp; Dart.</p>
      <h4>From celestial sphere to your backyard</h4>
      <p>Stars are indexed by Right Ascension (RA) and Declination (Dec) for the J2000.0 epoch. To know where to point your phone right now, we compute Local Sidereal Time (LST) from your longitude and UTC clock, find the Hour Angle <code>H = LST − RA</code>, and apply spherical trigonometry:</p>
      <pre>sin(Alt) = sin(Dec)·sin(Lat) + cos(Dec)·cos(Lat)·cos(H)
cos(Az)  = (sin(Dec) − sin(Alt)·sin(Lat)) / (cos(Alt)·cos(Lat))</pre>
      <h4>Zero network required</h4>
      <p>Doing all coordinate math locally and fusing it with device attitude sensors means the app works smoothly even in dark-sky spots with zero cell signal.</p>
    `
  },
  'first-year-lessons': {
    title: 'What GSSoC, Campus Node & Hackathons Taught Me Early',
    date: 'Jun 2026',
    readTime: '3 min read',
    tag: 'Notes',
    body: `
      <p>Looking back at my first year at NIT Jalandhar, the biggest jumps didn't come from watching another tutorial — they came from shipping things with other people watching.</p>
      <ul>
        <li><strong>Campus Node:</strong> Real users immediately reveal edge cases in event registration and organizer flows that you never spot on localhost.</li>
        <li><strong>GirlScript Summer of Code (GSSoC):</strong> Reading someone else's codebase calmly and taking PR review feedback objectively is a superpower.</li>
        <li><strong>Flip the Switch Hackathon:</strong> Orchestrating Planner, Coder, Reviewer, and QA agents in LangGraph taught me that deterministic state transitions matter more than clever prompts.</li>
        <li><strong>BIS Innovation Hackathon (Top 10):</strong> Clear problem framing beats over-engineering every single time.</li>
      </ul>
      <p>Still early, still learning — if you're building something cool or hiring Summer 2027 interns, reach out anytime.</p>
    `
  }
};

/* ==========================================================================
   UNIFIED OS READER MODAL (Projects + Blog Articles)
   ========================================================================== */
let modalMode = null; // 'project' | 'blog'
let modalCurrentKey = null;

function openProjectModal(key) {
  const p = projectDatabase[key];
  const overlay = document.getElementById('readerModal');
  const body = document.getElementById('modalBody');
  const title = document.getElementById('modalWindowTitle');
  if (!p || !overlay || !body) return;

  modalMode = 'project';
  modalCurrentKey = key;
  title.textContent = `Preview — ${p.title}`;
  body.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.65rem;">
      <span class="sketch-chip chip-blue">${p.category}</span>
      <span class="sketch-chip">${p.status}</span>
      <span class="mono-tag">${p.phases}</span>
    </div>
    <h2 style="font-family:var(--font-display);font-size:clamp(1.3rem,3vw,1.65rem);margin:0 0 1rem 0;letter-spacing:-0.025em;">${p.title}</h2>
    <div class="modal-canvas-box">
      <canvas id="modalSpecimenCanvas" aria-label="${p.title} simulation"></canvas>
      <div class="media-hud-top"><span class="hud-chip hud-live"><span class="hud-dot"></span> LIVE BLUEPRINT</span><span class="hud-chip">60 FPS</span></div>
    </div>
    <div class="modal-section"><h3>Overview</h3><p>${p.overview}</p></div>
    <div class="modal-section"><h3>Highlights</h3><ul>${p.keyFeatures.map(f => `<li>${f}</li>`).join('')}</ul></div>
    <div class="modal-section"><h3>Architecture</h3><div class="modal-arch">${p.architecture}</div></div>
    <div class="modal-section"><h3>Stack</h3><div style="display:flex;flex-wrap:wrap;gap:0.36rem;">${p.technologies.map(t => `<span class="mono-tag">${t}</span>`).join('')}</div></div>
    <div style="display:flex;flex-wrap:wrap;gap:0.65rem;padding-top:1rem;border-top:1.5px dashed var(--hair);">
      <a href="${p.github}" target="_blank" rel="noopener noreferrer" class="btn btn-ink" style="flex:1;">View on GitHub ↗</a>
      <button type="button" class="btn btn-paper" id="modalCopyBtn">Copy Link</button>
    </div>
  `;
  document.getElementById('modalCopyBtn')?.addEventListener('click', () => copyText(p.github, 'GitHub URL'));
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
  setTimeout(() => startModalSimulation(key), 30);
}

function openBlogModal(key) {
  const post = blogDatabase[key];
  const overlay = document.getElementById('readerModal');
  const body = document.getElementById('modalBody');
  const title = document.getElementById('modalWindowTitle');
  if (!post || !overlay || !body) return;

  stopModalSimulation();
  modalMode = 'blog';
  modalCurrentKey = key;
  title.textContent = `Notes — ${key}.md`;
  body.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;margin-bottom:0.75rem;">
      <span class="sketch-chip chip-blue">${post.tag}</span>
      <span class="mono-tag">${post.date}</span>
      <span class="mono-tag">${post.readTime}</span>
    </div>
    <h2 style="font-family:var(--font-display);font-size:clamp(1.35rem,3vw,1.8rem);margin:0 0 1.2rem 0;line-height:1.2;letter-spacing:-0.025em;">${post.title}</h2>
    <div class="article-prose">${post.body}</div>
    <div style="display:flex;flex-wrap:wrap;gap:0.65rem;padding-top:1rem;border-top:1.5px dashed var(--hair);">
      <button type="button" class="btn btn-ink" id="blogShareBtn">Copy Article Title</button>
      <a href="#contact" class="btn btn-paper" id="blogReplyBtn">Discuss via Email ↗</a>
    </div>
  `;
  document.getElementById('blogShareBtn')?.addEventListener('click', () => copyText(post.title, 'Title'));
  document.getElementById('blogReplyBtn')?.addEventListener('click', () => closeReaderModal());
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeReaderModal() {
  document.getElementById('readerModal')?.classList.remove('active');
  document.body.style.overflow = '';
  stopModalSimulation();
  modalMode = null;
  modalCurrentKey = null;
}

window.openProjectModal = openProjectModal;
window.openBlogModal = openBlogModal;

function initReaderModal() {
  const overlay = document.getElementById('readerModal');
  if (!overlay) return;

  function step(delta) {
    if (!modalMode || !modalCurrentKey) return;
    if (modalMode === 'project') {
      const idx = projectKeys.indexOf(modalCurrentKey);
      openProjectModal(projectKeys[(idx + delta + projectKeys.length) % projectKeys.length]);
    } else {
      const idx = blogKeys.indexOf(modalCurrentKey);
      openBlogModal(blogKeys[(idx + delta + blogKeys.length) % blogKeys.length]);
    }
  }

  document.querySelectorAll('[data-project-trigger]').forEach(el => {
    el.addEventListener('click', (e) => { e.preventDefault(); openProjectModal(el.getAttribute('data-project-trigger')); });
    if (el.getAttribute('role') === 'button') {
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProjectModal(el.getAttribute('data-project-trigger')); } });
    }
  });

  document.querySelectorAll('[data-blog-trigger]').forEach(el => {
    el.addEventListener('click', () => openBlogModal(el.getAttribute('data-blog-trigger')));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBlogModal(el.getAttribute('data-blog-trigger')); } });
  });

  document.getElementById('modalCloseBtn')?.addEventListener('click', closeReaderModal);
  document.getElementById('modalDotClose')?.addEventListener('click', closeReaderModal);
  document.getElementById('modalPrevBtn')?.addEventListener('click', () => step(-1));
  document.getElementById('modalNextBtn')?.addEventListener('click', () => step(1));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeReaderModal(); });
  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('active')) return;
    if (e.key === 'Escape') closeReaderModal();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
}

/* ==========================================================================
   SPOTLIGHT COMMAND PALETTE (⌘K)
   ========================================================================== */
function initCommandPalette() {
  const overlay = document.getElementById('cmdOverlay');
  const input = document.getElementById('cmdInput');
  const list = document.getElementById('cmdList');
  if (!overlay || !input || !list) return;

  const actions = [
    { group: 'Projects', label: 'Financial Intelligence & RAG Engine', meta: 'AI · 100%', run: () => openProjectModal('investintel') },
    { group: 'Projects', label: 'Exchange Matching Engine', meta: 'C++ · WIP', run: () => openProjectModal('matching_engine') },
    { group: 'Projects', label: 'Sanjeevani — Herbal Wellness App', meta: 'Flutter', run: () => openProjectModal('sanjeevani') },
    { group: 'Projects', label: 'AstroTrack — Star Tracker Engine', meta: 'Math', run: () => openProjectModal('astrotrack') },
    { group: 'Projects', label: 'Multi-Agent Engineering Team', meta: 'LangGraph', run: () => openProjectModal('multiagent') },
    { group: 'Projects', label: 'Aditya-L1 Solar Flare Forecasting', meta: 'Research', run: () => openProjectModal('aditya') },
    { group: 'Blog', label: 'Hybrid RAG Pipeline for SEC 10-K Filings', meta: '5 min', run: () => openBlogModal('rag-sec') },
    { group: 'Blog', label: 'Why I’m Building an L3 Order Book in C++', meta: '4 min', run: () => openBlogModal('cpp-orderbook') },
    { group: 'Blog', label: 'Offline Spherical Trigonometry (AstroTrack)', meta: '4 min', run: () => openBlogModal('astrotrack-math') },
    { group: 'Blog', label: 'GSSoC, Campus Node & Hackathons Lessons', meta: '3 min', run: () => openBlogModal('first-year-lessons') },
    { group: 'Navigate', label: 'About', meta: '#about', run: () => document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' }) },
    { group: 'Navigate', label: 'My Journey', meta: '#journey', run: () => document.querySelector('#journey')?.scrollIntoView({ behavior: 'smooth' }) },
    { group: 'Navigate', label: 'Projects', meta: '#projects', run: () => document.querySelector('#projects')?.scrollIntoView({ behavior: 'smooth' }) },
    { group: 'Navigate', label: 'Blog & Field Notes', meta: '#blog', run: () => document.querySelector('#blog')?.scrollIntoView({ behavior: 'smooth' }) },
    { group: 'Navigate', label: 'Experience', meta: '#experience', run: () => document.querySelector('#experience')?.scrollIntoView({ behavior: 'smooth' }) },
    { group: 'Navigate', label: 'FAQ', meta: '#faq', run: () => document.querySelector('#faq')?.scrollIntoView({ behavior: 'smooth' }) },
    { group: 'Navigate', label: 'Contact', meta: '#contact', run: () => document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' }) },
    { group: 'Actions', label: 'Toggle White Paper / Night Ink', meta: 'theme', run: toggleTheme },
    { group: 'Actions', label: 'Open Ink Pen Sketch Mode', meta: 'draw', run: () => window.toggleDoodleMode?.(true) },
    { group: 'Actions', label: 'Copy Email Address', meta: 'sg127952@gmail.com', run: () => copyText('sg127952@gmail.com', 'Email') },
    { group: 'Elsewhere', label: 'GitHub (@Sujal01go)', meta: 'open', run: () => window.open('https://github.com/Sujal01go', '_blank', 'noopener') },
    { group: 'Elsewhere', label: 'LinkedIn', meta: 'open', run: () => window.open('https://www.linkedin.com/in/sujal-gupta-4198b9368/', '_blank', 'noopener') },
    { group: 'Elsewhere', label: 'LeetCode (@sujal01go)', meta: 'open', run: () => window.open('https://leetcode.com/u/sujal01go/', '_blank', 'noopener') }
  ];

  let filtered = actions, selected = 0;
  function render() {
    if (!filtered.length) { list.innerHTML = `<div class="cmd-empty">No matches found.</div>`; return; }
    let grp = '';
    list.innerHTML = filtered.map((it, i) => {
      const hdr = it.group !== grp ? `<div class="cmd-group-label">${(grp = it.group)}</div>` : '';
      return `${hdr}<button type="button" class="cmd-item ${i === selected ? 'is-selected' : ''}" data-i="${i}"><strong>${it.label}</strong><small>${it.meta}</small></button>`;
    }).join('');
    list.querySelectorAll('.cmd-item').forEach(b => b.addEventListener('click', () => runIdx(+b.dataset.i)));
    list.querySelector('.is-selected')?.scrollIntoView({ block: 'nearest' });
  }
  function runIdx(i) { const it = filtered[i]; if (!it) return; close(); it.run(); }
  function open() { overlay.classList.add('active'); input.value = ''; filtered = actions; selected = 0; render(); setTimeout(() => input.focus(), 20); }
  function close() { overlay.classList.remove('active'); }

  window.openCommandPalette = open;
  document.getElementById('cmdTriggerBtn')?.addEventListener('click', open);
  document.getElementById('dockSearchBtn')?.addEventListener('click', open);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    filtered = q ? actions.filter(a => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q) || a.meta.toLowerCase().includes(q)) : actions;
    selected = 0; render();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); selected = (selected + 1) % Math.max(1, filtered.length); render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); selected = (selected - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length); render(); }
    else if (e.key === 'Enter') { e.preventDefault(); runIdx(selected); }
    else if (e.key === 'Escape') close();
  });
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); overlay.classList.contains('active') ? close() : open(); }
    else if (e.key === 'Escape' && overlay.classList.contains('active')) close();
  });
}

/* ==========================================================================
   INK PEN / DOODLE MODE (jawadOS inspired)
   ========================================================================== */
function initDoodleMode() {
  const canvas = document.getElementById('doodleCanvas');
  const toolbar = document.getElementById('doodleToolbar');
  if (!canvas || !toolbar) return;

  const ctx = canvas.getContext('2d');
  let active = false, drawing = false, color = 'auto', lx = 0, ly = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const snap = canvas.width > 0 ? canvas.toDataURL() : null;
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (snap) { const img = new Image(); img.onload = () => ctx.drawImage(img, 0, 0, window.innerWidth, window.innerHeight); img.src = snap; }
  }
  resize();
  window.addEventListener('resize', resize);

  function setMode(on) {
    active = on;
    canvas.classList.toggle('is-active', active);
    toolbar.hidden = !active;
    document.getElementById('doodleToggleBtn')?.classList.toggle('is-active', active);
    document.getElementById('dockDrawBtn')?.classList.toggle('active', active);
    if (active) showToast('Ink pen active — doodle right on the paper!');
  }
  window.toggleDoodleMode = (force) => setMode(typeof force === 'boolean' ? force : !active);

  document.getElementById('doodleToggleBtn')?.addEventListener('click', () => setMode(!active));
  document.getElementById('dockDrawBtn')?.addEventListener('click', () => setMode(!active));
  document.getElementById('mobileDoodleBtn')?.addEventListener('click', () => { document.getElementById('mobileNav')?.classList.remove('open'); setMode(!active); });
  document.getElementById('doodleCloseBtn')?.addEventListener('click', () => setMode(false));
  document.getElementById('doodleClearBtn')?.addEventListener('click', () => { ctx.clearRect(0, 0, window.innerWidth, window.innerHeight); showToast('Paper wiped clean'); });

  toolbar.querySelectorAll('.doodle-swatch').forEach(sw => {
    sw.addEventListener('click', () => {
      toolbar.querySelectorAll('.doodle-swatch').forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
      color = sw.getAttribute('data-color');
    });
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (!active) return;
    drawing = true; lx = e.clientX; ly = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drawing || !active) return;
    ctx.strokeStyle = color === 'auto' ? getPalette().ink : color;
    ctx.lineWidth = color === '#facc15' ? 14 : 2.8;
    ctx.globalAlpha = color === '#facc15' ? 0.35 : 1;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(e.clientX, e.clientY); ctx.stroke();
    ctx.globalAlpha = 1;
    lx = e.clientX; ly = e.clientY;
  });
  canvas.addEventListener('pointerup', () => { drawing = false; });
  canvas.addEventListener('pointercancel', () => { drawing = false; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && active) setMode(false); });
}

/* ==========================================================================
   CONTACT, VISITOR BADGE & LIVE STATS
   ========================================================================== */
function initContactControls() {
  document.querySelectorAll('[data-copy-email]').forEach(b => b.addEventListener('click', () => copyText('sg127952@gmail.com', 'Email')));
  const drawer = document.getElementById('messageDrawer');
  document.getElementById('openMessageBtn')?.addEventListener('click', () => {
    if (!drawer) return;
    drawer.hidden = !drawer.hidden;
    if (!drawer.hidden) { drawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); document.getElementById('msgName')?.focus(); }
  });
  document.getElementById('closeMessageBtn')?.addEventListener('click', () => { if (drawer) drawer.hidden = true; });
  document.getElementById('contactForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    const subj = encodeURIComponent(`Portfolio Inquiry from ${f.name.value.trim()}`);
    const body = encodeURIComponent(`Hi Sujal,\n\n${f.message.value.trim()}\n\nFrom: ${f.name.value.trim()} (${f.email.value.trim()})`);
    showToast('Opening your email client...');
    setTimeout(() => { window.location.href = `mailto:sg127952@gmail.com?subject=${subj}&body=${body}`; }, 350);
  });
}

function initVisitorCounter() {
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || window.location.protocol === 'file:') {
    const w = document.getElementById('visitorWrap');
    if (w) w.style.display = 'none';
    return;
  }
  const img = document.querySelector('.visitor-badge-img');
  if (img) img.src = `https://api.visitorbadge.io/api/visitors?path=https%3A%2F%2Fsujal01go.github.io&label=views&labelColor=%23121212&countColor=%23ff5a1f&style=flat&_t=${Date.now()}`;
}

async function initLiveCodingStats() {
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  try {
    let lc = null;
    try { const r = await fetch('https://alfa-leetcode-api.onrender.com/sujal01go/solved'); if (r.ok) lc = await r.json(); }
    catch { const r2 = await fetch('https://leetcode-api-faisalshohag.vercel.app/sujal01go'); if (r2.ok) lc = await r2.json(); }
    if (lc) {
      const total = lc.solvedProblem || lc.totalSolved || 244;
      const easy = lc.easySolved || 102, med = lc.mediumSolved || 125, hard = lc.hardSolved || 12;
      set('lcTotalSolved', total); set('lcEasyCount', easy); set('lcMediumCount', med); set('lcHardCount', hard);
      set('heroLeetCodeCount', `${total}+ LC`); set('proofLcCount', `${total}+`); set('aboutLcPill', `DSA (${total}+ LC)`);
      const bE = document.querySelector('.lc-easy'), bM = document.querySelector('.lc-med'), bH = document.querySelector('.lc-hard');
      if (bE && bM && bH && total > 0) {
        bE.style.width = `${((easy / total) * 100).toFixed(1)}%`;
        bM.style.width = `${((med / total) * 100).toFixed(1)}%`;
        bH.style.width = `${((hard / total) * 100).toFixed(1)}%`;
      }
      if (lc.acSubmissionNum?.[0] && lc.totalSubmissionNum?.[0]?.submissions > 0) {
        set('lcAcceptance', `${((lc.acSubmissionNum[0].submissions / lc.totalSubmissionNum[0].submissions) * 100).toFixed(1)}%`);
      }
    }
  } catch (e) {}

  try {
    const ur = await fetch('https://api.github.com/users/Sujal01go');
    if (ur.ok) {
      const u = await ur.json();
      if (u.public_repos !== undefined) { set('ghRepoCount', u.public_repos); set('proofRepoCount', u.public_repos); }
      if (u.followers !== undefined) set('ghFollowersCount', u.followers);
    }
    const rr = await fetch('https://api.github.com/users/Sujal01go/repos?sort=pushed&per_page=10');
    if (rr.ok) {
      const repos = await rr.json();
      if (Array.isArray(repos) && repos.length) {
        const stars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0);
        if (stars > 0) set('ghStarCount', stars);
        const box = document.getElementById('ghRecentRepos');
        const top = repos.filter(r => !r.fork && r.name !== 'Sujal01go').slice(0, 4);
        if (box && top.length) {
          box.innerHTML = top.map(r => `<a href="${r.html_url}" target="_blank" rel="noopener noreferrer" class="repo-chip"><span>${r.name}</span>${r.language ? `<small>${r.language}</small>` : ''}</a>`).join('');
        }
      }
    }
  } catch (e) {}
}

/* ==========================================================================
   6 LIVE HAND-INKED BLUEPRINT CANVAS SIMULATIONS
   ========================================================================== */
const activeSpecimenRafs = new Map();
let modalSpecimenRaf = null;

const specimenRenderers = {
  investintel(ctx, w, h, t) {
    const p = getPalette();
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = p.grid; ctx.lineWidth = 0.8;
    for (let x = 0; x < w; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    const clusters = [
      { name: '10-K Filings', x: w * 0.28, y: h * 0.39, color: p.accent },
      { name: 'Risk Factors', x: w * 0.76, y: h * 0.33, color: p.orange },
      { name: 'Financial KPIs', x: w * 0.60, y: h * 0.71, color: p.emerald }
    ];
    clusters.forEach((c, idx) => {
      ctx.fillStyle = c.color;
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + idx * 1.3;
        ctx.globalAlpha = 0.28;
        ctx.beginPath(); ctx.arc(c.x + Math.cos(a) * (14 + (i % 3) * 6), c.y + Math.sin(a) * (14 + (i % 3) * 6), 2.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(c.x, c.y, 4.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = p.ink; ctx.lineWidth = 1.1; ctx.stroke();
      ctx.font = '700 8.5px "JetBrains Mono", monospace'; ctx.fillStyle = p.ink; ctx.textAlign = 'center';
      ctx.fillText(c.name, c.x, c.y - 11);
    });
    const phase = (t % 3000) / 3000;
    const target = clusters[Math.floor((t / 3000) % clusters.length)];
    const qx = w * 0.14 + (target.x - w * 0.14) * Math.min(phase * 1.4, 1);
    const qy = h * 0.84 + (target.y - h * 0.84) * Math.min(phase * 1.4, 1);
    ctx.setLineDash([4, 4]); ctx.strokeStyle = p.accent; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(w * 0.14, h * 0.84); ctx.lineTo(qx, qy); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(qx, qy, 5, 0, Math.PI * 2); ctx.fillStyle = p.accent; ctx.fill();
    if (phase > 0.62) {
      ctx.beginPath(); ctx.arc(target.x, target.y, (phase - 0.62) * 50, 0, Math.PI * 2);
      ctx.strokeStyle = p.accent; ctx.globalAlpha = Math.max(0, 1 - (phase - 0.62) * 2.6); ctx.stroke(); ctx.globalAlpha = 1;
    }
  },
  matching_engine(ctx, w, h, t) {
    const p = getPalette();
    ctx.clearRect(0, 0, w, h);
    const midX = w * 0.5, levels = 5, barH = 11, gap = 6;
    const startY = (h - levels * (barH + gap)) / 2 - 6;
    ctx.strokeStyle = p.line; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(midX, 24); ctx.lineTo(midX, h - 26); ctx.stroke();
    for (let i = 0; i < levels; i++) {
      const y = startY + i * (barH + gap);
      const maxW = midX * 0.64;
      const bw = Math.min(((30 + 34 * Math.sin(t * 0.003 + i * 1.1) + 20 * (levels - i)) / 120) * maxW, maxW);
      const aw = Math.min(((30 + 34 * Math.cos(t * 0.003 + i * 0.9) + 20 * (levels - i)) / 120) * maxW, maxW);
      ctx.fillStyle = p.emeraldBg; ctx.fillRect(midX - bw - 8, y, bw, barH);
      ctx.strokeStyle = p.emerald; ctx.lineWidth = 1; ctx.strokeRect(midX - bw - 8, y, bw, barH);
      ctx.font = '700 8.5px "JetBrains Mono", monospace'; ctx.fillStyle = p.emerald; ctx.textAlign = 'right';
      ctx.fillText((104.25 - i * 0.05).toFixed(2), midX - bw - 13, y + 9);
      ctx.fillStyle = p.roseBg; ctx.fillRect(midX + 8, y, aw, barH);
      ctx.strokeStyle = p.rose; ctx.strokeRect(midX + 8, y, aw, barH);
      ctx.fillStyle = p.rose; ctx.textAlign = 'left';
      ctx.fillText((104.28 + i * 0.05).toFixed(2), midX + aw + 13, y + 9);
    }
    const phase = (t % 1900) / 1900;
    if (phase < 0.36) {
      const by = startY + levels * (barH + gap) + 5;
      ctx.globalAlpha = Math.max(0, 1 - phase * 2.7);
      ctx.fillStyle = p.accentSoft; ctx.fillRect(midX - 72, by, 144, 17);
      ctx.strokeStyle = p.accent; ctx.strokeRect(midX - 72, by, 144, 17);
      ctx.font = '700 8px "JetBrains Mono", monospace'; ctx.fillStyle = p.accent; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('MATCH: 200 @ 104.28', midX, by + 8.5); ctx.textBaseline = 'alphabetic'; ctx.globalAlpha = 1;
    }
  },
  sanjeevani(ctx, w, h, t) {
    const p = getPalette();
    ctx.clearRect(0, 0, w, h);
    const symptoms = ['Fatigue', 'Stress', 'Immunity', 'Digestion'];
    const herbs = ['Ashwagandha', 'Brahmi', 'Giloy', 'Tulsi'];
    const lx = w * 0.25, rx = w * 0.72, gap = (h - 36) / 5;
    const act = Math.floor((t / 2100) % 4);
    for (let i = 0; i < 4; i++) {
      const sy = 18 + gap * (i + 1);
      for (let j = 0; j < 4; j++) {
        const ty = 18 + gap * (j + 1);
        const on = i === act && j === act;
        ctx.beginPath(); ctx.moveTo(lx, sy);
        ctx.bezierCurveTo(w * 0.45, sy, w * 0.54, ty, rx, ty);
        ctx.strokeStyle = on ? p.emerald : p.line; ctx.lineWidth = on ? 2.4 : 0.9; ctx.stroke();
        if (on) {
          const f = (t % 2100) / 2100;
          const bx = (1 - f) ** 3 * lx + 3 * (1 - f) ** 2 * f * (w * 0.45) + 3 * (1 - f) * f ** 2 * (w * 0.54) + f ** 3 * rx;
          const by = (1 - f) ** 3 * sy + 3 * (1 - f) ** 2 * f * sy + 3 * (1 - f) * f ** 2 * ty + f ** 3 * ty;
          ctx.beginPath(); ctx.arc(bx, by, 4.5, 0, Math.PI * 2); ctx.fillStyle = p.emerald; ctx.fill();
        }
      }
      ctx.beginPath(); ctx.arc(lx, sy, i === act ? 5 : 3.5, 0, Math.PI * 2); ctx.fillStyle = i === act ? p.emerald : p.ink; ctx.fill();
      ctx.font = '700 8.5px "JetBrains Mono", monospace'; ctx.textAlign = 'right'; ctx.fillStyle = i === act ? p.emerald : p.muted;
      ctx.fillText(symptoms[i], lx - 10, sy + 3);
      ctx.beginPath(); ctx.arc(rx, sy, i === act ? 5 : 3.5, 0, Math.PI * 2); ctx.fillStyle = i === act ? p.emerald : p.ink; ctx.fill();
      ctx.textAlign = 'left'; ctx.fillText(herbs[i], rx + 10, sy + 3);
    }
  },
  astrotrack(ctx, w, h, t) {
    const p = getPalette();
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.52, rx = Math.min(w, h) * 0.42, ry = rx * 0.42;
    ctx.strokeStyle = p.ink; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = p.accent; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.78, rx * 0.78, 0, Math.PI, 0); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = '700 8.5px "JetBrains Mono", monospace'; ctx.fillStyle = p.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    [['N', cx, cy - ry - 9], ['S', cx, cy + ry + 9], ['E', cx + rx + 10, cy], ['W', cx - rx - 10, cy]].forEach(([ch, x, y]) => ctx.fillText(ch, x, y));
    let tgt = null;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + t * 0.00055, dec = ((i % 5) - 2) * 0.27;
      const sx = cx + Math.cos(a) * rx * (0.55 + 0.35 * Math.cos(dec)), sy = cy - Math.sin(dec) * rx * 0.58 + Math.sin(a) * ry * 0.65;
      ctx.beginPath(); ctx.arc(sx, sy, i === 3 ? 3.8 : 2, 0, Math.PI * 2);
      ctx.fillStyle = i === 3 ? p.accent : p.ink; ctx.fill();
      if (i === 3) tgt = { x: sx, y: sy };
    }
    if (tgt) {
      ctx.strokeStyle = p.accent; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(tgt.x, tgt.y, 9, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tgt.x - 13, tgt.y); ctx.lineTo(tgt.x + 13, tgt.y); ctx.moveTo(tgt.x, tgt.y - 13); ctx.lineTo(tgt.x, tgt.y + 13); ctx.stroke();
      ctx.font = '700 8.5px "JetBrains Mono", monospace'; ctx.fillStyle = p.accent; ctx.textAlign = 'left'; ctx.fillText('HIP 11767', tgt.x + 13, tgt.y - 5);
    }
  },
  multiagent(ctx, w, h, t) {
    const p = getPalette();
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.5, r = Math.min(w, h) * 0.34;
    const nodes = [
      { name: 'PLANNER', color: p.accent }, { name: 'CODER', color: p.violet },
      { name: 'REVIEW', color: p.orange }, { name: 'QA', color: p.emerald }
    ].map((n, i) => ({ ...n, x: cx + Math.cos((i / 4) * Math.PI * 2 - Math.PI / 2) * r * 1.28, y: cy + Math.sin((i / 4) * Math.PI * 2 - Math.PI / 2) * r * 0.85 }));
    ctx.strokeStyle = p.ink; ctx.lineWidth = 1.4;
    nodes.forEach((n, i) => { const nxt = nodes[(i + 1) % 4]; ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(nxt.x, nxt.y); ctx.stroke(); });
    ctx.beginPath(); ctx.arc(cx, cy, 19, 0, Math.PI * 2); ctx.fillStyle = p.surface; ctx.fill(); ctx.stroke();
    ctx.font = '700 7px "JetBrains Mono", monospace'; ctx.fillStyle = p.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SQLITE', cx, cy);
    const prog = (t % 2800) / 2800, edge = Math.floor(prog * 4), f = (prog * 4) % 1;
    ctx.beginPath(); ctx.arc(nodes[edge].x + (nodes[(edge + 1) % 4].x - nodes[edge].x) * f, nodes[edge].y + (nodes[(edge + 1) % 4].y - nodes[edge].y) * f, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = nodes[edge].color; ctx.fill();
    nodes.forEach((n, i) => {
      ctx.beginPath(); ctx.arc(n.x, n.y, i === edge ? 8.5 : 6.2, 0, Math.PI * 2); ctx.fillStyle = n.color; ctx.fill();
      ctx.strokeStyle = p.ink; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.font = '700 8px "JetBrains Mono", monospace'; ctx.fillStyle = p.ink; ctx.fillText(n.name, n.x, n.y + (n.y > cy ? 17 : -14));
    });
  },
  aditya(ctx, w, h, t) {
    const p = getPalette();
    ctx.clearRect(0, 0, w, h);
    const midY = h * 0.62;
    [['X-CLASS', h * 0.28, p.rose], ['M-CLASS', h * 0.45, p.orange], ['C-CLASS', h * 0.70, p.accent]].forEach(([lbl, y, c]) => {
      ctx.strokeStyle = c; ctx.globalAlpha = 0.35; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(12, y); ctx.lineTo(w - 12, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.globalAlpha = 1; ctx.font = '700 7.5px "JetBrains Mono", monospace'; ctx.fillStyle = c; ctx.textAlign = 'right';
      ctx.fillText(lbl, w - 14, y - 4);
    });
    ctx.beginPath(); ctx.strokeStyle = p.accent; ctx.lineWidth = 2;
    for (let x = 12; x < w - 12; x += 2) {
      const bp = ((x + t * 0.04) % (w * 0.78)) / (w * 0.78);
      const y = midY - Math.exp(-(((bp - 0.5) * 8) ** 2)) * (h * 0.34) + Math.sin((x + t * 0.08) * 0.08) * 3.2;
      x === 12 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    const sw = 56, sx = 16 + ((t % 3000) / 3000) * Math.max(10, w - 32 - sw);
    ctx.fillStyle = p.accentSoft; ctx.fillRect(sx, 28, sw, h - 56);
    ctx.strokeStyle = p.accent; ctx.lineWidth = 1.2; ctx.strokeRect(sx, 28, sw, h - 56);
    ctx.font = '700 7px "JetBrains Mono", monospace'; ctx.fillStyle = p.accent; ctx.textAlign = 'center'; ctx.fillText('ATTN', sx + sw / 2, 40);
  }
};

function startSpecimen(canvas) {
  stopSpecimen(canvas);
  const fn = specimenRenderers[canvas.getAttribute('data-anim')];
  if (!fn) return;
  const wrap = canvas.parentElement;
  let dpi = setupDpiCanvas(canvas, wrap.clientWidth || 360, wrap.clientHeight || 196);
  let start = null;
  function frame(ts) {
    if (!start) start = ts;
    const w = wrap.clientWidth || 360, h = wrap.clientHeight || 196;
    if (Math.abs(w - dpi.w) > 2 || Math.abs(h - dpi.h) > 2) dpi = setupDpiCanvas(canvas, w, h);
    fn(dpi.ctx, dpi.w, dpi.h, ts - start);
    activeSpecimenRafs.set(canvas, requestAnimationFrame(frame));
  }
  activeSpecimenRafs.set(canvas, requestAnimationFrame(frame));
}

function stopSpecimen(canvas) {
  if (activeSpecimenRafs.has(canvas)) { cancelAnimationFrame(activeSpecimenRafs.get(canvas)); activeSpecimenRafs.delete(canvas); }
}

function initProjectSpecimens() {
  const canvases = document.querySelectorAll('.project-specimen-canvas');
  if (!canvases.length) return;
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        const c = en.target.querySelector('.project-specimen-canvas');
        if (c) en.isIntersecting ? startSpecimen(c) : stopSpecimen(c);
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.card-media').forEach(el => obs.observe(el));
  } else {
    canvases.forEach(c => {
      const fn = specimenRenderers[c.getAttribute('data-anim')];
      if (!fn) return;
      const d = setupDpiCanvas(c, c.parentElement.clientWidth || 360, c.parentElement.clientHeight || 196);
      fn(d.ctx, d.w, d.h, 1200);
    });
  }
}

function startModalSimulation(key) {
  stopModalSimulation();
  const c = document.getElementById('modalSpecimenCanvas');
  const fn = specimenRenderers[key];
  if (!c || !fn) return;
  const wrap = c.parentElement;
  let dpi = setupDpiCanvas(c, wrap.clientWidth || 640, wrap.clientHeight || 220);
  let start = null;
  function frame(ts) {
    if (!start) start = ts;
    const w = wrap.clientWidth || 640, h = wrap.clientHeight || 220;
    if (Math.abs(w - dpi.w) > 2 || Math.abs(h - dpi.h) > 2) dpi = setupDpiCanvas(c, w, h);
    fn(dpi.ctx, dpi.w, dpi.h, ts - start);
    modalSpecimenRaf = requestAnimationFrame(frame);
  }
  modalSpecimenRaf = requestAnimationFrame(frame);
}

function stopModalSimulation() {
  if (modalSpecimenRaf) { cancelAnimationFrame(modalSpecimenRaf); modalSpecimenRaf = null; }
}
