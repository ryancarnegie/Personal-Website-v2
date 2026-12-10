// ---------------------------------------------------------------
// 1. Nav: add a soft shadow once the page is scrolled.
//    Only a class changes (no padding/size), so nothing jumps.
// ---------------------------------------------------------------
const nav = document.querySelector('.site-nav');

// ---------------------------------------------------------------
// 2. Parallax bands: each .parallax-bg slides upward more slowly
//    than the page, so the photo appears to sit further back.
//    SPEED 0 = no effect, 1 = stays fixed to the screen.
//    0.35 is noticeable but still gentle.
// ---------------------------------------------------------------
const SPEED = 0.35;
// Devices with reduced motion turned on (Windows "Animation effects" off,
// Android "Remove animations") ask sites to limit movement. Set this to
// true to honour that; false keeps the gentle parallax running for everyone.
const RESPECT_REDUCED_MOTION = false;
const reduceMotion = RESPECT_REDUCED_MOTION &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Page background speeds: how fast each layer moves compared to the page.
// Lower = further away. Dots 0.15, glows 0.3.
const DOT_SPEED = 0.15;
const GLOW_SPEED = 0.3;
// Banner parallax, as a fraction of scroll speed:
// photo moves up at 40% (furthest away), clouds at 70%, text fades out.
const HERO_PHOTO_SPEED = 0.4;
const HERO_CLOUD_SPEED = 0.7;
const hero = document.querySelector('.hero');
// Footer trees: move up at 65% of scroll speed as the footer rises into view.
const FOOTER_SPEED = 0.65;
const pageBg = document.querySelector('.page-bg');
const pageGlow = document.querySelector('.page-bg-glow');
const bands = [...document.querySelectorAll('.parallax-band')].map(band => ({
  band,
  bg: band.querySelector('.parallax-bg'),
}));

// Make each background tall enough that its edges never show
// at the largest offset it can reach.
function sizeBands() {
  const vh = window.innerHeight;
  // the glow layer must be tall enough to still cover the screen
  // after it has moved up by the full scroll distance x GLOW_SPEED
  if (pageGlow) {
    const maxScroll = document.documentElement.scrollHeight - vh;
    pageGlow.style.bottom = 'auto';
    pageGlow.style.height = `${Math.ceil(vh + maxScroll * GLOW_SPEED) + 50}px`;
  }
  for (const b of bands) {
    if (!b.bg) continue;
    const h = b.band.offsetHeight;
    if (b.band.classList.contains('footer')) {
      // the footer only ever scrolls in from the bottom, so it needs
      // spare image below it, not above. That keeps the crop small.
      b.extra = Math.ceil(h * FOOTER_SPEED);
      b.bg.style.top = '0px';
      b.bg.style.height = `${h + b.extra}px`;
      continue;
    }
    const extra = Math.ceil(SPEED * (vh + h) / 2) + 2;
    b.extra = extra;
    b.bg.style.top = `${-extra}px`;
    b.bg.style.height = `${h + extra * 2}px`;
  }
}

function update() {
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 20);
  if (reduceMotion) return;

  // page background: shift the patterns up as the page scrolls down
  const y = window.scrollY;

  // banner: only work while it's on screen
  if (hero && y < hero.offsetHeight) {
    // the page moves the banner up by y; pushing a layer down by
    // y * (1 - speed) makes it move up at `speed` instead
    hero.style.setProperty('--hero-shift', `${(y * (1 - HERO_PHOTO_SPEED)).toFixed(1)}px`);
    hero.style.setProperty('--cloud-shift', `${(y * (1 - HERO_CLOUD_SPEED)).toFixed(1)}px`);
    hero.style.setProperty('--text-shift', `${(y * 0.25).toFixed(1)}px`);
    hero.style.setProperty('--text-fade', Math.max(0, 1 - y / (hero.offsetHeight * 0.75)).toFixed(3));
  }
  if (pageBg) pageBg.style.backgroundPosition = `0 ${(-y * DOT_SPEED).toFixed(1)}px`;
  if (pageGlow) pageGlow.style.transform = `translate3d(0, ${(-y * GLOW_SPEED).toFixed(1)}px, 0)`;

  const vh = window.innerHeight;
  for (const b of bands) {
    if (!b.bg) continue;
    const r = b.band.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) continue;   // off screen: skip the work
    if (b.band.classList.contains('footer')) {
      // how far the footer has risen into view: 0 = just appearing
      const entered = Math.min(r.height, Math.max(0, vh - r.top));
      // starts shifted up, settles to 0 when fully in view, so the
      // trees rise more slowly than the page around them
      const shift = -(r.height - entered) * FOOTER_SPEED;
      b.bg.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      continue;
    }
    // distance of the band's centre from the screen's centre
    const fromCentre = (r.top + r.height / 2) - vh / 2;
    // negative: the photo lags behind the page, so it moves up the
    // screen at 70% of scroll speed and reads as being further back
    const shift = Math.max(-b.extra, Math.min(b.extra, -fromCentre * SPEED));
    b.bg.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
  }
}

// Run at most once per frame however fast scroll events arrive.
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { update(); ticking = false; });
}

if (!reduceMotion) sizeBands();
update();
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', () => { if (!reduceMotion) sizeBands(); update(); });
window.addEventListener('load', () => { if (!reduceMotion) sizeBands(); update(); });

// ---------------------------------------------------------------
// 3. Highlight the nav link for the section you're looking at.
// ---------------------------------------------------------------
const navLinks = [...document.querySelectorAll('.site-nav ul a[href^="#"]')];
if (navLinks.length && 'IntersectionObserver' in window) {
  const byId = new Map(navLinks.map(a => [a.getAttribute('href').slice(1), a]));
  const watch = [...byId.keys()].map(id => document.getElementById(id)).filter(Boolean);
  const seen = new Map();
  const io = new IntersectionObserver(entries => {
    for (const e of entries) seen.set(e.target.id, e.isIntersecting);
    // the first section (in page order) that's in the middle band of the screen wins
    const current = watch.find(sec => seen.get(sec.id));
    navLinks.forEach(a => a.classList.toggle('active', !!current && a === byId.get(current.id)));
  }, { rootMargin: '-45% 0px -50% 0px' });
  watch.forEach(sec => io.observe(sec));
}

// ---------------------------------------------------------------
// 4. Footer year stays current on its own.
// ---------------------------------------------------------------
document.querySelectorAll('.year').forEach(el => { el.textContent = new Date().getFullYear(); });


// ---------- Projects page: land on the right project ----------
// Screenshots load late and come in different shapes, so the page would shift after the
// browser jumps to #kindred etc. Load the screenshots ABOVE the target first, then re-scroll.
(function () {
  if (!document.querySelector(".gallery") || !location.hash) return;
  const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!target) return;

  const above = Array.from(document.querySelectorAll(".gallery img")).filter(
    (img) => target.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_PRECEDING
  );
  above.forEach((img) => { img.loading = "eager"; });

  const waits = above
    .filter((img) => !img.complete)
    .map((img) => new Promise((done) => {
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
    }));

  Promise.all(waits).then(() => {
    requestAnimationFrame(() => target.scrollIntoView({ behavior: "instant", block: "start" }));
  });
})();
