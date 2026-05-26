/* ════════════════════════════════════════════════════
   EID AL-ADHA — script.js
   Author: Kaen A. Fraxen
════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════
   AMBIENT BACKGROUND AUDIO
   — Tries autoplay on load; falls back to first
     user interaction. No UI shown. Fades in softly.
══════════════════════════════════════════════════ */
(function initAmbientAudio() {
  const AMBIENT_SRC    = 'audio/takbeer.mp3';
  const TARGET_VOLUME  = 0.28;   // soft & immersive
  const FADE_DURATION  = 4000;   // ms fade-in
  const FADE_STEPS     = 80;

  const audio = document.getElementById('ambientAudio');
  audio.src    = AMBIENT_SRC;
  audio.loop   = true;
  audio.volume = 0;
  audio.preload = 'auto';

  let started = false;

  /* Smooth volume fade-in */
  function fadeIn() {
    if (started) return;
    started = true;
    const step   = TARGET_VOLUME / FADE_STEPS;
    const interval = FADE_DURATION / FADE_STEPS;
    let current  = 0;
    const timer  = setInterval(() => {
      current += step;
      if (current >= TARGET_VOLUME) {
        audio.volume = TARGET_VOLUME;
        clearInterval(timer);
      } else {
        audio.volume = current;
      }
    }, interval);
  }

  /* Attempt autoplay immediately */
  audio.play()
    .then(() => fadeIn())
    .catch(() => {
      /* Autoplay blocked — attach one-time listener to any user gesture */
      const unlock = () => {
        audio.play()
          .then(() => { fadeIn(); })
          .catch(() => {});
        ['click','touchstart','keydown','scroll'].forEach(
          ev => document.removeEventListener(ev, unlock)
        );
      };
      ['click','touchstart','keydown','scroll'].forEach(
        ev => document.addEventListener(ev, unlock, { once: true, passive: true })
      );
    });
})();

