/**
 * SUJAL KUMAR — PORTFOLIO INTERACTIVE ENGINE
 * Clean, zero-dependency vanilla JS powering:
 *  - Night / Paper theme toggle
 *  - Adaptive header, scroll progress bar, scrollspy & floating dock
 *  - Live IST clock & dismissible sticky note
 *  - Wave horizon particles & interactive halftone dot-matrix SK monogram
 *  - Scroll-illuminated About paragraphs & interactive Journey timeline
 *  - Filterable Projects + OS-style Preview Window modal (with Prev/Next)
 *  - Theme-aware 60 FPS procedural canvas simulations (IntersectionObserver + ResizeObserver)
 *  - Spotlight Command Palette (Ctrl/Cmd + K)
 *  - Interactive Sketch / Doodle mode (mouse & touch)
 *  - Live GitHub & LeetCode telemetry sync
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initScrollAndNav();
  initStickyNote();
  initLocalClock();
  initWaveParticles();
  initHalftoneMonogram();
  initScrollIlluminatedAbout();
  initJourneyTimeline();
  initProjectFilters();
  initProjectModal();
  initProjectSpecimens();
  initCommandPalette();
  initDoodleMode();
  initContactControls();
  initVisitorCounter();
  initLiveCodingStats();
});

/* ==========================================================================
   HELPERS
   ========================================================================== */
function getTheme() {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

function getPalette() {
  const light = getTheme() === 'light';
  return {
    light,
    accent: light ? '#2563eb' : '#3b82f6',
    accentSoft: light ? 'rgba(37, 99, 235, 0.14)' : 'rgba(59, 130, 246, 0.22)',
    ink: light ? '#0f172a' : '#f1f5f9',
    muted: light ? '#475569' : '#94a3b8',
    grid: light ? 'rgba(100, 116, 139, 0.24)' : 'rgba(148, 163, 184, 0.12)',
    line: light ? 'rgba(100, 116, 139, 0.42)' : 'rgba(148, 163, 184, 0.22)',
    emerald: light ? '#059669' : '#34d399',
    emeraldBg: light ? 'rgba(5, 150, 105, 0.18)' : 'rgba(52, 211, 153, 0.22)',
    rose: light ? '#e11d48' : '#fb7185',
    roseBg: light ? 'rgba(225, 29, 72, 0.18)' : 'rgba(251, 113, 133, 0.22)',
    amber: light ? '#d97706' : '#fbbf24',
    violet: light ? '#7c3aed' : '#a78bfa',
    surface: light ? 'rgba(241, 245, 249, 0.92)' : 'rgba(24, 29, 40, 0.92)'
  };
}

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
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
  return { ctx, w, h, dpr };
}

function copyText(text, label) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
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
   THEME TOGGLE (Night ↔ Paper)
   ========================================================================== */
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem('sujal-portfolio-theme', theme); } catch (e) {}
  const meta = document.getElementById('metaThemeColor');
  if (meta) meta.setAttribute('content', theme === 'light' ? '#fafaf8' : '#0e1015');
  window.dispatchEvent(new CustomEvent('portfolio-theme-change', { detail: theme }));
}

function toggleTheme() {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  setTheme(next);
  showToast(next === 'light' ? 'Switched to Paper (Light) theme' : 'Switched to Night (Dark) theme');
}

function initThemeToggle() {
  document.getElementById('themeToggleBtn')?.addEventListener('click', toggleTheme);
  document.getElementById('dockThemeBtn')?.addEventListener('click', toggleTheme);
}

/* ==========================================================================
   SCROLL PROGRESS, ADAPTIVE HEADER & SCROLLSPY
   ========================================================================== */
