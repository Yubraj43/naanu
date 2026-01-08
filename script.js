// Change this password
// Note: comparison is case-insensitive (NANU, nAnU, etc. all work)
const PASSWORD = 'nanu';

// Photo shown where the cake icon was.
// If you add a file like pic/profile.jpg (or .png/.jpeg), it will be picked automatically.
const BADGE_PHOTO_CANDIDATES = [
  'profile.jpeg',
  'profile.jpg',
  'profile.png',
  'WhatsApp Image 2026-01-08 at 11.06.21 PM.jpeg',
];

// Change these texts
const BIRTHDAY_CONFIG = {
  sisterName: 'Naanu',
  fromName: 'Someone who loves you',
  kicker: 'Today is your day',
  subtitle: 'Wishing you a year filled with laughter, love, and everything you dream of.',
  message:
    'Happy Birthday, Naanu! May your day be as beautiful as your smile, and your year be full of love, success, and endless happiness.',
};

function setText(id, value) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = value;
}

function initGreeting() {
  const badgePhoto = document.getElementById('badgePhoto');
  const badgeFallback = document.querySelector('.badgeFallback');
  if (badgePhoto instanceof HTMLImageElement) {
    const showImage = () => {
      badgePhoto.style.display = 'block';
      if (badgeFallback instanceof HTMLElement) badgeFallback.style.display = 'none';
    };
    const showFallback = () => {
      badgePhoto.style.display = 'none';
      if (badgeFallback instanceof HTMLElement) badgeFallback.style.display = 'inline';
    };

    const candidates = [...BADGE_PHOTO_CANDIDATES];
    const tryNext = () => {
      const next = candidates.shift();
      if (!next) {
        showFallback();
        return;
      }
      badgePhoto.onload = showImage;
      badgePhoto.onerror = tryNext;
      badgePhoto.src = next;
    };

    tryNext();
  }

  const title = document.getElementById('title');
  const nameSpan = title?.querySelector('.name');
  if (nameSpan) nameSpan.textContent = BIRTHDAY_CONFIG.sisterName;

  setText('from', BIRTHDAY_CONFIG.fromName);
  setText('kicker', BIRTHDAY_CONFIG.kicker);
  setText('subtitle', BIRTHDAY_CONFIG.subtitle);
  setText('message', BIRTHDAY_CONFIG.message);

  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const formatted = tomorrow.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  setText('date', formatted);

  const params = new URLSearchParams(window.location.search);
  const nameFromUrl = params.get('name');
  if (nameFromUrl && nameSpan) nameSpan.textContent = nameFromUrl;
}

function unlock() {
  document.body.classList.remove('locked');
  const page = document.getElementById('page');
  if (page) page.setAttribute('aria-hidden', 'false');

  // focus celebrate button
  document.getElementById('celebrateBtn')?.focus();
}

function wirePasswordGate() {
  const form = document.getElementById('lockForm');
  const input = document.getElementById('password');
  const error = document.getElementById('lockError');

  // Autofocus
  window.setTimeout(() => input?.focus(), 0);

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = (input?.value || '').trim();
    const normalizedValue = value.toLocaleLowerCase();
    const normalizedPassword = PASSWORD.toLocaleLowerCase();

    if (normalizedValue !== normalizedPassword) {
      if (error) error.textContent = 'Wrong password. Try again.';
      if (input) {
        input.value = '';
        input.focus();
      }
      return;
    }

    if (error) error.textContent = '';
    unlock();
  });
}

// Minimal confetti (no libraries)
function createConfettiEngine(canvas) {
  const ctx = canvas.getContext('2d');
  let running = false;
  let particles = [];
  let rafId = null;

  function resize() {
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  const colors = ['#ff5bbd', '#7c5cff', '#22d3ee', '#ffb048', '#78ff9b', '#ffffff'];

  function seedBurst(count) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: rand(w * 0.15, w * 0.85),
        y: rand(h * 0.1, h * 0.35),
        vx: rand(-3.5, 3.5),
        vy: rand(-1.5, 5.5),
        size: rand(3, 7),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.2, 0.2),
        color: colors[(Math.random() * colors.length) | 0],
        life: rand(80, 140),
      });
    }
  }

  function tick() {
    if (!running) return;

    const w = window.innerWidth;
    const h = window.innerHeight;

    ctx.clearRect(0, 0, w, h);

    for (const p of particles) {
      p.vy += 0.08;
      p.vx *= 0.995;
      p.vy *= 0.995;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= 1;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 120));
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
      ctx.restore();
    }

    particles = particles.filter((p) => p.life > 0 && p.y < h + 40);

    if (particles.length === 0) {
      stop();
      return;
    }

    rafId = window.requestAnimationFrame(tick);
  }

  function start() {
    resize();
    running = true;
    seedBurst(220);
    tick();
  }

  function stop() {
    running = false;
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = null;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = [];
  }

  window.addEventListener('resize', () => {
    if (!running) return;
    resize();
  });

  resize();

  return { start, stop };
}

function wireUi(confetti) {
  const celebrateBtn = document.getElementById('celebrateBtn');

  celebrateBtn?.addEventListener('click', () => {
    // Only celebrate when unlocked
    if (document.body.classList.contains('locked')) return;

    confetti.start();

    const hint = document.getElementById('hint');
    if (hint) {
      hint.textContent = 'Make a wish ✨';
      window.setTimeout(() => {
        hint.textContent = 'Tip: Use the Celebrate button for confetti.';
      }, 2200);
    }
  });
}

initGreeting();
wirePasswordGate();

const confettiCanvas = document.getElementById('confetti');
const confetti = createConfettiEngine(confettiCanvas);
wireUi(confetti);