/* ── Dua data ── */
const DUAS = [
  { text: 'اللَّهُمَّ تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ', source: 'دعاء عيد الأضحى' },
  { text: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', source: 'البقرة: ٢٠١' },
  { text: 'اللَّهُمَّ اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ', source: 'دعاء مأثور' },
  { text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ فِي الدُّنْيَا وَالآخِرَةِ', source: 'حديث شريف' },
  { text: 'اللَّهُمَّ اجْعَلْنَا مِنَ الْعُتَقَاءِ مِنَ النَّارِ وَاجْعَلْنَا مِنَ الْفَائِزِينَ', source: 'دعاء عيد الأضحى' },
  { text: 'اللَّهُمَّ بَارِكْ لَنَا فِي أَضْحِيَتِنَا وَتَقَبَّلْهَا مِنَّا يَا كَرِيمُ', source: 'دعاء مأثور' },
  { text: 'رَبِّ اجْعَلْنِي مُقِيمَ الصَّلاةِ وَمِن ذُرِّيَّتِي رَبَّنَا وَتَقَبَّلْ دُعَاء', source: 'إبراهيم: ٤٠' },
  { text: 'اللَّهُمَّ اغْفِرْ لِلْمُسْلِمِينَ وَالْمُسْلِمَاتِ الأَحْيَاءِ مِنْهُمْ وَالأَمْوَاتِ', source: 'دعاء مأثور' },
  { text: 'اللَّهُمَّ أَعِنَّا عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ', source: 'حديث شريف' },
  { text: 'اللَّهُمَّ أَصْلِحْ لَنَا دِينَنَا الَّذِي هُوَ عِصْمَةُ أَمْرِنَا وَأَصْلِحْ لَنَا دُنْيَانَا', source: 'دعاء مأثور' },
  { text: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا', source: 'الفرقان: ٧٤' },
  { text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْجَنَّةَ وَمَا قَرَّبَ إِلَيْهَا مِنْ قَوْلٍ أَوْ عَمَلٍ', source: 'حديث شريف' },
];

/* ══════════════════════════════════════════════════
   PARTICLE CANVAS
══════════════════════════════════════════════════ */
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], animId;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function Particle() {
    this.reset();
  }
  Particle.prototype.reset = function () {
    this.x    = Math.random() * W;
    this.y    = Math.random() * H;
    this.r    = Math.random() * 1.5 + 0.3;
    this.vx   = (Math.random() - 0.5) * 0.3;
    this.vy   = -(Math.random() * 0.4 + 0.1);
    this.life = Math.random();
    this.maxLife = Math.random() * 0.6 + 0.4;
    this.alpha = 0;
  };

  function build() {
    particles = [];
    const count = Math.min(120, Math.floor(W * H / 12000));
    for (let i = 0; i < count; i++) {
      const p = new Particle();
      p.life = Math.random() * p.maxLife; // stagger start
      particles.push(p);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.life += 0.003;
      if (p.life > p.maxLife) p.reset();
      const t = p.life / p.maxLife;
      p.alpha = t < 0.2 ? t / 0.2 : t > 0.8 ? (1 - t) / 0.2 : 1;
      p.x += p.vx;
      p.y += p.vy;
      ctx.save();
      ctx.globalAlpha = p.alpha * 0.55;
      ctx.fillStyle = '#D4AF37';
      ctx.shadowBlur = 6;
      ctx.shadowColor = '#D4AF37';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    animId = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => { resize(); build(); });
  resize();
  build();
  draw();
})();

/* ══════════════════════════════════════════════════
   INTRO STARS
══════════════════════════════════════════════════ */
(function buildIntroStars() {
  const container = document.getElementById('introStars');
  const count = 100;
  for (let i = 0; i < count; i++) {
    const s = document.createElement('div');
    s.className = 'intro-star';
    const size = Math.random() * 2 + 0.5;
    s.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random() * 100}%;
      top:${Math.random() * 100}%;
      --dur:${(Math.random() * 3 + 2).toFixed(1)}s;
      --max-op:${(Math.random() * 0.7 + 0.2).toFixed(2)};
      animation-delay:${(Math.random() * 4).toFixed(2)}s;
    `;
    container.appendChild(s);
  }
})();

/* ══════════════════════════════════════════════════
   INTRO BUTTON → START
══════════════════════════════════════════════════ */
document.getElementById('startBtn').addEventListener('click', function () {
  const intro   = document.getElementById('intro-screen');
  const main    = document.getElementById('mainContent');

  // Fade out intro
  intro.classList.add('fade-out');
  document.body.classList.remove('intro-active');

  setTimeout(() => {
    intro.style.display = 'none';
    main.classList.remove('hidden');
    main.classList.add('reveal');
    initScrollReveal();
    initParallax();
    buildHeroStars();
  }, 1200);
});

/* ══════════════════════════════════════════════════
   HERO STARS
══════════════════════════════════════════════════ */
function buildHeroStars() {
  const sky = document.getElementById('heroSky');
  if (!sky) return;
  const count = 80;
  for (let i = 0; i < count; i++) {
    const s = document.createElement('div');
    const size = Math.random() * 2 + 0.4;
    s.style.cssText = `
      position:absolute;
      width:${size}px; height:${size}px;
      left:${Math.random() * 100}%;
      top:${Math.random() * 70}%;
      border-radius:50%;
      background:#fff;
      opacity:0;
      animation: twinkle ${(Math.random() * 3 + 2).toFixed(1)}s ease-in-out infinite alternate;
      animation-delay:${(Math.random() * 5).toFixed(2)}s;
      --max-op:${(Math.random() * 0.5 + 0.1).toFixed(2)};
    `;
    sky.appendChild(s);
  }
}

/* ══════════════════════════════════════════════════
   NAVBAR SCROLL
══════════════════════════════════════════════════ */
window.addEventListener('scroll', function () {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  nav.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

/* ══════════════════════════════════════════════════
   PARALLAX
══════════════════════════════════════════════════ */
function initParallax() {
  const moon    = document.getElementById('parallaxMoon');
  const content = document.getElementById('parallaxContent');
  window.addEventListener('mousemove', function (e) {
    const mx = (e.clientX / window.innerWidth  - 0.5) * 2;
    const my = (e.clientY / window.innerHeight - 0.5) * 2;
    if (moon) {
      moon.style.transform = `translateX(calc(-50% + ${mx * 12}px)) translateY(${my * 8}px)`;
    }
    if (content) {
      content.style.transform = `translateX(${mx * -5}px) translateY(${my * -3}px)`;
    }
  }, { passive: true });
}

/* ══════════════════════════════════════════════════
   SCROLL REVEAL
══════════════════════════════════════════════════ */
function initScrollReveal() {
  // Mark elements
  const targets = document.querySelectorAll(
    '.section-header, .glass-card, .dua-card, .refresh-btn, #footer'
  );
  targets.forEach(el => el.classList.add('scroll-reveal'));

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  targets.forEach(el => io.observe(el));
}

/* ══════════════════════════════════════════════════
   GREETING
══════════════════════════════════════════════════ */
const nameInput     = document.getElementById('nameInput');
const greetBtn      = document.getElementById('greetBtn');
const greetResult   = document.getElementById('greetingResult');
const resultText    = document.getElementById('resultText');

function showGreeting() {
  const name = nameInput.value.trim();
  if (!name) {
    nameInput.style.borderColor = 'rgba(212,175,55,0.6)';
    nameInput.focus();
    setTimeout(() => nameInput.style.borderColor = '', 1000);
    return;
  }
  greetResult.classList.remove('hidden');
  // Reset animation
  greetResult.style.animation = 'none';
  requestAnimationFrame(() => {
    greetResult.style.animation = '';
    resultText.textContent = `عيد أضحى مبارك يا ${name} ✨`;
  });
}

greetBtn.addEventListener('click', showGreeting);
nameInput.addEventListener('keydown', e => { if (e.key === 'Enter') showGreeting(); });

/* ══════════════════════════════════════════════════
   DUA CARDS
══════════════════════════════════════════════════ */
function buildDuaCards() {
  const grid = document.getElementById('duaGrid');
  grid.innerHTML = '';

  // Pick 6 random duas
  const shuffled = [...DUAS].sort(() => Math.random() - 0.5).slice(0, 6);

  shuffled.forEach((dua, i) => {
    const card = document.createElement('div');
    card.className = 'dua-card';
    card.style.animationDelay = `${i * 0.08}s`;
    card.innerHTML = `
      <span class="dua-card-ornament">✦</span>
      <p class="dua-text">${dua.text}</p>
      <p class="dua-source">${dua.source}</p>
    `;
    grid.appendChild(card);
  });

  // Re-run scroll reveal on new cards
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08 });
  grid.querySelectorAll('.dua-card').forEach(c => {
    c.classList.add('scroll-reveal');
    io.observe(c);
  });
}

document.getElementById('refreshDua').addEventListener('click', buildDuaCards);
buildDuaCards(); // initial

/* ══════════════════════════════════════════════════
   INIT — mark intro active
══════════════════════════════════════════════════ */
document.body.classList.add('intro-active');