function initScrollAndNav() {
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgressBar');
  const collapseBtn = document.getElementById('navCollapseBtn');
  const mobileNav = document.getElementById('mobileNav');
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"], .mobile-nav-grid a[href^="#"], .floating-dock a[href^="#"]'));

  function closeDrawer() {
    if (!mobileNav || !collapseBtn) return;
    mobileNav.classList.remove('open');
    collapseBtn.setAttribute('aria-expanded', 'false');
    collapseBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="8" x2="20" y2="8"></line><line x1="4" y1="16" x2="20" y2="16"></line></svg>`;
  }

  collapseBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = mobileNav.classList.toggle('open');
    collapseBtn.setAttribute('aria-expanded', String(isOpen));
    collapseBtn.innerHTML = isOpen
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="8" x2="20" y2="8"></line><line x1="4" y1="16" x2="20" y2="16"></line></svg>`;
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
      const y = window.scrollY || window.pageYOffset;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

      if (progressBar) {
        progressBar.style.width = `${Math.min(100, (y / maxScroll) * 100).toFixed(2)}%`;
      }

      if (header) {
        header.classList.toggle('is-scrolled', y > 90);
      }

      let activeId = 'home';
      const offset = y + 180;
      for (const s of sections) {
        const rect = s.getBoundingClientRect();
        const top = rect.top + y;
        if (offset >= top) activeId = s.id;
      }

      if (y + window.innerHeight >= document.documentElement.scrollHeight - 40) {
        activeId = 'contact';
      }

      navLinks.forEach(link => {
        const match = link.getAttribute('href') === `#${activeId}`;
        link.classList.toggle('active', match);
      });

      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ==========================================================================
   STICKY NOTE
   ========================================================================== */
function initStickyNote() {
  const note = document.getElementById('heroStickyNote');
  const dismiss = document.getElementById('dismissStickyBtn');
  if (!note) return;

  try {
    if (sessionStorage.getItem('sujal-sticky-dismissed') === '1') {
      note.classList.add('is-dismissed');
    }
  } catch (e) {}

  dismiss?.addEventListener('click', () => {
    note.classList.add('is-dismissed');
    try { sessionStorage.setItem('sujal-sticky-dismissed', '1'); } catch (e) {}
  });

  document.getElementById('stickyDrawBtn')?.addEventListener('click', () => {
    window.toggleDoodleMode?.(true);
  });
  document.getElementById('stickyCmdBtn')?.addEventListener('click', () => {
    window.openCommandPalette?.();
  });
}

/* ==========================================================================
   LIVE JALANDHAR IST CLOCK
   ========================================================================== */
function initLocalClock() {
  const heroClock = document.getElementById('heroLocalTime');
  const footerClock = document.getElementById('footerLocalTime');
  if (!heroClock && !footerClock) return;

  function update() {
    try {
      const now = new Date();
      const shortTime = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(now);
      const fullTime = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(now);
      if (heroClock) heroClock.textContent = `${shortTime} IST`;
      if (footerClock) footerClock.textContent = `${fullTime} IST`;
    } catch (e) {}
  }

  update();
  setInterval(update, 1000);
}

/* ==========================================================================
   WAVE HORIZON PARTICLES
   ========================================================================== */
function initWaveParticles() {
  const canvas = document.getElementById('waveParticlesTop');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let dots = [];
  let w = 0, h = 0;

  function seed() {
    const rect = canvas.parentElement.getBoundingClientRect();
    w = rect.width || window.innerWidth;
    h = rect.height || 90;
    setupDpiCanvas(canvas, w, h);
    const count = Math.min(48, Math.max(18, Math.floor(w / 32)));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.85,
      r: 0.9 + Math.random() * 1.8,
      speed: 0.12 + Math.random() * 0.25,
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
      if (d.x > w + 4) d.x = -4;
      const py = d.y + Math.sin(ts * 0.0012 + d.phase) * 4;
      const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(ts * 0.002 + d.phase));
      ctx.beginPath();
      ctx.arc(d.x, py, d.r, 0, Math.PI * 2);
      ctx.fillStyle = p.accent;
      ctx.globalAlpha = alpha;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ==========================================================================
   INTERACTIVE HALFTONE DOT-MATRIX "SK" MONOGRAM (About section)
   ========================================================================== */
function initHalftoneMonogram() {
  const canvas = document.getElementById('halftoneCanvas');
  if (!canvas) return;

  const ptr = { x: -999, y: -999 };
  let grid = [];
  let cw = 300, ch = 220;

  function buildPoints() {
    const rect = canvas.getBoundingClientRect();
    cw = rect.width || 300;
    ch = rect.height || 220;
    setupDpiCanvas(canvas, cw, ch);

    // Offscreen text mask for "SK"
    const off = document.createElement('canvas');
    off.width = Math.floor(cw);
    off.height = Math.floor(ch);
    const octx = off.getContext('2d');
    octx.fillStyle = '#000';
    octx.fillRect(0, 0, off.width, off.height);
    octx.fillStyle = '#fff';
    octx.font = `700 ${Math.floor(Math.min(cw * 0.48, ch * 0.66))}px "Space Grotesk", sans-serif`;
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.fillText('SK', off.width / 2, off.height / 2 + 4);

    const img = octx.getImageData(0, 0, off.width, off.height).data;
    grid = [];
    const gap = 9;
    for (let y = gap / 2; y < off.height; y += gap) {
      for (let x = gap / 2; x < off.width; x += gap) {
        const idx = (Math.floor(y) * off.width + Math.floor(x)) * 4;
        const bright = img[idx] / 255;
        const cx = x - off.width / 2;
        const cy = y - off.height / 2;
        const dist = Math.hypot(cx, cy);
        const maxR = Math.min(off.width, off.height) * 0.47;
        const ring = Math.abs(dist - maxR) < 7;
        grid.push({ x, y, bright, ring, phase: Math.random() * Math.PI * 2 });
      }
    }
  }

  buildPoints();
  if ('ResizeObserver' in window) {
    new ResizeObserver(buildPoints).observe(canvas);
  }

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    ptr.x = e.clientX - r.left;
    ptr.y = e.clientY - r.top;
  });
  canvas.addEventListener('pointerleave', () => {
    ptr.x = -999;
    ptr.y = -999;
  });

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw(ts) {
    const ctx = canvas.getContext('2d');
    const p = getPalette();
    ctx.clearRect(0, 0, cw, ch);

    for (const dot of grid) {
      const d = Math.hypot(dot.x - ptr.x, dot.y - ptr.y);
      const lift = d < 64 ? (1 - d / 64) : 0;
      const wave = prefersReduced ? 0 : Math.sin(ts * 0.002 + dot.phase) * 0.35;

      let r = 1.15;
      let fill = p.grid;
      let alpha = 0.55;

      if (dot.bright > 0.35) {
        r = 2.6 + wave * 0.5 + lift * 1.9;
        fill = p.accent;
        alpha = 0.92;
      } else if (dot.ring) {
        r = 1.7 + lift * 1.2;
        fill = p.muted;
        alpha = 0.45 + lift * 0.4;
      } else if (lift > 0.05) {
        r = 1.2 + lift * 1.4;
        fill = p.accent;
        alpha = 0.25 + lift * 0.5;
      }

      ctx.beginPath();
      ctx.arc(dot.x, dot.y, Math.max(0.8, r), 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.globalAlpha = alpha;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!prefersReduced) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

/* ==========================================================================
   SCROLL-ILLUMINATED ABOUT PARAGRAPHS
   ========================================================================== */
function initScrollIlluminatedAbout() {
  const paras = Array.from(document.querySelectorAll('#editorialAbout .editorial-p'));
  if (!paras.length) return;

  function update() {
    const mid = window.innerHeight * 0.62;
    paras.forEach((p, idx) => {
      const rect = p.getBoundingClientRect();
      const lit = idx === 0 || rect.top < mid;
      p.classList.toggle('is-lit', lit);
    });
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ==========================================================================
   INTERACTIVE JOURNEY TIMELINE
   ========================================================================== */
const journeyChapters = [
  {
    num: '2025',
    unit: 'chapter 01',
    kicker: 'NIT Jalandhar · Foundations',
    title: 'Started B.Tech in Mathematics & Computing',
    body: 'Joined NIT Jalandhar, built strong mathematical roots (Linear Algebra, Discrete Math, Probability), started C++ STL & LeetCode problem solving, and earned a 9.02 CGPA (top 10% of the batch).',
    tags: ['C++ STL', 'Python', '9.02 CGPA', 'Discrete Math']
  },
  {
    num: "Jan '26",
    unit: 'chapter 02',
    kicker: 'Mobile Engineering · First Major App',
    title: 'Shipped Sanjeevani & AstroTrack in Flutter',
    body: 'Built Sanjeevani (cross-platform herbal wellness app with Firebase Auth, Firestore & Material 3) and AstroTrack (offline-first star tracker using Hipparcos J2000 spherical trigonometry).',
    tags: ['Flutter', 'Dart', 'Firebase', 'Material 3']
  },
  {
    num: "May '26",
    unit: 'chapter 03',
    kicker: 'Open Source & Hackathons',
    title: 'GSSoC Contributor & Multi-Agent AI Builder',
    body: 'Contributed to open-source repos in GirlScript Summer of Code, ranked Top 10 nationwide at the BIS Innovation Hackathon, and built a LangGraph multi-agent dev team for Flip the Switch.',
    tags: ['GSSoC', 'LangGraph', 'BIS Top 10', 'Git Workflows']
  },
  {
    num: "Sep '26",
    unit: 'chapter 04',
    kicker: 'Applied AI & Cloud Pipelines',
    title: 'Financial RAG Engine & ISRO IIRS Certification',
    body: 'Built an end-to-end SEC 10-K/10-Q intelligence platform using PyMuPDF4LLM, Azure AI Search hybrid retrieval, GPT-4o extraction, PostgreSQL & FastAPI — alongside ISRO IIRS AI/ML training.',
    tags: ['FastAPI', 'Azure OpenAI', 'PostgreSQL', 'ISRO IIRS']
  },
  {
    num: 'Now →',
    unit: 'chapter 05',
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
  const tlNum = document.getElementById('tlNumber');
  const tlUnit = document.getElementById('tlUnit');
  const tlKicker = document.getElementById('tlKicker');
  const tlTitle = document.getElementById('tlTitle');
  const tlBody = document.getElementById('tlBody');
  const tlTags = document.getElementById('tlTags');

  if (!tabs.length || !panel) return;

  function selectStep(idx) {
    const ch = journeyChapters[idx];
    if (!ch) return;

    tabs.forEach((t, i) => {
      t.classList.toggle('active', i === idx);
      t.classList.toggle('is-past', i < idx);
      t.setAttribute('aria-selected', String(i === idx));
    });

    if (fill) {
      fill.style.width = `${(idx / (tabs.length - 1)) * 100}%`;
    }

    panel.classList.add('is-switching');
    setTimeout(() => {
      if (tlNum) tlNum.textContent = ch.num;
      if (tlUnit) tlUnit.textContent = ch.unit;
      if (tlKicker) tlKicker.textContent = ch.kicker;
      if (tlTitle) tlTitle.textContent = ch.title;
      if (tlBody) tlBody.textContent = ch.body;
      if (tlTags) tlTags.innerHTML = ch.tags.map(t => `<span class="mono-tag">${t}</span>`).join('');
      panel.classList.remove('is-switching');
    }, 150);
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const idx = parseInt(tab.getAttribute('data-step'), 10);
      selectStep(idx);
    });
  });
}

/* ==========================================================================
   PROJECT FILTERS
   ========================================================================== */
function initProjectFilters() {
  const btns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');

      cards.forEach(card => {
        const cats = card.getAttribute('data-category') || '';
        const show = filter === 'all' || cats.includes(filter);
        card.classList.toggle('is-hidden', !show);
      });
    });
  });
}

