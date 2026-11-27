/* ============ helpers ============ */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
$('#year').textContent = new Date().getFullYear();
const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const themeToggle = $('#theme-toggle');
themeToggle.addEventListener('click', () => {
  const isLight = document.documentElement.dataset.theme !== 'light';
  document.documentElement.dataset.theme = isLight ? 'light' : 'dark';
  themeToggle.setAttribute('aria-pressed', String(isLight));
  themeToggle.setAttribute('aria-label', `Switch to ${isLight ? 'dark' : 'light'} theme`);
  $('.theme-icon', themeToggle).textContent = isLight ? '☾' : '☼';
  $('span:not(.theme-icon)', themeToggle).textContent = isLight ? 'Dark mode' : 'Light mode';
});

const contactForm = $('#contact-form');
const formStatus = $('#form-status');
const formNeedsSetup = contactForm.action.endsWith('/YOUR_FORM_ID');
if (!formNeedsSetup) formStatus.textContent = 'Your message will be sent through Formspree.';
contactForm.addEventListener('submit', event => {
  if (!formNeedsSetup) return;
  event.preventDefault();
  formStatus.textContent = 'This form is not active yet. Replace YOUR_FORM_ID with your Formspree ID before sending.';
});

/* ============ custom cursor ============ */
const cursor = $('#cursor');
window.addEventListener('mousemove', e => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top = e.clientY + 'px';
});
$$('a,button,.chip,.card').forEach(el => {
  el.addEventListener('mouseenter', () => cursor.classList.add('big'));
  el.addEventListener('mouseleave', () => cursor.classList.remove('big'));
});

/* ============ scroll reveal + counters ============ */
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    $$('[data-count]', en.target).forEach(countUp);
    io.unobserve(en.target);
  });
}, { threshold: 0.15 });
$$('.reveal').forEach(el => io.observe(el));

