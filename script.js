/* =====================================================================
   EXCAVACIONS I CONSTRUCCIONS DOMINGO MOLI — script principal
   ===================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initFooterYear();
  initHeaderScroll();
  initNavToggle();
  initContourLines();
  initRevealOnScroll();
  initStatCounters();
  initContactForm();
});

/* ---------- Any actual al peu de pàgina ---------- */
function initFooterYear(){
  const el = document.getElementById('footerYear');
  if (el) el.textContent = new Date().getFullYear();
}

/* ---------- Header que es fa opac en fer scroll ---------- */
function initHeaderScroll(){
  const header = document.getElementById('siteHeader');
  if (!header) return;
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- Menú mòbil ---------- */
function initNavToggle(){
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('mainNav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ---------- Corbes de nivell generatives al hero ----------
   Genera línies ondulades que simulen un mapa topogràfic de
   muntanya, cada una amb la seva pròpia ondulació i opacitat,
   com a element distintiu de la marca. */
function initContourLines(){
  const svg = document.getElementById('contourSvg');
  if (!svg) return;

  const width = 1200;
  const height = 800;
  const lineCount = 14;
  const ns = 'http://www.w3.org/2000/svg';

  for (let i = 0; i < lineCount; i++) {
    const baseY = (height / lineCount) * i + (Math.random() * 20 - 10);
    const amplitude = 18 + Math.random() * 34;
    const freq1 = 0.004 + Math.random() * 0.003;
    const freq2 = 0.011 + Math.random() * 0.006;
    const phase = Math.random() * Math.PI * 2;

    let d = '';
    const step = 20;
    for (let x = 0; x <= width; x += step) {
      const y = baseY
        + Math.sin(x * freq1 + phase) * amplitude
        + Math.sin(x * freq2 + phase * 1.7) * (amplitude * 0.4);
      d += (x === 0 ? `M${x},${y.toFixed(1)}` : ` L${x},${y.toFixed(1)}`);
    }

    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', d);
    path.setAttribute('stroke-width', (i % 4 === 0) ? '1.6' : '1');
    path.setAttribute('opacity', (0.08 + (i % 5) * 0.025).toFixed(3));
    svg.appendChild(path);
  }
}

/* ---------- Aparició suau d'elements en fer scroll ---------- */
function initRevealOnScroll(){
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  items.forEach(el => observer.observe(el));
}

/* ---------- Comptador animat (anys d'experiència) ---------- */
function initStatCounters(){
  const counters = document.querySelectorAll('.stat-number');
  if (!counters.length) return;

  const animate = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    const suffix = el.dataset.suffix || '';
    const duration = 1100;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animate);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animate(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

/* ---------- Formulari de contacte ----------
   Validació bàsica al client. Aquest formulari NO envia cap
   correu real: cal connectar-lo a un servei (Formspree, EmailJS,
   un backend propi, etc.) perquè les sol·licituds arribin de veritat. */
function initContactForm(){
  const form = document.getElementById('contactForm');
  if (!form) return;
  const status = document.getElementById('formStatus');

  const validators = {
    name: (v) => v.trim().length >= 3 ? '' : 'Escriu el nom complet.',
    phone: (v) => /^[\d\s+()-]{9,}$/.test(v.trim()) ? '' : 'Revisa el telèfon (mínim 9 xifres).',
    message: (v) => v.trim().length >= 10 ? '' : 'Explica una mica més la feina que necessites.'
  };

  const showError = (field, msg) => {
    const row = form.querySelector(`#${field}`).closest('.form-row');
    const errEl = form.querySelector(`.field-error[data-for="${field}"]`);
    row.classList.toggle('has-error', Boolean(msg));
    if (errEl) errEl.textContent = msg;
  };

  Object.keys(validators).forEach(field => {
    const input = form.querySelector(`#${field}`);
    if (!input) return;
    input.addEventListener('blur', () => showError(field, validators[field](input.value)));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    Object.keys(validators).forEach(field => {
      const input = form.querySelector(`#${field}`);
      const msg = validators[field](input.value);
      showError(field, msg);
      if (msg) valid = false;
    });

    if (!valid) {
      status.textContent = 'Revisa els camps marcats abans d\'enviar.';
      status.className = 'form-status';
      return;
    }

    status.textContent = 'Sol·licitud preparada. Connecta el formulari a un servei d\'enviament (Formspree, EmailJS...) perquè arribi per correu.';
    status.className = 'form-status success';
    form.reset();
  });
}