/* ==========================================================================
   PROJECT DATABASE & OS-STYLE PREVIEW MODAL
   ========================================================================== */
const projectKeys = ['investintel', 'matching_engine', 'sanjeevani', 'astrotrack', 'multiagent', 'aditya'];

const projectDatabase = {
  investintel: {
    title: 'Financial Intelligence & RAG Engine',
    category: 'AI / Backend Engineering',
    status: 'Resume Core · 2026',
    phases: '6 of 6 phases closed (100%)',
    github: 'https://github.com/Sujal01go/AI-Invester-intelligence-platform',
    overview: 'An AI-powered financial filing intelligence platform that converts SEC 10-K/10-Q corporate disclosures into structured Markdown, builds hybrid keyword + vector indexes in Azure AI Search, and extracts quantitative KPIs into PostgreSQL using FastAPI and GPT-4o.',
    technologies: ['Python', 'FastAPI', 'Azure OpenAI', 'Azure AI Search', 'PostgreSQL', 'Docker', 'PyMuPDF4LLM', 'GPT-4o'],
    keyFeatures: [
      'PyMuPDF4LLM PDF-to-Markdown ingestion preserving financial tables, headings, and disclosure context.',
      'Hybrid BM25 keyword and vector retrieval via Azure AI Search for grounded evidence retrieval.',
      'Structured extraction of revenue, net income, cash flow, and risk factors persisted into PostgreSQL via GPT-4o.',
      'FastAPI REST endpoints and analytics UI for fiscal-year scoping and cross-company comparison.'
    ],
    architecture: '10-K/10-Q PDFs → PyMuPDF4LLM → Azure AI Search (Hybrid) → GPT-4o Extraction → PostgreSQL → FastAPI'
  },
  matching_engine: {
    title: 'Exchange Matching Engine',
    category: 'C++ / Systems Programming',
    status: 'Resume Core · In Progress',
    phases: '3 of 6 phases closed (50%)',
    github: 'https://github.com/Sujal01go',
    overview: 'A modern C++ systems-programming simulation of core financial exchange operations: order intake, L3 order-book management, price-time priority (FIFO) matching, and trade execution.',
    technologies: ['C++', 'STL', 'L3 Order Book', 'Price-Time Priority', 'CMake'],
    keyFeatures: [
      'L3 order book simulation supporting buy/sell limit and market order management.',
      'Price-time priority (FIFO) matching core and deterministic execution paths.',
      'Cache-conscious data structures exploring object lifetime and memory layout trade-offs.',
      'Honest build status: performance benchmarks are intentionally omitted until verified.'
    ],
    architecture: 'Order Intake → FIFO Matching Core → Cache-Conscious Order Book → Execution Dispatcher'
  },
  sanjeevani: {
    title: 'Sanjeevani — Herbal Wellness App',
    category: 'Mobile App / Healthcare',
    status: 'Resume Core · Jan–Feb 2026',
    phases: '5 of 5 phases closed (100%)',
    github: 'https://github.com/Sujal01go/sanjeevani',
    overview: 'Built a cross-platform Flutter wellness application with symptom-based medicinal herb recommendations, Firebase Authentication, user profiles, and cart-management workflows across Android, iOS, and Web.',
    technologies: ['Flutter', 'Dart', 'Firebase Auth', 'Cloud Firestore', 'Material Design 3'],
    keyFeatures: [
      'Single-codebase cross-platform delivery across Android, iOS, and Web using Flutter & Dart.',
      'Symptom-to-herb recommendation engine matching user needs to medicinal plants.',
      'Secure authentication and profile flows powered by Firebase Authentication.',
      'Persistent cart-management and application state backed by Cloud Firestore.'
    ],
    architecture: 'Flutter Material 3 UI → Symptom Matching Engine → Firebase Auth & Cloud Firestore → Cart Flow'
  },
  astrotrack: {
    title: 'AstroTrack — Star Tracker Engine',
    category: 'Applied Math / Mobile Systems',
    status: 'Complete · Offline First',
    phases: '5 of 5 phases closed (100%)',
    github: 'https://github.com/Sujal01go/star-tracker',
    overview: 'An offline-first mobile astronomy application built with Flutter and Dart that transforms raw Hipparcos & Yale Bright Star catalogue coordinates into local horizontal Alt/Az coordinates via spherical trigonometry and AR sensor attitude tracking.',
    technologies: ['Flutter', 'Dart', 'Hipparcos Catalogue', 'Spherical Trig', 'AR Sensors'],
    keyFeatures: [
      'Real-time conversion from J2000.0 RA/Dec epoch to local Altitude & Azimuth.',
      'Local Sidereal Time (LST) and GMST orbital mechanics calculations entirely offline.',
      'Device orientation sensor fusion for augmented reality night-sky alignment.'
    ],
    architecture: 'Hipparcos Catalog → Spherical Coord Transform → Sensor Fusion → Canvas Renderer'
  },
  multiagent: {
    title: 'Autonomous Multi-Agent Engineering Team',
    category: 'AI Multi-Agent Systems',
    status: 'Flip the Switch Hackathon',
    phases: '4 of 4 phases closed (100%)',
    github: 'https://github.com/Sujal01go/switch-hackathon',
    overview: 'A collaborative multi-agent developer collective where autonomous AI agents (Planner, Coder, Reviewer, and QA) coordinate over Telegram using Switch protocol, orchestrated with LangGraph state machines and SQLite checkpointers.',
    technologies: ['Python', 'LangGraph', 'Switch Protocol', 'Telegram Bot API', 'SQLite'],
    keyFeatures: [
      'Role-specialized agents: Product Planner, Senior Coder, Reviewer, and QA.',
      'Deterministic turn-taking and state rollback managed via LangGraph StateGraph.',
      'Persistent conversation and workflow checkpointing backed by SQLite.'
    ],
    architecture: 'Telegram → Switch Gateway → LangGraph State Machine → Worker Agents → Output Diff'
  },
  aditya: {
    title: 'Aditya-L1 Solar Flare Forecasting',
    category: 'ML Research / Space Science',
    status: 'Research Interest · Active',
    phases: '2 of 5 phases closed (40%)',
    github: 'https://github.com/Sujal01go',
    overview: 'Machine learning research exploring solar flare nowcasting and prediction using multi-spectral X-ray time-series observations from SoLEXS (soft X-ray) and HEL1OS (hard X-ray) instruments aboard ISRO’s Aditya-L1 observatory.',
    technologies: ['Python', 'Time-Series', 'Transformers', 'ISRO Datasets'],
    keyFeatures: [
      'Multi-instrument X-ray flux waveform temporal alignment.',
      'Self-attention Transformer exploring pre-flare magnetic and flux correlations.'
    ],
    architecture: 'ISRO Telemetry → Waveform Alignment → Temporal Transformer → Flare Probability'
  }
};

