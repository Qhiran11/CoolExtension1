// Live Wallpaper Engine: Local Live_WP Library, IndexedDB Custom Uploads & Procedural 60fps Canvas

import { ICONS } from './icons.js';
import { getCustomWallpaper } from './db.js';
import { showToast } from './storage.js';

export const LOCAL_WALLPAPERS = [
  {
    id: 'naruto-main',
    name: 'Naruto Classic',
    tag: 'Live Video · MP4',
    media: 'video',
    src: 'Live_WP/Naruto.mp4',
    preview: 'linear-gradient(135deg, #2b1407, #8a3808, #1a0d08)'
  },
  {
    id: 'naruto-fire-halo',
    name: 'Naruto Fire Halo 4K',
    tag: 'Live Video · 4K',
    media: 'video',
    src: 'Live_WP/mylivewallpapers-com-Naruto-Fire-Halo-4K.mp4',
    preview: 'linear-gradient(135deg, #331005, #c2410c, #1c1917)'
  },
  {
    id: 'minato-namikaze',
    name: 'Minato Namikaze',
    tag: 'Live Video · Flash',
    media: 'video',
    src: 'Live_WP/mylivewallpapers.com-Minato-Namikaze.mp4',
    preview: 'linear-gradient(135deg, #0b1b36, #1d4ed8, #ca8a04)'
  },
  {
    id: 'ironman-black',
    name: 'Iron Man Black Suit',
    tag: 'Live Video · Sci-Fi',
    media: 'video',
    src: 'Live_WP/mylivewallpapers.com-Iron-Man-Black-Suit.mp4',
    preview: 'linear-gradient(135deg, #18181b, #991b1b, #27272a)'
  },
  {
    id: 'spiderman-logos',
    name: 'Spider-Man Logos',
    tag: 'Live Video · FHD',
    media: 'video',
    src: 'Live_WP/mylivewallpapers-com-Spiderman-Logos-FHD.mp4',
    preview: 'linear-gradient(135deg, #1e1b4b, #be123c, #0f172a)'
  },
  {
    id: 'matrix-edit',
    name: 'Matrix Code Rain',
    tag: 'Live Video · Cyber',
    media: 'video',
    src: 'Live_WP/mylivewallpapers-com-Matrix-EDIT.mp4',
    preview: 'linear-gradient(135deg, #022c22, #065f46, #020617)'
  },
  {
    id: 'space-stars',
    name: 'Space Stars',
    tag: 'Live Video · Ringan',
    media: 'video',
    src: 'Live_WP/mylivewallpapers.com-Space-Stars.mp4',
    preview: 'linear-gradient(135deg, #020617, #1e3a8a, #312e81)'
  },
  {
    id: 'ambient-1128',
    name: 'Ambient Clip 1128',
    tag: 'Live Video · Lokal',
    media: 'video',
    src: 'Live_WP/1128.mp4',
    preview: 'linear-gradient(135deg, #1f122b, #4c1d95, #0f172a)'
  }
];

export const PROCEDURAL_WALLPAPERS = [
  {
    id: 'ember-aura',
    name: 'Ember Aura',
    tag: 'Canvas · Emas Hangat',
    palette: { bg: ['#09070a', '#1b0d06'], colors: ['#ffb84d', '#ff6b00', '#ff3d00'] },
    preview: 'linear-gradient(135deg, #1a0c04, #b45309, #431407)'
  },
  {
    id: 'midnight-aurora',
    name: 'Midnight Aurora',
    tag: 'Canvas · Borealis',
    palette: { bg: ['#040914', '#081b26'], colors: ['#34d399', '#38bdf8', '#818cf8'] },
    preview: 'linear-gradient(135deg, #042f2e, #0369a1, #1e1b4b)'
  },
  {
    id: 'deep-nebula',
    name: 'Deep Nebula',
    tag: 'Canvas · Kosmos',
    palette: { bg: ['#050611', '#140b24'], colors: ['#38bdf8', '#a855f7', '#ec4899'] },
    preview: 'linear-gradient(135deg, #0f172a, #6d28d9, #4c0519)'
  },
  {
    id: 'cyber-matrix',
    name: 'Cyber Pulse',
    tag: 'Canvas · Emerald',
    palette: { bg: ['#030b08', '#061f16'], colors: ['#10b981', '#34d399', '#059669'] },
    preview: 'linear-gradient(135deg, #022c22, #047857, #064e3b)'
  }
];

