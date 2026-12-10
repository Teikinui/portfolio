import { toolFacts } from '../data/tool-facts.js';

export function initSkills() {
  const chapter = document.getElementById('competences');
  const track = document.querySelector('[data-track]');
  const rail = document.querySelector('[data-rail]');
  if (!chapter || !track || !rail) return;
  const panels = [...chapter.querySelectorAll('.skill-flight')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const bySlug = Object.fromEntries(Object.keys(toolFacts).map((name) => [slug(name), name]));
  const stepTexts = ['Identité présentée à Entra ID.', 'Zero Trust vérifie la politique d’accès.', 'Le tunnel relie la porte à l’application.', 'L’application est accessible sans port public.'];
  let gl = null, loading = null;
  const load3d = () => {
    if (gl || loading || reduced.matches || window.innerWidth < 861) return;
    loading = import('./skills-flight-3d.js').then(({ mountSkillFlight }) => {
      if (current < 0) return;
      try { gl = mountSkillFlight(panels); update(); } catch (error) { console.warn('Survol WebGL indisponible : schémas de repli affichés.', error); }
    }).catch((error) => console.warn('Survol 3D indisponible : schémas de repli affichés.', error)).finally(() => { loading = null; });
  };
  const focus = (panel, tool, selected = '') => {
    const scene = panel.querySelector('.skill__scene');
    const nodes = [...scene.querySelectorAll('[data-node]')];
    const hit = nodes.filter((n) => n.dataset.node.split(' ').includes(tool));
    scene.classList.toggle('is-focus', hit.length > 0);
    nodes.forEach((n) => n.classList.toggle('is-on', hit.includes(n)));
    panel.querySelectorAll('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === selected)));
    const name = bySlug[tool];
    gl?.highlight(name);
    panel.querySelector('[data-fact]').textContent = name ? toolFacts[name] : 'Survolez ou sélectionnez un outil pour découvrir son rôle et les projets liés.';
  };
  const phase = (panel, number, paused = false) => {
    panel.dataset.phase = String(number);
    panel.querySelectorAll('.sk-stage').forEach((n) => n.classList.toggle('is-current', Number(n.dataset.phase) === number));
    panel.querySelector('.skill__scene').classList.toggle('is-paused', paused);
    if (paused) panel.querySelector('[data-feedback]').textContent = stepTexts[number - 1];
  };
  panels.forEach((panel) => {
    const scene = panel.querySelector('.skill__scene');
    const info = panel.querySelector('[data-feedback]');
    let selected = '';
    panel.querySelectorAll('[data-tool]').forEach((button) => {
      button.addEventListener('pointerenter', () => focus(panel, button.dataset.tool, selected));
      button.addEventListener('focus', () => focus(panel, button.dataset.tool, selected));
      button.addEventListener('pointerleave', () => focus(panel, selected, selected));
      button.addEventListener('blur', () => focus(panel, selected, selected));
      button.addEventListener('click', () => { selected = selected === button.dataset.tool ? '' : button.dataset.tool; focus(panel, selected, selected); });
    });
    scene.querySelectorAll('[data-node]').forEach((node) => {
      const name = node.dataset.node.split(' ').map((s) => bySlug[s]).find(Boolean);
      if (!name) return;
      node.addEventListener('pointerenter', () => { panel.querySelector('[data-tooltip]').textContent = `${name} — ${toolFacts[name].split(' : ').at(-1).slice(0, 110)}`; });
      node.addEventListener('pointerleave', () => { panel.querySelector('[data-tooltip]').textContent = ''; });
    });
    if (panel.dataset.skill === 'conteneurs') {
      scene.querySelectorAll('.nd[data-node~="docker"]').forEach((node) => {
        node.style.cursor = 'pointer';
        node.addEventListener('click', () => {
          node.classList.toggle('is-stopped');
          info.textContent = node.classList.contains('is-stopped') ? 'Arcane arrête ce conteneur ; les autres continuent.' : 'Arcane redémarre le conteneur.';
        });
      });
    }
    panel.querySelectorAll('[data-action]').forEach((button) => button.addEventListener('click', () => {
      const action = button.dataset.action;
      if (action === 'step') { phase(panel, Number(button.dataset.phase), true); return; }
      if (action === 'access') {
        const blocked = button.getAttribute('aria-pressed') !== 'true';
        button.setAttribute('aria-pressed', String(blocked));
        button.textContent = blocked ? 'Utilisateur bloqué' : 'Utilisateur autorisé';
        panel.dataset.access = blocked ? 'blocked' : 'closed';
        panel.querySelector('[data-door-state]').textContent = blocked ? 'ACCÈS REFUSÉ' : 'CONTRÔLE D’ACCÈS';
        info.textContent = blocked ? 'Zero Trust refuse cette identité : la porte reste fermée.' : 'Identité autorisée : présentez-la pour ouvrir la porte.';
      } else if (action === 'identity') {
        const blocked = panel.querySelector('[data-action="access"]').getAttribute('aria-pressed') === 'true';
        panel.dataset.access = blocked ? 'blocked' : 'open';
        panel.querySelector('[data-door-state]').textContent = blocked ? 'ACCÈS REFUSÉ' : 'TUNNEL → APPLICATION';
        info.textContent = blocked ? 'Entra ID vérifie ; Zero Trust bloque. Accès refusé.' : 'Entra ID vérifie ; Zero Trust autorise ; le tunnel mène à l’application.';
        phase(panel, blocked ? 2 : 4);
      } else if (action === 'play') {
        const paused = button.getAttribute('aria-pressed') !== 'true';
        button.setAttribute('aria-pressed', String(paused));
        button.textContent = paused ? 'Rejouer' : 'Pause';
        scene.classList.toggle('is-paused', paused);
        info.textContent = paused ? 'Survol en pause.' : 'Survol repris.';
      } else if (action === 'container') {
        const stopped = button.getAttribute('aria-pressed') !== 'true';
        button.setAttribute('aria-pressed', String(stopped));
        button.textContent = stopped ? 'Démarrer le conteneur' : 'Arrêter le conteneur';
        scene.querySelector('.nd[data-node~="docker"]')?.classList.toggle('is-stopped', stopped);
        info.textContent = stopped ? 'Arcane arrête un conteneur ; les autres continuent.' : 'Le conteneur a redémarré.';
      } else if (action === 'restart') {
        scene.querySelectorAll('.is-stopped').forEach((n) => n.classList.remove('is-stopped'));
        const toggle = panel.querySelector('[data-action="container"]');
        toggle.textContent = 'Arrêter le conteneur'; toggle.setAttribute('aria-pressed', 'false');
        info.textContent = 'L’hôte redémarre ; ses conteneurs reviennent en service.';
      } else if (action === 'tunnel') {
        const off = panel.dataset.tunnel !== 'off'; panel.dataset.tunnel = off ? 'off' : 'on';
        button.setAttribute('aria-pressed', String(off)); button.textContent = off ? 'Tunnel WireGuard coupé' : 'Tunnel WireGuard actif';
        info.textContent = off ? 'Le site distant ne passe plus dans le tunnel.' : 'Le site distant rejoint le réseau par WireGuard.';
      } else if (action === 'alert') {
        panel.dataset.alert = panel.dataset.alert === 'true' ? 'false' : 'true';
        info.textContent = 'HarfangLab signale une alerte à l’analyste.';
      } else {
        panel.dataset.active = 'true';
        scene.classList.remove('is-live'); void scene.offsetWidth; scene.classList.add('is-live');
        info.textContent = ({ playbook: 'Git → n8n / Rundeck → scripts → playbook → serveurs prêts.', packet: 'DHCP attribue une adresse → DNS résout → pare-feu → routeur → Internet.', deploy: 'Intune pousse l’application vers les postes ; installation terminée.' })[action];
      }
    }));
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { entry.target.classList.toggle('is-visible', entry.isIntersecting); entry.target.querySelector('.skill__scene')?.classList.toggle('is-live', entry.isIntersecting); });
  }, { threshold: .2 });
  panels.forEach((panel) => io.observe(panel));
  const measure = () => panels.forEach((panel) => {
    const scene = panel.querySelector('.skill__scene');
    const svg = scene.querySelector('svg');
    const vb = svg.viewBox.baseVal;
    const k = Math.min(scene.clientWidth / vb.width, scene.clientHeight / vb.height);
    if (k > 0) scene.style.setProperty('--sf', `${Math.max(15 / k, 14).toFixed(2)}px`);
  });
  measure(); window.addEventListener('resize', measure);
  let current = -1;
  const update = () => {
    if (window.innerWidth < 861 || reduced.matches) { document.documentElement.classList.remove('skills-flying'); gl?.dispose(); gl = null; return; }
    const mid = window.innerWidth / 2;
    const idx = panels.findIndex((panel) => { const r = panel.getBoundingClientRect(); return r.left <= mid && r.right > mid; });
    document.documentElement.classList.toggle('skills-flying', idx >= 0);
    if (idx !== current) { current = idx; if (idx >= 0) phase(panels[idx], 1); }
    if (idx < 0 && gl) { gl.dispose(); gl = null; }
    if (idx >= 0) load3d();
    if (idx >= 0) {
      const r = panels[idx].getBoundingClientRect();
      const t = Math.max(0, Math.min(1, (mid - r.left) / r.width));
      const stage = panels[idx].querySelector('.skill-flight__stage');
      stage.style.setProperty('--zoom', String(Math.min(1, t * 5, (1 - t) * 5).toFixed(3)));
      stage.style.setProperty('--travel', String(t.toFixed(3)));
      stage.style.setProperty('--bank', String(Math.sin(t * Math.PI * 2).toFixed(2)));
      gl?.update(idx, t);
    }
  };
  window.addEventListener('rail:move', update); window.addEventListener('resize', update); reduced.addEventListener('change', update); update();
  const jump = (target) => {
    const el = document.getElementById(target);
    if (!el) return;
    if (window.innerWidth < 861) { el.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'start' }); return; }
    const x = el.getBoundingClientRect().left - track.getBoundingClientRect().left;
    const y = rail.getBoundingClientRect().top + window.scrollY + x - 56;
    window.scrollTo({ top: y, behavior: reduced.matches ? 'instant' : 'smooth' });
  };
  chapter.querySelectorAll('.skill-flight__nav a').forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault(); const target = link.hash.slice(1); jump(target);
    history.replaceState(null, '', `#${target}`);
  }));
  document.addEventListener('keydown', (event) => {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key) || current < 0 || !document.activeElement?.closest('#competences')) return;
    event.preventDefault(); jump(`skill-${panels[Math.max(0, Math.min(4, current + (event.key === 'ArrowDown' ? 1 : -1)))].dataset.skill}`);
  });
}