let currentModalProjectId = null;

function openProjectModal(projectId) {
  const modalOverlay = document.getElementById('projectModal');
  const modalBody = document.getElementById('modalBody');
  const winTitle = document.getElementById('modalWindowTitle');
  const project = projectDatabase[projectId];
  if (!modalOverlay || !modalBody || !project) return;

  currentModalProjectId = projectId;
  if (winTitle) winTitle.textContent = `Preview — ${project.title}`;

  modalBody.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;margin-bottom:0.65rem;">
      <span class="pill-chip pill-blue">${project.category}</span>
      <span class="pill-chip pill-green">${project.status}</span>
      <span class="mono-tag">${project.phases}</span>
    </div>
    <h2 style="font-family:var(--font-display);font-size:clamp(1.3rem,3vw,1.65rem);margin:0 0 1rem 0;letter-spacing:-0.025em;">${project.title}</h2>

    <div class="modal-canvas-box">
      <canvas id="modalSpecimenCanvas" aria-label="${project.title} live simulation"></canvas>
      <div class="media-hud-top">
        <span class="hud-chip hud-live"><span class="hud-dot"></span> LIVE SIMULATION</span>
        <span class="hud-chip">60 FPS</span>
      </div>
    </div>

    <div class="modal-section">
      <h3>Overview</h3>
      <p>${project.overview}</p>
    </div>

    <div class="modal-section">
      <h3>Key Engineering Highlights</h3>
      <ul>${project.keyFeatures.map(f => `<li>${f}</li>`).join('')}</ul>
    </div>

    <div class="modal-section">
      <h3>Architecture Flow</h3>
      <div class="modal-arch">${project.architecture}</div>
    </div>

    <div class="modal-section">
      <h3>Tech Stack</h3>
      <div style="display:flex;flex-wrap:wrap;gap:0.4rem;">
        ${project.technologies.map(t => `<span class="mono-tag">${t}</span>`).join('')}
      </div>
    </div>

    <div style="display:flex;flex-wrap:wrap;gap:0.65rem;padding-top:1rem;border-top:1px solid var(--border);">
      <a href="${project.github}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="flex:1;">
        View on GitHub ↗
      </a>
      <button type="button" class="btn btn-ghost" id="modalCopyGithubBtn">Copy Link</button>
    </div>
  `;

  document.getElementById('modalCopyGithubBtn')?.addEventListener('click', () => {
    copyText(project.github, 'GitHub URL');
  });

  modalOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
  setTimeout(() => startModalSimulation(projectId), 30);
}

window.openProjectModal = openProjectModal;

function initProjectModal() {
  const modalOverlay = document.getElementById('projectModal');
  if (!modalOverlay) return;

  function closeModal() {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
    currentModalProjectId = null;
    stopModalSimulation();
  }

  function stepModal(delta) {
    if (!currentModalProjectId) return;
    const idx = projectKeys.indexOf(currentModalProjectId);
    const nextIdx = (idx + delta + projectKeys.length) % projectKeys.length;
    openProjectModal(projectKeys[nextIdx]);
  }

  document.querySelectorAll('[data-project-trigger]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openProjectModal(el.getAttribute('data-project-trigger'));
    });
    if (el.getAttribute('role') === 'button') {
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openProjectModal(el.getAttribute('data-project-trigger'));
        }
      });
    }
  });

  document.getElementById('modalCloseBtn')?.addEventListener('click', closeModal);
  document.getElementById('modalDotClose')?.addEventListener('click', closeModal);
  document.getElementById('modalPrevBtn')?.addEventListener('click', () => stepModal(-1));
  document.getElementById('modalNextBtn')?.addEventListener('click', () => stepModal(1));

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (!modalOverlay.classList.contains('active')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') stepModal(-1);
    if (e.key === 'ArrowRight') stepModal(1);
  });
}

/* ==========================================================================
   SPOTLIGHT / COMMAND PALETTE (Ctrl+K / Cmd+K)
   ========================================================================== */
function initCommandPalette() {
  const overlay = document.getElementById('cmdOverlay');
  const input = document.getElementById('cmdInput');
  const list = document.getElementById('cmdList');
  if (!overlay || !input || !list) return;

  const actions = [
    { group: 'Projects', label: 'Financial Intelligence & RAG Engine', meta: 'AI · 100%', run: () => openProjectModal('investintel') },
    { group: 'Projects', label: 'Exchange Matching Engine', meta: 'C++ · 50%', run: () => openProjectModal('matching_engine') },
    { group: 'Projects', label: 'Sanjeevani — Herbal Wellness App', meta: 'Flutter', run: () => openProjectModal('sanjeevani') },
    { group: 'Projects', label: 'AstroTrack — Star Tracker Engine', meta: 'Applied Math', run: () => openProjectModal('astrotrack') },
    { group: 'Projects', label: 'Multi-Agent Engineering Team', meta: 'LangGraph', run: () => openProjectModal('multiagent') },
    { group: 'Projects', label: 'Aditya-L1 Solar Flare Forecasting', meta: 'Research', run: () => openProjectModal('aditya') },
    { group: 'Navigate', label: 'Go to About', meta: '#about', run: () => jumpTo('#about') },
    { group: 'Navigate', label: 'Go to My Journey', meta: '#journey', run: () => jumpTo('#journey') },
    { group: 'Navigate', label: 'Go to Projects', meta: '#projects', run: () => jumpTo('#projects') },
    { group: 'Navigate', label: 'Go to Experience', meta: '#experience', run: () => jumpTo('#experience') },
    { group: 'Navigate', label: 'Go to Education & Live Stats', meta: '#education', run: () => jumpTo('#education') },
    { group: 'Navigate', label: 'Go to Skills & Toolbox', meta: '#skills', run: () => jumpTo('#skills') },
    { group: 'Navigate', label: 'Go to FAQ', meta: '#faq', run: () => jumpTo('#faq') },
    { group: 'Navigate', label: 'Go to Contact', meta: '#contact', run: () => jumpTo('#contact') },
    { group: 'Actions', label: 'Toggle Night / Paper Theme', meta: 'theme', run: () => toggleTheme() },
    { group: 'Actions', label: 'Toggle Sketch / Doodle Mode', meta: 'draw', run: () => window.toggleDoodleMode?.(true) },
    { group: 'Actions', label: 'Copy Email Address', meta: 'sg127952@gmail.com', run: () => copyText('sg127952@gmail.com', 'Email') },
    { group: 'Actions', label: 'Copy Phone Number', meta: '+91-7858040272', run: () => copyText('+91-7858040272', 'Phone') },
    { group: 'Actions', label: 'Download Résumé (PDF)', meta: 'PDF', run: () => triggerDownload('assets/resume/Sujal_Kumar_Resume.pdf', 'Sujal_Kumar_Resume.pdf') },
    { group: 'Elsewhere', label: 'Open GitHub Profile', meta: '@Sujal01go', run: () => window.open('https://github.com/Sujal01go', '_blank', 'noopener') },
    { group: 'Elsewhere', label: 'Open LinkedIn Profile', meta: 'linkedin', run: () => window.open('https://www.linkedin.com/in/sujal-gupta-4198b9368/', '_blank', 'noopener') },
    { group: 'Elsewhere', label: 'Open LeetCode Profile', meta: '@sujal01go', run: () => window.open('https://leetcode.com/u/sujal01go/', '_blank', 'noopener') }
  ];

  let filtered = actions;
  let selectedIdx = 0;

  function jumpTo(sel) {
    document.querySelector(sel)?.scrollIntoView({ behavior: 'smooth' });
  }

  function triggerDownload(href, filename) {
    const a = document.createElement('a');
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function render() {
    if (!filtered.length) {
      list.innerHTML = `<div class="cmd-empty">No matching commands found.</div>`;
      return;
    }

    let lastGroup = '';
    const html = [];
    filtered.forEach((item, i) => {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        html.push(`<div class="cmd-group-label">${item.group}</div>`);
      }
      html.push(
        `<button type="button" class="cmd-item ${i === selectedIdx ? 'is-selected' : ''}" data-cmd-idx="${i}" role="option" aria-selected="${i === selectedIdx}">
          <strong>${item.label}</strong>
          <small>${item.meta}</small>
        </button>`
      );
    });
    list.innerHTML = html.join('');

    list.querySelectorAll('.cmd-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-cmd-idx'), 10);
        execute(idx);
      });
    });

    list.querySelector('.is-selected')?.scrollIntoView({ block: 'nearest' });
  }

  function execute(idx) {
    const item = filtered[idx];
    if (!item) return;
    close();
    item.run();
  }

  function open() {
    overlay.classList.add('active');
    input.value = '';
    filtered = actions;
    selectedIdx = 0;
    render();
    setTimeout(() => input.focus(), 20);
  }

  function close() {
    overlay.classList.remove('active');
  }

  window.openCommandPalette = open;

  document.getElementById('cmdTriggerBtn')?.addEventListener('click', open);
  document.getElementById('dockSearchBtn')?.addEventListener('click', open);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    filtered = q
      ? actions.filter(a => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q) || a.meta.toLowerCase().includes(q))
      : actions;
    selectedIdx = 0;
    render();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIdx = (selectedIdx + 1) % Math.max(1, filtered.length);
      render();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIdx = (selectedIdx - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length);
      render();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      execute(selectedIdx);
    } else if (e.key === 'Escape') {
      close();
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      overlay.classList.contains('active') ? close() : open();
    } else if (e.key === 'Escape' && overlay.classList.contains('active')) {
      close();
    }
  });
}

/* ==========================================================================
   INTERACTIVE DOODLE / SKETCH MODE (jawadOS inspired)
   ========================================================================== */
function initDoodleMode() {
  const canvas = document.getElementById('doodleCanvas');
  const toolbar = document.getElementById('doodleToolbar');
  const toggleBtn = document.getElementById('doodleToggleBtn');
  const dockBtn = document.getElementById('dockDrawBtn');
  const mobileBtn = document.getElementById('mobileDoodleBtn');
  if (!canvas || !toolbar) return;

  const ctx = canvas.getContext('2d');
  let active = false;
  let drawing = false;
  let color = '#3b82f6';
  let lastX = 0, lastY = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const snapshot = canvas.width > 0 ? canvas.toDataURL() : null;
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (snapshot) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, window.innerWidth, window.innerHeight);
      img.src = snapshot;
    }
  }

  resize();
  window.addEventListener('resize', resize);

  function setMode(on) {
    active = on;
    canvas.classList.toggle('is-active', active);
    toolbar.hidden = !active;
    toggleBtn?.classList.toggle('is-active', active);
    dockBtn?.classList.toggle('active', active);
    if (active) showToast('Sketch mode on — draw anywhere!');
  }

  window.toggleDoodleMode = (force) => setMode(typeof force === 'boolean' ? force : !active);

  toggleBtn?.addEventListener('click', () => setMode(!active));
  dockBtn?.addEventListener('click', () => setMode(!active));
  mobileBtn?.addEventListener('click', () => {
    document.getElementById('mobileNav')?.classList.remove('open');
    setMode(!active);
  });

  document.getElementById('doodleCloseBtn')?.addEventListener('click', () => setMode(false));
  document.getElementById('doodleClearBtn')?.addEventListener('click', () => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    showToast('Canvas cleared');
  });

  toolbar.querySelectorAll('.doodle-swatch').forEach(sw => {
    sw.addEventListener('click', () => {
      toolbar.querySelectorAll('.doodle-swatch').forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
      color = sw.getAttribute('data-color');
    });
  });

  function strokeColor() {
    return color === 'auto' ? getPalette().ink : color;
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (!active) return;
    drawing = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drawing || !active) return;
    ctx.strokeStyle = strokeColor();
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(e.clientX, e.clientY);
    ctx.stroke();
    lastX = e.clientX;
    lastY = e.clientY;
  });

  const endDraw = () => { drawing = false; };
  canvas.addEventListener('pointerup', endDraw);
  canvas.addEventListener('pointercancel', endDraw);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && active) setMode(false);
  });
}

/* ==========================================================================
   CONTACT CONTROLS (Copy email + Inline Message Drawer)
   ========================================================================== */
function initContactControls() {
  document.querySelectorAll('[data-copy-email]').forEach(btn => {
    btn.addEventListener('click', () => copyText('sg127952@gmail.com', 'Email'));
  });

  const drawer = document.getElementById('messageDrawer');
  const openBtn = document.getElementById('openMessageBtn');
  const closeBtn = document.getElementById('closeMessageBtn');

  openBtn?.addEventListener('click', () => {
    if (!drawer) return;
    drawer.hidden = !drawer.hidden;
    if (!drawer.hidden) {
      drawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      document.getElementById('msgName')?.focus();
    }
  });

  closeBtn?.addEventListener('click', () => {
    if (drawer) drawer.hidden = true;
  });

  const form = document.getElementById('contactForm');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('[name="name"]').value.trim();
    const email = form.querySelector('[name="email"]').value.trim();
    const message = form.querySelector('[name="message"]').value.trim();
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Hi Sujal,\n\n${message}\n\nFrom: ${name} (${email})`);
    showToast('Opening your email client...');
    setTimeout(() => {
      window.location.href = `mailto:sg127952@gmail.com?subject=${subject}&body=${body}`;
    }, 350);
  });
}

