/* =============================
   ZEROX CZ — script.js
   ============================= */

// ─── LOADER ───────────────────────────────────────────────
const LOADER_DURATION = 5000; // 5 seconds

(function initLoader() {
  const loader = document.getElementById('loader');
  const progress = document.getElementById('loaderProgress');
  const pctEl = document.getElementById('loaderPct');
  const sparksEl = document.getElementById('sparks');
  const canvas = document.getElementById('loader-canvas');
  const ctx = canvas.getContext('2d');

  // Canvas size
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Floating particles on loader canvas
  const particles = Array.from({ length: 60 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.5 + 0.3,
    dx: (Math.random() - 0.5) * 0.4,
    dy: (Math.random() - 0.5) * 0.4,
    alpha: Math.random() * 0.6 + 0.1,
    color: Math.random() > 0.7 ? '#e3000f' : '#3d3d48',
  }));

  function animateLoaderCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
      ctx.globalAlpha = 1;
      p.x += p.dx;
      p.y += p.dy;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;
    });
    if (!loader.classList.contains('fade-out')) {
      requestAnimationFrame(animateLoaderCanvas);
    }
  }
  animateLoaderCanvas();

  // Spark emitter
  let sparkInterval;
  function spawnSpark() {
    const spark = document.createElement('div');
    spark.className = 'spark';
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const angle = Math.random() * Math.PI * 2;
    const dist = 80 + Math.random() * 60;
    const sx = cx + Math.cos(angle) * dist;
    const sy = cy + Math.sin(angle) * dist;
    const dx = (Math.random() - 0.5) * 120;
    const dy = (Math.random() - 0.5) * 120;
    spark.style.left = sx + 'px';
    spark.style.top = sy + 'px';
    spark.style.setProperty('--dx', dx + 'px');
    spark.style.setProperty('--dy', dy + 'px');
    sparksEl.appendChild(spark);
    setTimeout(() => spark.remove(), 700);
  }

  // Progress bar easing
  let start = null;
  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function animateProgress(timestamp) {
    if (!start) start = timestamp;
    const elapsed = timestamp - start;
    const raw = Math.min(elapsed / LOADER_DURATION, 1);
    const eased = easeInOutCubic(raw);
    const pct = Math.round(eased * 100);

    progress.style.width = pct + '%';
    pctEl.textContent = pct + '%';

    if (raw < 1) {
      requestAnimationFrame(animateProgress);
    } else {
      // Done — launch site
      clearInterval(sparkInterval);
      setTimeout(launchSite, 200);
    }
  }

  requestAnimationFrame(animateProgress);
  sparkInterval = setInterval(spawnSpark, 120);

  function launchSite() {
    loader.classList.add('fade-out');
    setTimeout(() => {
      loader.remove();
      const site = document.getElementById('site');
      site.classList.remove('hidden');
      initSite();
    }, 700);
  }
})();


// ─── SITE ─────────────────────────────────────────────────
function initSite() {
  initBgCanvas();
  fetchValorantRank();
  initScrollReveal();
  initNavHighlight();
}

// Background animated lines canvas
function initBgCanvas() {
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const lines = Array.from({ length: 8 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    len: 80 + Math.random() * 200,
    angle: Math.random() * Math.PI * 2,
    speed: 0.2 + Math.random() * 0.4,
    alpha: 0.3 + Math.random() * 0.5,
    color: Math.random() > 0.5 ? '#e3000f' : '#3d3d48',
    width: Math.random() * 1.5 + 0.3,
  }));

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    lines.forEach(l => {
      const ex = l.x + Math.cos(l.angle) * l.len;
      const ey = l.y + Math.sin(l.angle) * l.len;
      const grad = ctx.createLinearGradient(l.x, l.y, ex, ey);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(0.5, l.color);
      grad.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.moveTo(l.x, l.y);
      ctx.lineTo(ex, ey);
      ctx.strokeStyle = grad;
      ctx.globalAlpha = l.alpha;
      ctx.lineWidth = l.width;
      ctx.stroke();
      ctx.globalAlpha = 1;
      // Move
      l.x += Math.cos(l.angle) * l.speed;
      l.y += Math.sin(l.angle) * l.speed;
      if (l.x < -200 || l.x > canvas.width + 200 || l.y < -200 || l.y > canvas.height + 200) {
        l.x = Math.random() * canvas.width;
        l.y = Math.random() * canvas.height;
        l.angle = Math.random() * Math.PI * 2;
      }
    });
    requestAnimationFrame(draw);
  }
  draw();
}

// Valorant rank fetch
async function fetchValorantRank() {
  const loading = document.getElementById('rankLoading');
  const content = document.getElementById('rankContent');
  const error = document.getElementById('rankError');

  try {
    const res = await fetch(
      'https://api.henrikdev.xyz/valorant/v2/mmr/eu/Zerox%20cz/Gohum?api_key=HDEV-7271bd4f-5054-477c-bf2b-0267b3cfd4df'
    );
    const json = await res.json();

    if (json.status !== 200 || !json.data) throw new Error('Bad response');

    const d = json.data.current_data;
    const highest = json.data.highest_rank;

    // Rank image
    document.getElementById('rankImg').src = d.images.large;
    document.getElementById('rankTier').textContent = d.currenttierpatched;
    document.getElementById('rankElo').textContent = d.elo;
    document.getElementById('rankLP').textContent = d.ranking_in_tier + ' RR';

    // Last game change
    const lastGame = d.mmr_change_to_last_game;
    const lgEl = document.getElementById('rankLastGame');
    if (lastGame > 0) {
      lgEl.textContent = '+' + lastGame + ' RR';
      lgEl.style.color = '#22c55e';
    } else {
      lgEl.textContent = lastGame + ' RR';
      lgEl.style.color = '#e3000f';
    }

    // Peak
    document.getElementById('rankPeak').textContent = highest.patched_tier;

    loading.classList.add('hidden');
    content.classList.remove('hidden');
  } catch (e) {
    loading.classList.add('hidden');
    error.classList.remove('hidden');
  }
}

// Scroll reveal
function initScrollReveal() {
  const targets = document.querySelectorAll(
    '.game-card, .about-card, .alchemy-block, .rank-card, .section-title, .section-label'
  );
  targets.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  targets.forEach(el => observer.observe(el));

  // Stagger children in grids
  document.querySelectorAll('.games-grid, .about-grid').forEach(grid => {
    Array.from(grid.children).forEach((child, i) => {
      child.style.transitionDelay = (i * 0.1) + 's';
    });
  });
}

// Nav highlight
function initNavHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const links = document.querySelectorAll('.nav-links a');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.style.color = '');
        const active = document.querySelector(`.nav-links a[href="#${e.target.id}"]`);
        if (active) active.style.color = 'var(--red)';
      }
    });
  }, { rootMargin: '-40% 0px -40% 0px' });

  sections.forEach(s => observer.observe(s));
}
