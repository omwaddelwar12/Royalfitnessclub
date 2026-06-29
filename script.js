const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');
const navLinks = document.querySelectorAll('.main-nav a');
const hero = document.querySelector('.hero');
const heroMedia = document.querySelector('.hero-media');
const heroImages = [...document.querySelectorAll('.hero-image')];
const controls = [...document.querySelectorAll('.slide-control')];
const prevArrow = document.querySelector('.hero-arrow.prev');
const nextArrow = document.querySelector('.hero-arrow.next');
const floatingActions = document.querySelector('.floating-actions');

function setHeaderState(){
  header?.classList.toggle('scrolled', window.scrollY > 24);
}
function setFloatingActionsState(){
  if (!floatingActions) return;
  document.body.classList.toggle('show-floating-actions', window.scrollY > 360);
}
window.addEventListener('scroll', () => {
  setHeaderState();
  setFloatingActionsState();
}, { passive: true });
setHeaderState();
setFloatingActionsState();

menuToggle?.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
});

navLinks.forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuToggle?.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
}));


let currentSlide = 0;
let heroTimer = null;
let resumeTimer = null;
let flipCleanupTimer = null;


let goldenSweepTimer = null;
function triggerMobileGoldenSweep(){
  if (!heroMedia) return;
  heroMedia.classList.remove('golden-sweep-play');
  // Force reflow so animation restarts every time.
  void heroMedia.offsetWidth;
  heroMedia.classList.add('golden-sweep-play');
  if (goldenSweepTimer) window.clearTimeout(goldenSweepTimer);
  goldenSweepTimer = window.setTimeout(() => {
    heroMedia.classList.remove('golden-sweep-play');
  }, 1450);
}

function normalizeSlideIndex(index){
  if (!heroImages.length) return 0;
  return (Number(index) + heroImages.length) % heroImages.length;
}

function setActiveControls(index){
  controls.forEach(btn => btn.classList.toggle('active', Number(btn.dataset.target) === index));
}

function clearFlipClasses(){
  heroImages.forEach(img => img.classList.remove('flip-enter', 'flip-exit', 'mobile-enter', 'mobile-exit', 'flip-out'));
}

function showSlide(index, manual = false){
  if (!heroImages.length) return;
  const nextIndex = normalizeSlideIndex(index);

  if (nextIndex === currentSlide) {
    setActiveControls(currentSlide);
    return;
  }

  const previous = heroImages[currentSlide];
  const next = heroImages[nextIndex];

  if (flipCleanupTimer) window.clearTimeout(flipCleanupTimer);

  hero?.classList.add('is-flipping');
  heroMedia?.classList.add('image-flip-running');

  // Reset animation classes first so the premium flip restarts every time.
  heroImages.forEach((img, idx) => {
    img.classList.remove('flip-enter', 'flip-exit', 'mobile-enter', 'mobile-exit', 'flip-out');
    if (idx !== currentSlide && idx !== nextIndex) {
      img.classList.remove('active');
    }
  });

  if (previous) {
    previous.classList.add('active');
  }

  if (next) {
    next.classList.add('active');
  }

  // Force reflow. This makes the flip visible even after repeated autoplay.
  void heroMedia?.offsetWidth;

  previous?.classList.add('flip-exit');
  next?.classList.add('flip-enter');

  currentSlide = nextIndex;
  setActiveControls(currentSlide);

  flipCleanupTimer = window.setTimeout(() => {
    previous?.classList.remove('active', 'flip-exit', 'flip-out', 'mobile-exit');
    next?.classList.remove('flip-enter', 'mobile-enter');
    next?.classList.add('active');
    hero?.classList.remove('is-flipping');
    heroMedia?.classList.remove('image-flip-running');
  }, 1450);

  if (manual) pauseHeroSliderTemporarily();
}

function nextSlide(){
  showSlide(currentSlide + 1);
}

function startHeroSlider(){
  stopHeroSlider();
  if (document.hidden || heroImages.length <= 1) return;
  heroTimer = window.setInterval(nextSlide, 5200);
}

function stopHeroSlider(){
  if (heroTimer) {
    window.clearInterval(heroTimer);
    heroTimer = null;
  }
}

function pauseHeroSliderTemporarily(){
  stopHeroSlider();
  if (resumeTimer) window.clearTimeout(resumeTimer);
  resumeTimer = window.setTimeout(startHeroSlider, 5800);
}

