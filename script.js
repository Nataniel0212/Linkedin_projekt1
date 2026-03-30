/* ============================================
   UTILITY: lerp & clamp
   ============================================ */
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(val, min, max) { return Math.min(Math.max(val, min), max); }

function getScrollProgress(el, start, end) {
  const rect = el.getBoundingClientRect();
  const windowH = window.innerHeight;
  const elTop = rect.top;
  const elH = rect.height;
  // start/end are 0–1 relative to the element's scroll range
  const totalRange = elH + windowH;
  const scrolled = windowH - elTop;
  const raw = scrolled / totalRange;
  return clamp((raw - start) / (end - start), 0, 1);
}

/* ============================================
   PRELOADER
   ============================================ */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('preloader').classList.add('hidden');
    animateHeroOnLoad();
  }, 1200);
});

/* ============================================
   CUSTOM CURSOR
   ============================================ */
const cursor = document.getElementById('cursor');
const cursorFollower = document.getElementById('cursor-follower');
let mouseX = 0, mouseY = 0, followerX = 0, followerY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX - 4 + 'px';
  cursor.style.top = mouseY - 4 + 'px';
});

function animateCursor() {
  followerX += (mouseX - followerX) * 0.12;
  followerY += (mouseY - followerY) * 0.12;
  cursorFollower.style.left = followerX + 'px';
  cursorFollower.style.top = followerY + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();

document.querySelectorAll('a, button, .project-card-inner, .highlight, .contact-card, .story-card').forEach(el => {
  el.addEventListener('mouseenter', () => { cursor.classList.add('hover'); cursorFollower.classList.add('hover'); });
  el.addEventListener('mouseleave', () => { cursor.classList.remove('hover'); cursorFollower.classList.remove('hover'); });
});

/* ============================================
   PARTICLES
   ============================================ */
const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let particleAnimId;

function resizeCanvas() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

class Particle {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = Math.random() * 2 + 0.5;
    this.speedX = (Math.random() - 0.5) * 0.4;
    this.speedY = (Math.random() - 0.5) * 0.4;
    this.opacity = Math.random() * 0.4 + 0.1;
    this.phase = Math.random() * Math.PI * 2;
  }
  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.phase += 0.01;
    this.currentOpacity = this.opacity * (0.5 + 0.5 * Math.sin(this.phase));
    if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
    if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
  }
  draw() {
    const t = document.documentElement.getAttribute('data-theme');
    const c = t === 'light' ? '100,100,140' : '160,160,200';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${c},${this.currentOpacity})`;
    ctx.fill();
  }
}

function initParticles() {
  particles = [];
  const count = Math.min(60, Math.floor((canvas.width * canvas.height) / 20000));
  for (let i = 0; i < count; i++) particles.push(new Particle());
}

function drawConnections() {
  const max = 130;
  const t = document.documentElement.getAttribute('data-theme');
  const c = t === 'light' ? '100,100,140' : '108,92,231';
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < max) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(${c},${(1 - d / max) * 0.12})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => { p.update(); p.draw(); });
  drawConnections();
  particleAnimId = requestAnimationFrame(animateParticles);
}

initParticles();
animateParticles();

/* ============================================
   NAVIGATION
   ============================================ */
const nav = document.getElementById('nav');
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 50);
});

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  mobileMenu.classList.toggle('active');
  document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
});

document.querySelectorAll('.mobile-link').forEach(l => {
  l.addEventListener('click', () => {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('active');
    document.body.style.overflow = '';
  });
});

// Active nav on scroll
const allSections = document.querySelectorAll('section[id]');
function updateActiveNav() {
  const y = window.scrollY + 250;
  allSections.forEach(s => {
    const link = document.querySelector(`.nav-link[data-section="${s.id}"]`);
    if (link) link.classList.toggle('active', y >= s.offsetTop && y < s.offsetTop + s.offsetHeight);
  });
}
window.addEventListener('scroll', updateActiveNav);

/* ============================================
   THEME TOGGLE
   ============================================ */
const themeToggle = document.getElementById('theme-toggle');
const html = document.documentElement;
html.setAttribute('data-theme', localStorage.getItem('theme') || 'dark');
themeToggle.addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
});

/* ============================================
   SMOOTH SCROLL
   ============================================ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute('href'));
    if (target) window.scrollTo({ top: target.offsetTop - 80, behavior: 'smooth' });
  });
});

/* ============================================
   HERO — Scroll-driven word reveal & parallax
   ============================================ */
const scrubWords = document.querySelectorAll('.scrub-word');
const heroContent = document.querySelector('.hero-content');
const scrollFadeEls = document.querySelectorAll('.hero .scroll-fade');
const parallaxLayers = document.querySelectorAll('.parallax-layer');
const heroSection = document.querySelector('.hero');

function animateHeroOnLoad() {
  scrubWords.forEach((word, i) => {
    setTimeout(() => word.classList.add('revealed'), i * 120 + 300);
  });
  scrollFadeEls.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(40px)';
    setTimeout(() => {
      el.style.transition = 'opacity 0.8s cubic-bezier(0.16,1,0.3,1), transform 0.8s cubic-bezier(0.16,1,0.3,1)';
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, i * 150 + 800);
  });
}

function heroScrollEffects() {
  const scrollY = window.scrollY;
  const heroH = heroSection.offsetHeight;
  const progress = clamp(scrollY / heroH, 0, 1);

  // Parallax layers
  parallaxLayers.forEach(layer => {
    const speed = parseFloat(layer.dataset.speed) || 0.1;
    layer.style.transform = `translateY(${scrollY * speed}px)`;
  });

  // Hero content: push up and fade out as user scrolls
  if (heroContent) {
    heroContent.style.transform = `translateY(${scrollY * 0.3}px)`;
    heroContent.style.opacity = 1 - progress * 1.5;
  }

  // Scroll indicator fade
  const indicator = document.querySelector('.scroll-indicator');
  if (indicator) indicator.style.opacity = 1 - progress * 3;
}

/* ============================================
   LAPTOP SECTION — Scroll-driven lid open
   ============================================ */
const laptopSection = document.querySelector('.laptop-section');
const laptopLid = document.getElementById('laptop-lid');
const laptopTextSlides = document.querySelectorAll('.laptop-text-slide');
const screenLayers = document.querySelectorAll('.screen-layer');

function laptopScrollEffects() {
  if (!laptopSection) return;
  const rect = laptopSection.getBoundingClientRect();
  const sectionH = laptopSection.offsetHeight;
  const scrolled = -rect.top;
  const progress = clamp(scrolled / (sectionH - window.innerHeight), 0, 1);

  // Lid angle: 90deg (closed) → 0deg (open)
  // Open during first 30% of scroll
  const lidProgress = clamp(progress / 0.3, 0, 1);
  const eased = 1 - Math.pow(1 - lidProgress, 3); // ease-out cubic
  const angle = 90 * (1 - eased);
  if (laptopLid) {
    laptopLid.style.transform = `rotateX(${angle}deg)`;
  }

  // Text slides and screen content: divide remaining 70% into 4 steps
  const contentProgress = clamp((progress - 0.2) / 0.8, 0, 1);
  const step = Math.min(Math.floor(contentProgress * 4), 3);

  laptopTextSlides.forEach((slide, i) => {
    slide.classList.toggle('active', i === step);
  });
  screenLayers.forEach((layer, i) => {
    layer.classList.toggle('active', i === step);
  });
}

/* ============================================
   ABOUT — Zoom-in sticky scroll
   ============================================ */
const aboutSection = document.querySelector('.about-zoom-section');
const aboutFrame = document.querySelector('.about-zoom-frame');

function aboutScrollEffects() {
  if (!aboutSection || !aboutFrame) return;
  const rect = aboutSection.getBoundingClientRect();
  const sectionH = aboutSection.offsetHeight;
  const scrolled = -rect.top;
  const progress = clamp(scrolled / (sectionH - window.innerHeight), 0, 1);

  // Zoom from 0.6 → 1.0 over first 50%
  const zoomProgress = clamp(progress / 0.5, 0, 1);
  const eased = 1 - Math.pow(1 - zoomProgress, 3);
  const scale = lerp(0.6, 1, eased);
  const opacity = eased;

  aboutFrame.style.transform = `scale(${scale})`;
  aboutFrame.style.opacity = opacity;

  // Scrub text reveals inside about section
  const scrubTexts = aboutSection.querySelectorAll('.scroll-scrub-text');
  scrubTexts.forEach((el, i) => {
    const elProgress = clamp((progress - 0.3 - i * 0.05) / 0.15, 0, 1);
    const elEased = 1 - Math.pow(1 - elProgress, 3);
    el.style.opacity = elEased;
    el.style.transform = `translateY(${30 * (1 - elEased)}px)`;
  });
}

/* ============================================
   STICKY STORYTELLING
   ============================================ */
const storySection = document.querySelector('.story-section');
const storyCards = document.querySelectorAll('.story-card');
const storyProgressFill = document.getElementById('story-progress-fill');
const storyCurrent = document.getElementById('story-current');

function storyScrollEffects() {
  if (!storySection) return;
  const rect = storySection.getBoundingClientRect();
  const sectionH = storySection.offsetHeight;
  const scrolled = -rect.top;
  const progress = clamp(scrolled / (sectionH - window.innerHeight), 0, 1);

  // Progress bar
  if (storyProgressFill) storyProgressFill.style.height = (progress * 100) + '%';

  // Active card
  const step = Math.min(Math.floor(progress * 4), 3);
  if (storyCurrent) storyCurrent.textContent = String(step + 1).padStart(2, '0');

  storyCards.forEach((card, i) => {
    card.classList.remove('active', 'exit-up');
    if (i === step) {
      card.classList.add('active');
    } else if (i < step) {
      card.classList.add('exit-up');
    }
  });

  // Move 3D elements with scroll-based rotation
  const storyOrb1 = document.querySelector('.story-orb-1');
  const storyOrb2 = document.querySelector('.story-orb-2');
  if (storyOrb1) storyOrb1.style.transform = `translate(${Math.sin(progress * Math.PI) * 50}px, ${Math.cos(progress * Math.PI) * 30}px)`;
  if (storyOrb2) storyOrb2.style.transform = `translate(${Math.cos(progress * Math.PI) * -40}px, ${Math.sin(progress * Math.PI) * 40}px)`;
}

/* ============================================
   PROJECTS — 3D scroll perspective
   ============================================ */
const projectCards3d = document.querySelectorAll('.project-card-3d');

function projectScrollEffects() {
  projectCards3d.forEach((card) => {
    const rect = card.getBoundingClientRect();
    const windowH = window.innerHeight;
    const center = rect.top + rect.height / 2;
    const distFromCenter = (center - windowH / 2) / windowH;

    // Card is entering from bottom: rotateX, scale, opacity
    const rotateX = distFromCenter * 15;
    const translateZ = -Math.abs(distFromCenter) * 100;
    const scale = 1 - Math.abs(distFromCenter) * 0.1;
    const opacity = 1 - Math.abs(distFromCenter) * 0.6;

    card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) translateZ(${translateZ}px) scale(${clamp(scale, 0.85, 1)})`;
    card.style.opacity = clamp(opacity, 0.3, 1);
  });
}