export function createWallpaperController(getSettings, updateSettings) {
  const canvas = document.getElementById('auraCanvas');
  const video = document.getElementById('bgVideo');
  const image = document.getElementById('bgImage');
  const toggleBtn = document.getElementById('btnVideoToggle');
  const toggleIcon = document.getElementById('videoToggleIcon');

  let activeObjectUrl = null;
  let isUserPaused = false;
  let activeMode = 'procedural';
  let activeProcedural = PROCEDURAL_WALLPAPERS[0];
  let rafId = null;
  let particles = [];
  let ctx = canvas.getContext('2d');

  function updateToggleIcon() {
    toggleIcon.innerHTML = isUserPaused ? ICONS.play : ICONS.pause;
    toggleBtn.title = isUserPaused ? 'Putar Wallpaper (Space)' : 'Jeda Wallpaper (Space)';
  }

  function revokeObjectUrl() {
    if (activeObjectUrl) {
      URL.revokeObjectURL(activeObjectUrl);
      activeObjectUrl = null;
    }
  }

  function resizeCanvas() {
    const dpr = getSettings().perfMode ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedParticles() {
    const count = 30;
    const w = window.innerWidth;
    const h = window.innerHeight;
    particles = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.2 + Math.random() * 2.8,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.18 - Math.random() * 0.45,
      alpha: 0.2 + Math.random() * 0.65,
      colorIdx: idx % 3,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function stopCanvas() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function renderCanvasFrame(now) {
    if (activeMode !== 'procedural' || isUserPaused || document.hidden) {
      rafId = null;
      return;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    const t = now * 0.00035;
    const { bg, colors } = activeProcedural.palette;

    // Deep atmospheric backdrop
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, bg[0]);
    grad.addColorStop(1, bg[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Three slow-drifting volumetric aura orbs
    const orbs = [
      { x: w * (0.28 + Math.sin(t * 0.9) * 0.14), y: h * (0.34 + Math.cos(t * 0.7) * 0.1), rad: Math.max(w, h) * 0.44, color: colors[0], a: 0.22 },
      { x: w * (0.72 + Math.cos(t * 0.8) * 0.14), y: h * (0.60 + Math.sin(t * 0.6) * 0.12), rad: Math.max(w, h) * 0.48, color: colors[1], a: 0.19 },
      { x: w * (0.50 + Math.sin(t * 0.5) * 0.12), y: h * (0.24 + Math.cos(t * 0.9) * 0.08), rad: Math.max(w, h) * 0.36, color: colors[2], a: 0.14 }
    ];

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const orb of orbs) {
      const rg = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.rad);
      rg.addColorStop(0, hexToRgba(orb.color, orb.a));
      rg.addColorStop(1, hexToRgba(orb.color, 0));
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Floating luminous embers / stardust
    for (const p of particles) {
      p.x += p.vx + Math.sin(t * 2 + p.phase) * 0.16;
      p.y += p.vy;
      if (p.y < -12) {
        p.y = h + 12;
        p.x = Math.random() * w;
      }
      if (p.x < -12) p.x = w + 12;
      if (p.x > w + 12) p.x = -12;

      const twinkle = 0.55 + 0.45 * Math.sin(t * 4.5 + p.phase);
      ctx.fillStyle = hexToRgba(colors[p.colorIdx], p.alpha * twinkle);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    rafId = requestAnimationFrame(renderCanvasFrame);
  }

  function startProcedural(id) {
    activeProcedural = PROCEDURAL_WALLPAPERS.find((p) => p.id === id) || PROCEDURAL_WALLPAPERS[0];
    activeMode = 'procedural';
    video.pause();
    video.hidden = true;
    video.removeAttribute('src');
    image.hidden = true;
    canvas.hidden = false;
    resizeCanvas();
    if (!particles.length) seedParticles();
    stopCanvas();
    if (!isUserPaused && !document.hidden) {
      rafId = requestAnimationFrame(renderCanvasFrame);
    } else {
      // Draw one static frame if paused
      const prevPaused = isUserPaused;
      isUserPaused = false;
      renderCanvasFrame(performance.now());
      isUserPaused = prevPaused;
      stopCanvas();
    }
  }

  function showVideoSource(src, fallbackToProcedural = true) {
    stopCanvas();
    activeMode = 'video';
    canvas.hidden = true;
    image.hidden = true;
    video.hidden = false;

    const settings = getSettings();
    video.onerror = () => {
      if (fallbackToProcedural) {
        startProcedural('ember-aura');
      }
    };

    if (video.getAttribute('src') !== src) {
      video.src = src;
      video.load();
    }
    video.playbackRate = settings.videoSpeed || 1.0;

    if (!isUserPaused && (!document.hidden || !settings.autoPauseOnHidden)) {
      video.play().catch(() => {
        // Autoplay fallback handled gracefully
      });
    }
  }

  function showImageSource(src) {
    stopCanvas();
    activeMode = 'image';
    video.pause();
    video.hidden = true;
    canvas.hidden = true;
    image.hidden = false;
    image.src = src;
  }

  async function applyWallpaper(wpConfig) {
    revokeObjectUrl();
    const cfg = wpConfig || { source: 'local', id: 'naruto-main' };

    if (cfg.source === 'procedural') {
      startProcedural(cfg.id);
      return;
    }

    if (cfg.source === 'custom') {
      const record = await getCustomWallpaper();
      if (record?.blob) {
        activeObjectUrl = URL.createObjectURL(record.blob);
        if (record.type.startsWith('video/')) {
          showVideoSource(activeObjectUrl, true);
        } else {
          showImageSource(activeObjectUrl);
        }
        return;
      }
      // Fallback if custom media was cleared
      startProcedural('ember-aura');
      return;
    }

    // Local Live_WP library with graceful CWS fallback to procedural canvas
    const entry = LOCAL_WALLPAPERS.find((w) => w.id === cfg.id) || LOCAL_WALLPAPERS[0];
    if (entry.media === 'image') {
      showImageSource(entry.src);
    } else {
      showVideoSource(entry.src, true);
    }
  }

  function applyVisualFilters(settings) {
    document.documentElement.style.setProperty('--overlay-dim', String((settings.overlayDim ?? 28) / 100));
    if (activeMode === 'video') {
      video.playbackRate = settings.videoSpeed || 1.0;
    }
  }

  function togglePlayPause() {
    isUserPaused = !isUserPaused;
    updateToggleIcon();

    if (activeMode === 'video') {
      if (isUserPaused) video.pause();
      else video.play().catch(() => {});
    } else if (activeMode === 'procedural') {
      if (isUserPaused) stopCanvas();
      else if (rafId === null) rafId = requestAnimationFrame(renderCanvasFrame);
    }

    showToast(isUserPaused ? 'Wallpaper dijeda' : 'Wallpaper diputar kembali', 1600);
  }

  async function cycleQuickWallpaper() {
    const settings = getSettings();
    const all = [
      ...LOCAL_WALLPAPERS.map((w) => ({ source: 'local', id: w.id, name: w.name })),
      ...PROCEDURAL_WALLPAPERS.map((w) => ({ source: 'procedural', id: w.id, name: w.name }))
    ];
    const currentIdx = all.findIndex(
      (item) => item.source === settings.wallpaper.source && item.id === settings.wallpaper.id
    );
    const next = all[(currentIdx + 1) % all.length];
    await updateSettings({ wallpaper: { source: next.source, id: next.id } });
    await applyWallpaper(next);
    showToast(`Wallpaper: ${next.name}`, 1800);
  }

  // Auto-pause on hidden tab to save GPU & battery!
  document.addEventListener('visibilitychange', () => {
    const settings = getSettings();
    if (!settings.autoPauseOnHidden) return;

    if (document.hidden) {
      if (activeMode === 'video') video.pause();
      stopCanvas();
    } else if (!isUserPaused) {
      if (activeMode === 'video') video.play().catch(() => {});
      if (activeMode === 'procedural' && rafId === null) {
        rafId = requestAnimationFrame(renderCanvasFrame);
      }
    }
  });

  window.addEventListener('resize', () => {
    if (activeMode === 'procedural') {
      resizeCanvas();
      seedParticles();
    }
  });

  toggleBtn.addEventListener('click', togglePlayPause);
  updateToggleIcon();

  return {
    applyWallpaper,
    applyVisualFilters,
    togglePlayPause,
    cycleQuickWallpaper
  };
}

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
