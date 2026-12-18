// Compétences : onglets par famille, puces d'outils qui allument leurs nœuds, simulations.
// Sans script, chaque schéma reste lisible ; en mouvement réduit, les simulations donnent l'état final.
import { visibleSvg } from './linemaps.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function initSkills({ reduced, maps }) {
  const root = document.querySelector('[data-skills]');
  if (!root) return;

  /* Onglets */
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = [...root.querySelectorAll('[role="tabpanel"]')];
  const select = (tab, focus) => {
    tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    panels.forEach((p) => p.classList.toggle('is-active', p.id === tab.getAttribute('aria-controls')));
    if (focus) tab.focus({ preventScroll: true });
    const row = tab.parentElement;
    if (row.scrollWidth > row.clientWidth) {
      const bounds = row.getBoundingClientRect(), item = tab.getBoundingClientRect();
      if (item.left < bounds.left || item.right > bounds.right) row.scrollLeft += item.left - bounds.left - 8;
    }
    const fig = panels.find((p) => p.classList.contains('is-active'))?.querySelector('[data-lm]');
    if (fig) { fig.dispatchEvent(new Event('sk:reset')); maps.play(fig); }
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const to = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      select(tabs[to], true);
    });
  });

  // Le premier schéma se trace quand la section arrive à l'écran.
  const first = panels[0]?.querySelector('[data-lm]');
  if (first && !reduced) {
    maps.setDraw(first, 0);
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); maps.play(first); } }, { threshold: 0.35 }).observe(first);
  }

  panels.forEach(setup);

  function setup(panel) {
    const fig = panel.querySelector('[data-lm]');
    const tip = fig.querySelector('.lm-tip');
    const chips = [...panel.querySelectorAll('.sk-chip')];
    const acts = [...panel.querySelectorAll('.sk-act')];
    const msgs = JSON.parse(fig.dataset.msgs || '{}');
    const routes = JSON.parse(fig.dataset.routes || '{}');
    const state = { hover: null, pinned: null, msg: null, token: 0 };
    const svg = () => visibleSvg(fig);
    const nodes = () => Object.fromEntries([...(svg()?.querySelectorAll('.lm-st') ?? [])].map((g) => [g.dataset.station, g]));

    /* Bulle ancrée à la station (au-dessus, ou en dessous s'il n'y a pas la place) */
    const place = (anchor, title, text) => {
      tip.replaceChildren();
      if (title) { const b = document.createElement('b'); b.textContent = title; tip.append(b); }
      tip.append(document.createTextNode(text));
      tip.hidden = false;
      const f = fig.getBoundingClientRect();
      const dot = anchor.querySelector('.lm-tile') ?? anchor;
      const r = dot.getBoundingClientRect();
      const tw = tip.offsetWidth, th = tip.offsetHeight;
      const cx = r.left + r.width / 2 - f.left;
      const left = Math.min(Math.max(cx, tw / 2 + 8), f.width - tw / 2 - 8);
      const above = r.top - f.top - th - 18 >= 0;
      tip.classList.toggle('is-below', !above);
      tip.style.left = `${left}px`;
      tip.style.top = `${above ? r.top - f.top : r.bottom - f.top}px`;
    };

    const render = () => {
      const tool = state.hover ?? state.pinned;
      const all = nodes();
      const hit = tool ? Object.values(all).filter((g) => (g.dataset.tools || '').split('|').includes(tool)) : [];
      Object.values(all).forEach((g) => g.classList.toggle('is-hl', hit.includes(g)));
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.tool === state.pinned)));
      const message = hit.length
        ? { id: hit[0].dataset.station, title: tool, text: chips.find((c) => c.dataset.tool === tool).dataset.fact }
        : state.msg;
      if (message && all[message.id]) place(all[message.id], message.title, message.text);
      else tip.hidden = true;
    };

    chips.forEach((c) => {
      const t = c.dataset.tool;
      c.addEventListener('pointerenter', () => { state.hover = t; render(); });
      c.addEventListener('pointerleave', () => { state.hover = null; render(); });
      c.addEventListener('focus', () => { state.hover = t; render(); });
      c.addEventListener('blur', () => { state.hover = null; render(); });
      c.addEventListener('click', () => { state.pinned = state.pinned === t ? null : t; render(); });
    });
    panel.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (state.pinned || state.msg)) { state.pinned = null; state.msg = null; render(); } });
    fig.addEventListener('sk:reset', () => {
      state.token++;
      state.msg = null;
      delete fig.dataset.phase;
      Object.values(nodes()).forEach((g) => g.classList.remove('on'));
      fig.classList.remove('has-train');
      render();
    });
    window.addEventListener('resize', () => { if (!tip.hidden) render(); }, { passive: true });

    /* Conteneurs : un clic (station ou bouton) arrête ou démarre un conteneur */
    if (panel.dataset.mode === 'containers') {
      let next = 0;
      const toggle = (id) => {
        fig.querySelectorAll(`.lm-st[data-station="${id}"]`).forEach((g) => g.classList.toggle('is-off'));
        fig.querySelectorAll(`.lm-line[data-lid="${id}"]`).forEach((l) => l.classList.toggle('is-off'));
        const off = fig.querySelector(`.lm-st[data-station="${id}"]`).classList.contains('is-off');
        state.msg = { id, text: off ? msgs.off : msgs.on };
        render();
      };
      fig.querySelectorAll('.lm-st.is-btn').forEach((g) => g.addEventListener('click', () => toggle(g.dataset.station)));
      acts.forEach((a) => a.addEventListener('click', () => { toggle(`ct${next % 4}`); next += 1; }));
      return;
    }

    acts.forEach((a) => a.addEventListener('click', () => {
      const key = a.dataset.action;
      if (a.hasAttribute('aria-pressed')) acts.forEach((b) => b.setAttribute('aria-pressed', String(b === a)));
      run(key);
    }));

    /* Le train parcourt la route sur la ligne qui la porte */
    async function run(key) {
      const my = ++state.token;
      const route = routes[key] || [];
      const s = svg();
      if (!s || !route.length) return;
      const all = nodes();
      Object.values(all).forEach((g) => g.classList.remove('on'));
      state.msg = null;
      state.pinned = null;
      delete fig.dataset.phase;
      render();
      maps.setDraw(fig, 1);
      const path = [...s.querySelectorAll('.lm-line[data-stops]')].find((p) => route.every((id) => p.dataset.stops.includes(`${id}:`)));
      const at = Object.fromEntries((path?.dataset.stops || '').split(',').map((x) => x.split(':')).map(([id, v]) => [id, Number(v)]));
      const done = () => {
        if (my !== state.token) return;
        fig.dataset.phase = key === 'block' ? 'deny' : 'done';
        const m = msgs[key];
        if (m) { state.msg = { id: m[0], text: m[1] }; render(); }
      };
      if (reduced || !path) { route.forEach((id) => all[id]?.classList.add('on')); done(); return; }
      fig.dataset.phase = 'run';
      fig.classList.add('has-train');
      const train = s.querySelector('.lm-train');
      const len = path.getTotalLength();
      const put = (u) => { const pt = path.getPointAtLength(len * u); train.setAttribute('cx', pt.x); train.setAttribute('cy', pt.y); };
      put(at[route[0]]);
      all[route[0]]?.classList.add('on');
      for (let i = 1; i < route.length; i++) {
        const a = at[route[i - 1]], b = at[route[i]];
        const t0 = performance.now(), dur = 520 + (b - a) * 900;
        await new Promise((resolve) => {
          const step = (now) => {
            if (my !== state.token) return resolve();
            const k = Math.min((now - t0) / dur, 1);
            put(a + (b - a) * ease(k));
            if (k < 1) requestAnimationFrame(step); else resolve();
          };
          requestAnimationFrame(step);
        });
        if (my !== state.token) return;
        all[route[i]]?.classList.add('on');
        await wait(110);
      }
      await wait(160);
      if (my !== state.token) return;
      fig.classList.remove('has-train');
      done();
      maps.wake();
    }
  }
}