function initialiseHeroSlides(){
  if (!heroImages.length) return;
  currentSlide = Math.max(0, heroImages.findIndex(img => img.classList.contains('active')));
  if (currentSlide < 0) currentSlide = 0;
  heroImages.forEach((img, idx) => {
    img.classList.remove('flip-enter', 'flip-exit', 'mobile-enter', 'mobile-exit', 'flip-out');
    img.classList.toggle('active', idx === currentSlide);
  });
  setActiveControls(currentSlide);
}

controls.forEach(btn => {
  btn.addEventListener('click', () => showSlide(Number(btn.dataset.target), true));
});

prevArrow?.addEventListener('click', () => showSlide(currentSlide - 1, true));
nextArrow?.addEventListener('click', () => showSlide(currentSlide + 1, true));

initialiseHeroSlides();
startHeroSlider();

window.addEventListener('visibilitychange', () => {
  if (document.hidden) stopHeroSlider();
  else startHeroSlider();
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

const sections = [...document.querySelectorAll('main section[id]')];
function setActiveNav(){
  const y = window.scrollY + 140;
  let active = 'home';
  sections.forEach(section => { if(section.offsetTop <= y) active = section.id; });
  navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${active}`));
}
window.addEventListener('scroll', setActiveNav, { passive: true });
setActiveNav();

const modal = document.querySelector('.image-modal');
const modalImg = modal?.querySelector('img');
document.querySelectorAll('[data-modal]').forEach(card => {
  const openPreview = () => {
    if(!modal || !modalImg) return;
    modalImg.src = card.dataset.modal;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  };
  card.addEventListener('click', openPreview);
  card.addEventListener('keydown', (e) => {
    if(e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openPreview();
    }
  });
});
function closeModal(){
  modal?.classList.remove('open');
  modal?.setAttribute('aria-hidden', 'true');
}
modal?.querySelector('button')?.addEventListener('click', closeModal);
modal?.addEventListener('click', e => { if(e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if(e.key === 'Escape') closeModal(); });

const footer = document.querySelector('.site-footer');
if(footer){
  const footerObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => document.body.classList.toggle('hide-floating', entry.isIntersecting));
  }, { threshold: 0.05 });
  footerObserver.observe(footer);
}

const trialForm = document.getElementById('trialForm');
trialForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(trialForm);
  const name = data.get('name') || '';
  const phone = data.get('phone') || '';
  const goal = data.get('goal') || 'Not selected';
  const planInterest = data.get('plan_interest') || 'Not selected';
  const customPlan = data.get('custom_plan') || 'Not specified';
  const time = data.get('time') || 'Not specified';
  const message = data.get('message') || 'No extra message';
  const text = `Hi Royal Fitness Club, I want to book a free trial.\n\nName: ${name}\nPhone: ${phone}\nGoal: ${goal}\nInterested Plan: ${planInterest}\nCustomize Your Plan: ${customPlan}\nPreferred Time: ${time}\nMessage: ${message}`;
  window.open(`https://wa.me/919090070023?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});

// Premium cursor removed for smooth no-lag scrolling.
window.addEventListener('keydown', (e) => {
  if (!heroImages.length) return;
  if (e.key === 'ArrowLeft') showSlide((currentSlide - 1 + heroImages.length) % heroImages.length, true);
  if (e.key === 'ArrowRight') showSlide((currentSlide + 1) % heroImages.length, true);
});

/* === LIGHTWEIGHT SCROLL PERFORMANCE JS ===
   Native browser scrolling only. No scroll hijacking, no manual scrollBy, no heavy cursor/tilt.
*/
(function lightweightScrollPerformance(){
  const progressBar = document.querySelector('.scroll-progress span');
  const backToTop = document.querySelector('.back-to-top');

  function setLoaded(){
    document.body.classList.add('is-loaded');
  }

  if (document.readyState === 'complete') {
    window.setTimeout(setLoaded, 150);
  } else {
    window.addEventListener('load', () => window.setTimeout(setLoaded, 180), { once: true });
  }
  window.setTimeout(setLoaded, 900);

  let ticking = false;
  function updateScrollUI(){
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const scrollHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progressBar) progressBar.style.width = `${Math.min(100, (scrollTop / scrollHeight) * 100)}%`;
      backToTop?.classList.toggle('show', scrollTop > 680);
      ticking = false;
    });
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


// Final guard: do not let the hero slider become an individual scroll area.
// Vertical touch/wheel movement should scroll the full website normally.
(function normalHeroPageScroll(){
  const heroEl = document.querySelector('.hero');
  if (!heroEl) return;

  ['wheel', 'touchmove'].forEach((eventName) => {
    heroEl.addEventListener(eventName, () => {}, { passive: true });
  });
})();