/* ==========================================================================
   VISITOR COUNTER
   ========================================================================== */
function initVisitorCounter() {
  const img = document.querySelector('.visitor-badge-img');
  if (!img) return;
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || window.location.protocol === 'file:') {
    const wrap = document.getElementById('visitorWrap');
    if (wrap) wrap.style.display = 'none';
    return;
  }
  const base = 'https://api.visitorbadge.io/api/visitors?path=https%3A%2F%2Fsujal01go.github.io&label=views&labelColor=%23181c26&countColor=%233b82f6&style=flat';
  img.src = `${base}&_t=${Date.now()}`;
}

/* ==========================================================================
   LIVE CODING TELEMETRY (LeetCode & GitHub APIs)
   ========================================================================== */
async function initLiveCodingStats() {
  // 1. LeetCode
  try {
    let lc = null;
    try {
      const r = await fetch('https://alfa-leetcode-api.onrender.com/sujal01go/solved');
      if (r.ok) lc = await r.json();
    } catch (e) {
      const r2 = await fetch('https://leetcode-api-faisalshohag.vercel.app/sujal01go');
      if (r2.ok) lc = await r2.json();
    }

    if (lc) {
      const total = lc.solvedProblem || lc.totalSolved || 239;
      const easy = lc.easySolved || 102;
      const med = lc.mediumSolved || 125;
      const hard = lc.hardSolved || 12;

      const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      setTxt('lcTotalSolved', total);
      setTxt('lcEasyCount', easy);
      setTxt('lcMediumCount', med);
      setTxt('lcHardCount', hard);
      setTxt('heroLeetCodeCount', `${total}+ LC solved`);
      setTxt('proofLcCount', `${total}+`);
      setTxt('aboutLcPill', `DSA (${total}+ LC)`);

      const bE = document.querySelector('.lc-easy');
      const bM = document.querySelector('.lc-med');
      const bH = document.querySelector('.lc-hard');
      if (bE && bM && bH && total > 0) {
        bE.style.width = `${((easy / total) * 100).toFixed(1)}%`;
        bM.style.width = `${((med / total) * 100).toFixed(1)}%`;
        bH.style.width = `${((hard / total) * 100).toFixed(1)}%`;
      }

      if (lc.acSubmissionNum?.[0] && lc.totalSubmissionNum?.[0]) {
        const ac = lc.acSubmissionNum[0].submissions;
        const tot = lc.totalSubmissionNum[0].submissions;
        if (tot > 0) setTxt('lcAcceptance', `${((ac / tot) * 100).toFixed(1)}%`);
      }
    }
  } catch (e) {}

  // 2. GitHub
  try {
    const userRes = await fetch('https://api.github.com/users/Sujal01go');
    if (userRes.ok) {
      const u = await userRes.json();
      if (u.public_repos !== undefined) {
        const el = document.getElementById('ghRepoCount');
        const pr = document.getElementById('proofRepoCount');
        if (el) el.textContent = u.public_repos;
        if (pr) pr.textContent = u.public_repos;
      }
      if (u.followers !== undefined) {
        const el = document.getElementById('ghFollowersCount');
        if (el) el.textContent = u.followers;
      }
    }

    const reposRes = await fetch('https://api.github.com/users/Sujal01go/repos?sort=pushed&per_page=10');
    if (reposRes.ok) {
      const repos = await reposRes.json();
      if (Array.isArray(repos) && repos.length > 0) {
        const stars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
        const starEl = document.getElementById('ghStarCount');
        if (starEl && stars > 0) starEl.textContent = stars;

        const container = document.getElementById('ghRecentRepos');
        if (container) {
          const top = repos.filter(r => !r.fork && r.name !== 'Sujal01go').slice(0, 4);
          if (top.length > 0) {
            container.innerHTML = top.map(r => `
              <a href="${r.html_url}" target="_blank" rel="noopener noreferrer" class="repo-chip" title="${(r.description || r.name).replace(/"/g, '&quot;')}">
                <span>${r.name}</span>
                ${r.language ? `<small>${r.language}</small>` : ''}
              </a>
            `).join('');
          }
        }
      }
    }
  } catch (e) {}
}