function countUp(el) {
  const end = +el.dataset.count, t0 = performance.now(), dur = 1400;
  if (prefersReducedMotion) { el.textContent = end; return; }
  (function tick(t) {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}

/* ============ hero parallax ============ */
const hero = $('.hero');
hero.addEventListener('mousemove', e => {
  if (prefersReducedMotion) return;
  const x = (e.clientX / innerWidth - 0.5), y = (e.clientY / innerHeight - 0.5);
  $$('[data-depth]', hero).forEach(el => {
    const d = +el.dataset.depth * 1000;
    el.style.transform = `translate(${-x * d}px, ${-y * d}px)`;
  });
});

/* ============ glowing light-trail + embers canvas ============ */
const cv = $('#fx'), ctx = cv.getContext('2d');
let W, H, DPR = Math.min(devicePixelRatio || 1, 2);
function resize() {
  W = innerWidth; H = innerHeight;
  cv.width = W * DPR; cv.height = H * DPR;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
resize(); addEventListener('resize', resize);

const embers = Array.from({ length: 70 }, () => ({
  x: Math.random() * innerWidth, y: Math.random() * innerHeight,
  r: Math.random() * 1.8 + .4, v: Math.random() * .5 + .15, a: Math.random()
}));
let scrollY_ = 0;
addEventListener('scroll', () => scrollY_ = scrollY, { passive: true });

function frame(t) {
  ctx.clearRect(0, 0, W, H);

  // embers
  for (const e of embers) {
    e.y -= e.v; e.x += Math.sin(t / 1500 + e.a * 9) * .25;
    if (e.y < -5) { e.y = H + 5; e.x = Math.random() * W; }
    ctx.globalAlpha = .25 + .5 * Math.abs(Math.sin(t / 900 + e.a * 6));
    ctx.fillStyle = '#ff8a3d';
    ctx.shadowColor = '#ff5a1f'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 7); ctx.fill();
  }
  ctx.shadowBlur = 0; ctx.globalAlpha = 1;

  // glowing light trails (like the reference video)
  const drift = (scrollY_ * .15) % H;
  for (let k = 0; k < 2; k++) {
    ctx.beginPath();
    for (let x = -20; x <= W + 20; x += 14) {
      const y = H * (.55 + k * .12) - drift * (k ? -.4 : .4)
        + Math.sin(x / 190 + t / (1400 + k * 500) + k) * 70
        + Math.sin(x / 70 - t / 900) * 12;
      x === -20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, 'rgba(255,90,31,0)');
    g.addColorStop(.5, k ? 'rgba(255,179,71,.55)' : 'rgba(255,90,31,.7)');
    g.addColorStop(1, 'rgba(255,90,31,0)');
    ctx.strokeStyle = g; ctx.lineWidth = k ? 1.2 : 2.2;
    ctx.shadowColor = '#ff5a1f'; ctx.shadowBlur = 24;
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  if (!prefersReducedMotion) requestAnimationFrame(frame);
}
if (prefersReducedMotion) frame(0);
else requestAnimationFrame(frame);

/* ============ orbiting skill chips ============ */
const orbit = $('#orbit');
const skills = [
  // [label, icon, ring radius %, start angle, speed]
  ['React.js', '⚛️', 50, 0, 1], ['Node.js', '🟢', 50, 72, 1], ['Express.js', '🚂', 50, 144, 1],
  ['MongoDB', '🍃', 50, 216, 1], ['JavaScript', '🟨', 50, 288, 1],
  ['HTML5', '🌐', 40, 30, -1], ['CSS3', '🎨', 40, 150, -1], ['Python', '🐍', 40, 270, -1],
  ['SQL', '🗄️', 28, 90, 1.4], ['VS Code', '💻', 28, 210, 1.4], ['Git', '🔀', 28, 330, 1.4],
];
const chips = skills.map(([label, icon, r, a, s]) => {
  const el = document.createElement('div');
  el.className = 'chip'; el.innerHTML = `<i>${icon}</i>${label}`;
  orbit.appendChild(el);
  return { el, r, a, s };
});
function spin(t) {
  const size = orbit.clientWidth;
  for (const c of chips) {
    const ang = (c.a + t / 80 * c.s * .5) * Math.PI / 180;
    const x = Math.cos(ang) * size * c.r / 100, y = Math.sin(ang) * size * c.r / 100;
    c.el.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
  }
  if (!prefersReducedMotion) requestAnimationFrame(spin);
}
if (prefersReducedMotion) spin(0);
else requestAnimationFrame(spin);

/* ============ 3D project carousel ============ */
const stage = $('#stage'), ring = $('#ring3d'), cards = $$('.card', ring);
const N = cards.length;
let rot = 0, target = 0, dragging = false, startX = 0, startRot = 0, idle = 0;
const step = 360 / N;

function layout() {
  const w = innerWidth < 700 ? 250 : 310;
  const R = Math.round((w * 1.12) / (2 * Math.tan(Math.PI / N)));
  cards.forEach((c, i) => {
    c.style.width = w + 'px'; c.style.left = -w / 2 + 'px';
    c.style.transform = `rotateY(${i * step}deg) translateZ(${R}px)`;
  });
  ring.dataset.r = R;
}
layout(); addEventListener('resize', layout);

function render() {
  rot = prefersReducedMotion ? target : rot + (target - rot) * .08;
  ring.style.transform = `translateZ(-${ring.dataset.r}px) rotateY(${rot}deg)`;
  const front = ((Math.round(-rot / step) % N) + N) % N;
  cards.forEach((c, i) => {
    c.classList.toggle('front', i === front);
    c.classList.toggle('dim', i !== front);
  });
  if (!prefersReducedMotion && !dragging && ++idle > 420) target -= .15;
  if (!prefersReducedMotion) requestAnimationFrame(render);
}
if (prefersReducedMotion) render();
else requestAnimationFrame(render);

const snap = () => { target = Math.round(target / step) * step; if (prefersReducedMotion) render(); };
$('#next').onclick = () => { target = Math.round(target / step) * step - step; idle = 0; if (prefersReducedMotion) render(); };
$('#prev').onclick = () => { target = Math.round(target / step) * step + step; idle = 0; if (prefersReducedMotion) render(); };

stage.addEventListener('pointerdown', e => {
  if (e.target.closest('a,button')) return;
  dragging = true; startX = e.clientX; startRot = target; idle = 0;
});
addEventListener('pointermove', e => {
  if (!dragging) return;
  target = startRot + (e.clientX - startX) * .35;
  if (prefersReducedMotion) render();
});
addEventListener('pointerup', () => { if (dragging) { dragging = false; snap(); idle = 0; } });
addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') $('#next').click();
  if (e.key === 'ArrowLeft') $('#prev').click();
});