// Mouse tilt on project cards
projectCards3d.forEach(card => {
  const inner = card.querySelector('.project-card-inner');
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    inner.style.transform = `perspective(1000px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    inner.style.transform = '';
  });
});

/* ============================================
   SCROLL-SCRUB TEXT (for sections other than about)
   ============================================ */
function scrubTextEffects() {
  // Contact & project section scrub texts
  document.querySelectorAll('.projects .scroll-scrub-text, .contact .scroll-scrub-text').forEach(el => {
    const rect = el.getBoundingClientRect();
    const windowH = window.innerHeight;
    const progress = clamp((windowH - rect.top) / (windowH * 0.4), 0, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.style.opacity = eased;
    el.style.transform = `translateY(${30 * (1 - eased)}px)`;
  });
}

/* ============================================
   CONTACT REVEALS
   ============================================ */
const revealElements = document.querySelectorAll('.reveal-left, .reveal-right');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
revealElements.forEach(el => revealObserver.observe(el));

/* ============================================
   COUNTER ANIMATION
   ============================================ */
function animateCounter(el) {
  const target = parseInt(el.getAttribute('data-target'));
  const start = performance.now();
  const duration = 2000;
  function update(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 4);
    el.textContent = Math.floor(target * eased);
    if (p < 1) requestAnimationFrame(update);
    else el.textContent = target;
  }
  requestAnimationFrame(update);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.stat-number').forEach(n => animateCounter(n));
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);

/* ============================================
   MAGNETIC BUTTONS
   ============================================ */
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
  });
  btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
});

/* ============================================
   CONTACT FORM
   ============================================ */
document.getElementById('contact-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('.btn');
  const span = btn.querySelector('span');
  const orig = span.textContent;
  span.textContent = 'Skickat!';
  btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
  setTimeout(() => { span.textContent = orig; btn.style.background = ''; e.target.reset(); }, 3000);
});

/* ============================================
   MASTER SCROLL HANDLER — single rAF loop
   ============================================ */
let ticking = false;

function onScroll() {
  if (!ticking) {
    requestAnimationFrame(() => {
      heroScrollEffects();
      laptopScrollEffects();
      aboutScrollEffects();
      storyScrollEffects();
      projectScrollEffects();
      scrubTextEffects();
      ticking = false;
    });
    ticking = true;
  }
}

window.addEventListener('scroll', onScroll, { passive: true });

// Initial call
onScroll();

/* ============================================
   PAGE VISIBILITY
   ============================================ */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) cancelAnimationFrame(particleAnimId);
  else animateParticles();
});