/* ==========================================================================
   THEME-AWARE 60 FPS PROCEDURAL PROJECT SIMULATIONS
   ========================================================================== */
const activeSpecimenRafs = new Map();
let modalSpecimenRaf = null;

const specimenRenderers = {
  // 1. RAG Vector Space & Cosine Retrieval
  investintel(ctx, w, h, t) {
    const p = getPalette();
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = p.grid;
    ctx.lineWidth = 0.8;
    const step = 28;
    for (let x = 0; x < w; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    const clusters = [
      { name: '10-K Filings', x: w * 0.28, y: h * 0.39, color: p.accent },
      { name: 'Risk Factors', x: w * 0.76, y: h * 0.33, color: p.violet },
      { name: 'Financial KPIs', x: w * 0.60, y: h * 0.71, color: p.emerald }
    ];

    clusters.forEach((c, idx) => {
      ctx.fillStyle = c.color;
      for (let i = 0; i < 7; i++) {
        const angle = (i / 7) * Math.PI * 2 + idx * 1.3;
        const rad = 14 + (i % 3) * 6;
        ctx.globalAlpha = 0.32;
        ctx.beginPath();
        ctx.arc(c.x + Math.cos(angle) * rad, c.y + Math.sin(angle) * rad, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.fillStyle = p.muted;
      ctx.textAlign = 'center';
      ctx.fillText(c.name, c.x, c.y - 11);
    });

    const cycle = 3000;
    const phase = (t % cycle) / cycle;
    const target = clusters[Math.floor((t / cycle) % clusters.length)];
    const qx = w * 0.14 + (target.x - w * 0.14) * Math.min(phase * 1.4, 1);
    const qy = h * 0.84 + (target.y - h * 0.84) * Math.min(phase * 1.4, 1);

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(w * 0.14, h * 0.84);
    ctx.lineTo(qx, qy);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(qx, qy, 5, 0, Math.PI * 2);
    ctx.fillStyle = p.accent;
    ctx.fill();

    if (phase > 0.62) {
      const r = (phase - 0.62) * 52;
      ctx.beginPath();
      ctx.arc(target.x, target.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = p.accent;
      ctx.globalAlpha = Math.max(0, 1 - (phase - 0.62) * 2.6);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  },

  // 2. L3 Order Book Ladder & FIFO Execution
  matching_engine(ctx, w, h, t) {
    const p = getPalette();
    ctx.clearRect(0, 0, w, h);
    const midX = w * 0.5;

    ctx.strokeStyle = p.line;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(midX, 22); ctx.lineTo(midX, h - 22); ctx.stroke();

    const levels = 5;
    const barH = 12;
    const gap = 7;
    const startY = (h - levels * (barH + gap)) / 2;

    for (let i = 0; i < levels; i++) {
      const y = startY + i * (barH + gap);
      const bidVol = 30 + 34 * Math.sin(t * 0.003 + i * 1.1) + 20 * (levels - i);
      const askVol = 30 + 34 * Math.cos(t * 0.003 + i * 0.9) + 20 * (levels - i);
      const maxW = midX * 0.66;

      const bidW = Math.min((bidVol / 120) * maxW, maxW);
      const askW = Math.min((askVol / 120) * maxW, maxW);

      ctx.fillStyle = p.emeraldBg;
      ctx.fillRect(midX - bidW - 8, y, bidW, barH);
      ctx.fillStyle = p.emerald;
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText((104.25 - i * 0.05).toFixed(2), midX - bidW - 13, y + 9.5);

      ctx.fillStyle = p.roseBg;
      ctx.fillRect(midX + 8, y, askW, barH);
      ctx.fillStyle = p.rose;
      ctx.textAlign = 'left';
      ctx.fillText((104.28 + i * 0.05).toFixed(2), midX + askW + 13, y + 9.5);
    }

    const phase = (t % 1900) / 1900;
    if (phase < 0.35) {
      const alpha = Math.max(0, 1 - phase * 2.8);
      const badgeY = startY + levels * (barH + gap) + 4;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.accentSoft;
      ctx.fillRect(midX - 72, badgeY, 144, 18);
      ctx.strokeStyle = p.accent;
      ctx.strokeRect(midX - 72, badgeY, 144, 18);
      ctx.font = '700 8.5px "JetBrains Mono", monospace';
      ctx.fillStyle = p.accent;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('MATCH: 200 @ 104.28', midX, badgeY + 9);
      ctx.textBaseline = 'alphabetic';
      ctx.globalAlpha = 1;
    }
  },

  // 3. Symptom-to-Herb Knowledge Graph
  sanjeevani(ctx, w, h, t) {
    const p = getPalette();
    ctx.clearRect(0, 0, w, h);
    const symptoms = ['Fatigue', 'Stress', 'Immunity', 'Digestion'];
    const herbs = ['Ashwagandha', 'Brahmi', 'Giloy', 'Tulsi'];

    const lx = w * 0.25;
    const rx = w * 0.73;
    const count = 4;
    const gap = (h - 32) / (count + 1);
    const activeIdx = Math.floor((t / 2100) % count);

    for (let i = 0; i < count; i++) {
      const sy = 16 + gap * (i + 1);
      for (let j = 0; j < count; j++) {
        const ty = 16 + gap * (j + 1);
        const isActive = i === activeIdx && j === activeIdx;
        ctx.beginPath();
        ctx.moveTo(lx, sy);
        ctx.bezierCurveTo(w * 0.45, sy, w * 0.55, ty, rx, ty);
        ctx.strokeStyle = isActive ? p.emerald : p.line;
        ctx.lineWidth = isActive ? 2.2 : 0.8;
        ctx.stroke();

        if (isActive) {
          const f = (t % 2100) / 2100;
          const bx = Math.pow(1 - f, 3) * lx + 3 * Math.pow(1 - f, 2) * f * (w * 0.45) + 3 * (1 - f) * Math.pow(f, 2) * (w * 0.55) + Math.pow(f, 3) * rx;
          const by = Math.pow(1 - f, 3) * sy + 3 * Math.pow(1 - f, 2) * f * sy + 3 * (1 - f) * Math.pow(f, 2) * ty + Math.pow(f, 3) * ty;
          ctx.beginPath();
          ctx.arc(bx, by, 4, 0, Math.PI * 2);
          ctx.fillStyle = p.emerald;
          ctx.fill();
        }
      }

      ctx.beginPath();
      ctx.arc(lx, sy, i === activeIdx ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = i === activeIdx ? p.emerald : p.muted;
      ctx.fill();
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = i === activeIdx ? p.ink : p.muted;
      ctx.fillText(symptoms[i], lx - 10, sy + 3);

      ctx.beginPath();
      ctx.arc(rx, sy, i === activeIdx ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = i === activeIdx ? p.emerald : p.muted;
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillText(herbs[i], rx + 10, sy + 3);
    }
  },

  // 4. Celestial Sphere Projection
  astrotrack(ctx, w, h, t) {
    const p = getPalette();
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    const cy = h * 0.52;
    const rx = Math.min(w, h) * 0.44;
    const ry = rx * 0.42;

    ctx.strokeStyle = p.line;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = p.accentSoft;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.78, rx * 0.78, 0, Math.PI, 0);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.fillStyle = p.muted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    [['N', cx, cy - ry - 9], ['S', cx, cy + ry + 9], ['E', cx + rx + 10, cy], ['W', cx - rx - 10, cy]].forEach(([ch, x, y]) => {
      ctx.fillText(ch, x, y);
    });

    const speed = t * 0.00055;
    let target = null;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + speed;
      const dec = ((i % 5) - 2) * 0.27;
      const sx = cx + Math.cos(a) * rx * (0.55 + 0.35 * Math.cos(dec));
      const sy = cy - Math.sin(dec) * rx * 0.58 + Math.sin(a) * ry * 0.65;
      ctx.beginPath();
      ctx.arc(sx, sy, i === 3 ? 3.5 : 1.9, 0, Math.PI * 2);
      ctx.fillStyle = i === 3 ? p.accent : p.muted;
      ctx.fill();
      if (i === 3) target = { x: sx, y: sy };
    }

    if (target) {
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(target.x, target.y, 9, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(target.x - 13, target.y); ctx.lineTo(target.x + 13, target.y);
      ctx.moveTo(target.x, target.y - 13); ctx.lineTo(target.x, target.y + 13);
      ctx.stroke();
      ctx.font = '600 8.5px "JetBrains Mono", monospace';
      ctx.fillStyle = p.accent;
      ctx.textAlign = 'left';
      ctx.fillText('HIP 11767', target.x + 13, target.y - 5);
    }
  },

  // 5. LangGraph Multi-Agent State Machine
  multiagent(ctx, w, h, t) {
    const p = getPalette();
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    const cy = h * 0.5;
    const r = Math.min(w, h) * 0.35;

    const agents = [
      { name: 'PLANNER', color: p.accent },
      { name: 'CODER', color: p.violet },
      { name: 'REVIEW', color: p.amber },
      { name: 'QA', color: p.emerald }
    ].map((a, i) => {
      const angle = (i / 4) * Math.PI * 2 - Math.PI / 2;
      return { ...a, x: cx + Math.cos(angle) * r * 1.25, y: cy + Math.sin(angle) * r * 0.85 };
    });

    ctx.strokeStyle = p.line;
    ctx.lineWidth = 1.2;
    agents.forEach((a, i) => {
      const next = agents[(i + 1) % agents.length];
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(next.x, next.y); ctx.stroke();
    });

    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fillStyle = p.surface;
    ctx.fill();
    ctx.strokeStyle = p.line;
    ctx.stroke();
    ctx.font = '700 7.5px "JetBrains Mono", monospace';
    ctx.fillStyle = p.muted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SQLITE', cx, cy);

    const prog = (t % 2800) / 2800;
    const edge = Math.floor(prog * 4);
    const frac = (prog * 4) % 1;
    const from = agents[edge];
    const to = agents[(edge + 1) % 4];
    ctx.beginPath();
    ctx.arc(from.x + (to.x - from.x) * frac, from.y + (to.y - from.y) * frac, 5, 0, Math.PI * 2);
    ctx.fillStyle = from.color;
    ctx.fill();

    agents.forEach((a, i) => {
      ctx.beginPath();
      ctx.arc(a.x, a.y, i === edge ? 8.5 : 6, 0, Math.PI * 2);
      ctx.fillStyle = a.color;
      ctx.fill();
      ctx.font = '700 8.5px "JetBrains Mono", monospace';
      ctx.fillStyle = p.ink;
      ctx.textAlign = 'center';
      ctx.fillText(a.name, a.x, a.y + (a.y > cy ? 17 : -14));
    });
  },

  // 6. Aditya-L1 Solar X-Ray Flux Waveform
  aditya(ctx, w, h, t) {
    const p = getPalette();
    ctx.clearRect(0, 0, w, h);
    const midY = h * 0.62;

    [
      { label: 'X-CLASS', y: h * 0.28, color: p.rose },
      { label: 'M-CLASS', y: h * 0.45, color: p.amber },
      { label: 'C-CLASS', y: h * 0.70, color: p.accent }
    ].forEach(th => {
      ctx.strokeStyle = th.color;
      ctx.globalAlpha = 0.28;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(12, th.y); ctx.lineTo(w - 12, th.y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.9;
      ctx.font = '600 7.5px "JetBrains Mono", monospace';
      ctx.fillStyle = th.color;
      ctx.textAlign = 'right';
      ctx.fillText(th.label, w - 14, th.y - 4);
    });
    ctx.globalAlpha = 1;

    ctx.beginPath();
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1.8;
    for (let x = 12; x < w - 12; x += 2) {
      const to = (x + t * 0.08) * 0.036;
      const bp = ((x + t * 0.04) % (w * 0.78)) / (w * 0.78);
      const spike = Math.exp(-Math.pow((bp - 0.5) * 8, 2)) * (h * 0.34);
      const y = midY - spike + Math.sin(to * 2.4) * 3.5 + Math.cos(to * 4.9) * 1.8;
      x === 12 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.beginPath();
    ctx.strokeStyle = p.amber;
    ctx.lineWidth = 1.2;
    for (let x = 12; x < w - 12; x += 3) {
      const to = (x + t * 0.08) * 0.036 + 1.2;
      const bp = ((x + t * 0.04) % (w * 0.78)) / (w * 0.78);
      const spike = Math.exp(-Math.pow((bp - 0.52) * 9, 2)) * (h * 0.28);
      const y = midY - spike + Math.sin(to * 3.8) * 2.5;
      x === 12 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    const scanW = 58;
    const sx = 16 + ((t % 3000) / 3000) * Math.max(10, w - 32 - scanW);
    ctx.fillStyle = p.accentSoft;
    ctx.fillRect(sx, 28, scanW, h - 56);
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1;
    ctx.strokeRect(sx, 28, scanW, h - 56);
    ctx.font = '700 7px "JetBrains Mono", monospace';
    ctx.fillStyle = p.accent;
    ctx.textAlign = 'center';
    ctx.fillText('ATTN', sx + scanW / 2, 40);
  }
};

function startSpecimen(canvas) {
  stopSpecimen(canvas);
  const renderer = specimenRenderers[canvas.getAttribute('data-anim')];
  if (!renderer) return;

  const wrap = canvas.parentElement;
  let dpi = setupDpiCanvas(canvas, wrap.clientWidth || 360, wrap.clientHeight || 200);
  let start = null;

  function frame(ts) {
    if (!start) start = ts;
    const w = wrap.clientWidth || 360;
    const h = wrap.clientHeight || 200;
    if (Math.abs(w - dpi.w) > 2 || Math.abs(h - dpi.h) > 2) {
      dpi = setupDpiCanvas(canvas, w, h);
    }
    renderer(dpi.ctx, dpi.w, dpi.h, ts - start);
    activeSpecimenRafs.set(canvas, requestAnimationFrame(frame));
  }
  activeSpecimenRafs.set(canvas, requestAnimationFrame(frame));
}

function stopSpecimen(canvas) {
  if (activeSpecimenRafs.has(canvas)) {
    cancelAnimationFrame(activeSpecimenRafs.get(canvas));
    activeSpecimenRafs.delete(canvas);
  }
}

function initProjectSpecimens() {
  const canvases = document.querySelectorAll('.project-specimen-canvas');
  if (!canvases.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    const drawStatic = () => {
      canvases.forEach(canvas => {
        const renderer = specimenRenderers[canvas.getAttribute('data-anim')];
        if (!renderer) return;
        const wrap = canvas.parentElement;
        const dpi = setupDpiCanvas(canvas, wrap.clientWidth || 360, wrap.clientHeight || 200);
        renderer(dpi.ctx, dpi.w, dpi.h, 1200);
      });
    };
    drawStatic();
    window.addEventListener('portfolio-theme-change', drawStatic);
    return;
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const c = entry.target.querySelector('.project-specimen-canvas');
        if (!c) return;
        entry.isIntersecting ? startSpecimen(c) : stopSpecimen(c);
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.card-media').forEach(el => observer.observe(el));
  } else {
    canvases.forEach(startSpecimen);
  }
}

function startModalSimulation(projectId) {
  stopModalSimulation();
  const canvas = document.getElementById('modalSpecimenCanvas');
  const renderer = specimenRenderers[projectId];
  if (!canvas || !renderer) return;

  const wrap = canvas.parentElement;
  let dpi = setupDpiCanvas(canvas, wrap.clientWidth || 640, wrap.clientHeight || 220);
  let start = null;

  function frame(ts) {
    if (!start) start = ts;
    const w = wrap.clientWidth || 640;
    const h = wrap.clientHeight || 220;
    if (Math.abs(w - dpi.w) > 2 || Math.abs(h - dpi.h) > 2) {
      dpi = setupDpiCanvas(canvas, w, h);
    }
    renderer(dpi.ctx, dpi.w, dpi.h, ts - start);
    modalSpecimenRaf = requestAnimationFrame(frame);
  }
  modalSpecimenRaf = requestAnimationFrame(frame);
}

function stopModalSimulation() {
  if (modalSpecimenRaf) {
    cancelAnimationFrame(modalSpecimenRaf);
    modalSpecimenRaf = null;
  }
}
