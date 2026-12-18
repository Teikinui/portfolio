// Thème, navigation (menu mobile, section courante), liens d'ancre.

export function initUI({ reduced, lenis, onTheme }) {
  const root = document.documentElement;

  /* ───────── Thème : noir par défaut, clair sur demande ───────── */
  const toggle = document.querySelector('[data-theme-toggle]');
  function applyTheme(theme, animate) {
    if (animate) {
      document.body.classList.add('theme-anim');
      setTimeout(() => document.body.classList.remove('theme-anim'), 700);
    }
    root.dataset.theme = theme;
    toggle?.setAttribute('aria-label', theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0b0c0e' : '#efeee9');
    onTheme?.(theme);
  }
  applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark', false);
  toggle?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch {}
    applyTheme(next, true);
  });

  /* ───────── Liens d'ancre : défilement doux, puis focus sur la cible ───────── */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id.length > 1 && document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      const top = id === '#top' ? 0 : el.getBoundingClientRect().top + window.scrollY;
      if (lenis) lenis.scrollTo(top, { duration: 1.4 });
      else window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
      if (el.tabIndex < 0 && !el.matches('a,button,input,summary')) el.setAttribute('tabindex', '-1');
      setTimeout(() => el.focus({ preventScroll: true }), reduced ? 0 : 900);
    });
  });

  /* ───────── Menu mobile ───────── */
  const navToggle = document.querySelector('.nav__toggle');
  const navPanel = document.querySelector('#section-links');
  if (navToggle && navPanel) {
    const nav = navToggle.closest('nav');
    const mobile = window.matchMedia('(width < 1000px)');
    const isOpen = () => navToggle.getAttribute('aria-expanded') === 'true';
    const close = (restoreFocus = false) => {
      if (!isOpen()) return;
      if (restoreFocus) navToggle.focus();
      navToggle.setAttribute('aria-expanded', 'false');
    };
    navToggle.addEventListener('click', () => navToggle.setAttribute('aria-expanded', String(!isOpen())));
    nav.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) { event.preventDefault(); close(true); }
    });
    nav.addEventListener('focusout', (event) => { if (!nav.contains(event.relatedTarget)) close(); });
    navPanel.addEventListener('click', (event) => { if (event.target.closest('a')) close(); });
    document.addEventListener('click', (event) => { if (!nav.contains(event.target)) close(); });
    mobile.addEventListener('change', () => close());
  }

  /* ───────── Section courante dans la navigation ───────── */
  const navLinks = [...(navPanel?.querySelectorAll('a[href^="#"]') ?? [])];
  if (navLinks.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        navLinks.forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === `#${e.target.id}` ? 'true' : 'false'));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach((a) => { const s = document.querySelector(a.getAttribute('href')); if (s) io.observe(s); });
  }
}
