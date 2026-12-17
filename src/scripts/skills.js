// Section Compétences : onglets, mise en avant des objets au survol des puces, bulles ancrées et boutons d'action.
// Sans JavaScript, les schémas restent statiques ; avec `prefers-reduced-motion`, les actions donnent directement l'état final.
import { watchSchemas } from './schema3d-loader.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function initSkills() {
  const root = document.querySelector('[data-skills]');
  if (!root) return;
  document.documentElement.classList.add('js-skills');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Onglets */
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = [...root.querySelectorAll('[role="tabpanel"]')];
  const picker = root.querySelector('.sk-select');
  picker.addEventListener('change', () => select(tabs[picker.selectedIndex]));
  const select = (tab, focus) => {
    picker.value = tab.dataset.tab;
    tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    panels.forEach((p) => p.classList.toggle('is-active', p.id === tab.getAttribute('aria-controls')));
    if (focus) tab.focus({ preventScroll: true });
    const row = tab.parentElement;
    if (row.scrollWidth > row.clientWidth) {
      const bounds = row.getBoundingClientRect(), item = tab.getBoundingClientRect();
      if (item.left < bounds.left || item.right > bounds.right) row.scrollLeft += item.left - bounds.left;
    }
    panels.find((p) => p.classList.contains('is-active'))?.querySelector('.sk-scene')?.dispatchEvent(new Event('sk:show'));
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

  /* Schémas : visibles à l'écran seulement, texte à 14 px réels quelle que soit l'échelle du dessin. */
  const figs = [...root.querySelectorAll('.sk-scene')];
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-live', e.isIntersecting)), { threshold: 0.2 });
  const ro = new ResizeObserver((es) => {
    for (const e of es) {
      const vb = e.target.querySelector('svg').viewBox.baseVal;
      if (!vb.width || !e.contentRect.width) continue;
      const scale = Math.min(e.contentRect.width / vb.width, e.contentRect.height / vb.height);
      e.target.style.setProperty('--fs', `${(14 / scale).toFixed(2)}px`);
      e.target.dispatchEvent(new Event('sk:show'));
    }
  });
  figs.forEach((f) => { io.observe(f); ro.observe(f); });

  /* Deux dispositions par schéma : bureau (large) et mobile (colonnes). */
  const mq = window.matchMedia('(max-width: 640px)');
  const tri = (x, y, a, r) => [[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a + 2.5) * r, y + Math.sin(a + 2.5) * r], [x + Math.cos(a - 2.5) * r, y + Math.sin(a - 2.5) * r]].map(([u, v]) => `${+u.toFixed(1)},${+v.toFixed(1)}`).join(' ');
  function layout(fig) {
    const k = mq.matches ? 'm' : 'd';
    const svg = fig.querySelector('svg');
    svg.setAttribute('viewBox', fig.dataset[k === 'm' ? 'vbM' : 'vbD']);
    svg.querySelectorAll('.nd').forEach((g) => {
      const [x, y, sc] = g.dataset[k].split(',').map(Number);
      g.dataset.x = x; g.dataset.y = y;
      g.querySelector('.nd-in').setAttribute('transform', `translate(${x} ${y})${sc !== 1 ? ` scale(${sc})` : ''}`);
      const [lx, ly] = k === 'm' ? [g.dataset.mlx, g.dataset.mly] : [g.dataset.lx, g.dataset.ly];
      g.querySelectorAll('text').forEach((t) => { t.setAttribute('x', x + Number(lx)); t.setAttribute('y', y + Number(ly)); });
    });
    svg.querySelectorAll('.lkg').forEach((l) => {
      const [x1, y1, x2, y2, vx, vy] = l.dataset[k].split(',').map(Number);
      const a = Math.atan2(y2 - y1, x2 - x1);
      const ln = l.querySelector('line');
      ln.setAttribute('x1', x1); ln.setAttribute('y1', y1); ln.setAttribute('x2', x2 - Math.cos(a) * 4); ln.setAttribute('y2', y2 - Math.sin(a) * 4);
      l.querySelector('polygon').setAttribute('points', tri(x2, y2, a, 7));
      const t = l.querySelector('text'); if (t) { t.setAttribute('x', vx); t.setAttribute('y', vy); }
      const pk = l.querySelector('.sk-pk');
      pk.setAttribute('cx', x1); pk.setAttribute('cy', y1); pk.style.setProperty('--dx', `${x2 - x1}px`); pk.style.setProperty('--dy', `${y2 - y1}px`);
    });
    const dn = svg.querySelector('.sk-deny');
    if (dn) {
      const [x, y] = dn.dataset[k].split(',').map(Number);
      dn.querySelector('polygon').setAttribute('points', `${x - 34},${y + 8} ${x + 34},${y + 8} ${x + 34},${y - 6} ${x - 34},${y - 6}`);
      const t = dn.querySelector('text'); t.setAttribute('x', x - 42); t.setAttribute('y', y + 5);
    }
    fig.dispatchEvent(new Event('sk:show'));
  }
  figs.forEach(setup);
  figs.forEach(layout);
  mq.addEventListener('change', () => figs.forEach(layout));
  watchSchemas(figs);

  function setup(fig) {
    const panel = fig.closest('.sk-panel');
    const svg = fig.querySelector('svg');
    const tip = fig.querySelector('.sk-tip');
    const nodes = Object.fromEntries([...svg.querySelectorAll('.nd')].map((g) => [g.dataset.node, g]));
    const chips = [...panel.querySelectorAll('.sk-chip')];
    const msgs = JSON.parse(fig.dataset.msgs || '{}');
    const routes = JSON.parse(fig.dataset.routes || '{}');
    const runner = svg.querySelector('.sk-runner');
    const state = { hover: null, pinned: null, msg: null, token: 0 };

    /* Bulle ancrée à l'objet (au-dessus, ou en dessous s'il n'y a pas la place) */
    const place = (anchor, title, text) => {
      tip.innerHTML = '';
      if (title) { const b = document.createElement('b'); b.textContent = title; tip.append(b); }
      tip.append(document.createTextNode(text));
      tip.hidden = false;
      const f = fig.getBoundingClientRect(), r = anchor.getBoundingClientRect();
      const tw = tip.offsetWidth, th = tip.offsetHeight, cx = r.left + r.width / 2 - f.left;
      const left = Math.min(Math.max(cx, tw / 2 + 8), f.width - tw / 2 - 8);
      const above = r.top - f.top - th - 14 >= 0;
      tip.classList.toggle('is-below', !above);
      tip.style.left = `${left}px`;
      tip.style.top = `${above ? r.top - f.top : r.bottom - f.top}px`;
      tip.style.setProperty('--ax', `${cx - left + tw / 2}px`);
    };

    const render = () => {
      const tool = state.hover ?? state.pinned;
      const hit = tool ? Object.values(nodes).filter((g) => g.dataset.tools.split('|').includes(tool)) : [];
      Object.values(nodes).forEach((g) => g.classList.toggle('is-hl', hit.includes(g)));
      if (hit.length) fig.dataset.hl = tool; else delete fig.dataset.hl;
      chips.forEach((c) => c.setAttribute('aria-pressed', c.dataset.tool === state.pinned));
      const message = hit.length ? { id: hit[0].dataset.node, title: tool, text: chips.find((c) => c.dataset.tool === tool).dataset.fact } : state.msg;
      if (message && nodes[message.id]) place(nodes[message.id], message.title, message.text);
      else tip.hidden = true;
      fig.dispatchEvent(new CustomEvent('schema:state', { detail: { ids: hit.map((g) => g.dataset.node), tip: message } }));
    };
    fig.addEventListener('sk:show', () => { if (panel.classList.contains('is-active')) render(); });

    chips.forEach((c) => {
      const t = c.dataset.tool;
      c.addEventListener('pointerenter', () => { state.hover = t; render(); });
      c.addEventListener('pointerleave', () => { state.hover = null; render(); });
      c.addEventListener('focus', () => { state.hover = t; render(); });
      c.addEventListener('blur', () => { state.hover = null; render(); });
      c.addEventListener('click', () => { state.pinned = state.pinned === t ? null : t; render(); });
    });
    panel.addEventListener('keydown', (e) => { if (e.key === 'Escape' && state.pinned) { state.pinned = null; render(); } });
    fig.addEventListener('schema:activate', ({ detail: { id, tool } }) => {
      if (tool) chips.find((c) => c.dataset.tool === tool)?.click();
      else nodes[id]?.dispatchEvent(new Event('click'));
    });

    /* Boutons d'action */
    const acts = [...panel.querySelectorAll('.sk-act')];
    if (panel.dataset.mode === 'containers') {
      const cts = Object.values(nodes).filter((g) => g.classList.contains('nd-ct'));
      const links = [...svg.querySelectorAll('.lkg[data-for]')];
      let next = 0;
      const toggle = (g) => {
        const off = !g.classList.contains('is-off');
        g.classList.toggle('is-off', off);
        g.setAttribute('aria-pressed', !off);
        g.setAttribute('aria-label', off ? 'Conteneur Docker arrêté : cliquer pour le démarrer' : 'Conteneur Docker en marche : cliquer pour l’arrêter');
        links.forEach((l) => l.classList.toggle('is-off', l.dataset.for.split(' ').some((id) => nodes[id].classList.contains('is-off'))));
        state.msg = { id: g.dataset.node, text: off ? msgs.off : msgs.on };
        render();
      };
      cts.forEach((g) => {
        g.addEventListener('click', () => toggle(g));
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(g); } });
      });
      acts.forEach((a) => a.addEventListener('click', () => { toggle(cts[next % cts.length]); next += 1; }));
    } else {
      acts.forEach((a) => a.addEventListener('click', () => {
        const key = a.dataset.action;
        if (a.hasAttribute('aria-pressed')) { acts.forEach((b) => b.setAttribute('aria-pressed', b === a)); fig.dataset.fmode = key; }
        run(key);
      }));
    }

    async function run(key) {
      const my = ++state.token;
      const route = routes[key] || [];
      Object.values(nodes).forEach((g) => g.classList.remove('on'));
      state.msg = null;
      fig.dataset.phase = 'run';
      render();
      const done = () => {
        fig.dataset.phase = 'done';
        const m = msgs[key];
        if (m) { state.msg = { id: m[0], text: m[1] }; render(); }
      };
      if (motion.matches) { route.forEach((id) => nodes[id].classList.add('on')); done(); return; }
      const at = (id) => `translate(${nodes[id].dataset.x}px, ${+nodes[id].dataset.y - 14}px)`;
      runner.style.transition = 'none';
      runner.style.transform = at(route[0]);
      void runner.getBoundingClientRect();
      runner.style.transition = '';
      for (let i = 0; i < route.length; i++) {
        if (i > 0) {
          runner.style.transform = at(route[i]);
          fig.dispatchEvent(new CustomEvent('schema:leg', { detail: [route[i - 1], route[i]] }));
          await wait(680);
        } else await wait(120);
        if (my !== state.token) return;
        nodes[route[i]].classList.add('on');
        render();
        await wait(120);
        if (my !== state.token) return;
      }
      await wait(250);
      if (my === state.token) done();
    }
  }
}
