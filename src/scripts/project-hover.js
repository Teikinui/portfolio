import '../styles/project-hover.css';

const SVG_NS = 'http://www.w3.org/2000/svg';
const CYCLE = 3200;
const EXIT = 120;
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function addTrace(layer, source, effect, delay = 0) {
  const trace = source.cloneNode(false);
  trace.setAttribute('class', `project-trace project-trace--${effect}`);
  trace.setAttribute('pathLength', '1');
  trace.style.setProperty('--trace-delay', `${delay}ms`);
  layer.append(trace);
}

function buildTraces(project) {
  for (const svg of project.querySelectorAll('.dg')) {
    const layer = document.createElementNS(SVG_NS, 'g');
    layer.setAttribute('class', 'project-traces');
    layer.setAttribute('aria-hidden', 'true');
    const edgeLayer = layer.cloneNode(false);
    const edges = [...svg.querySelectorAll('.dg-edge')];
    const nodes = [...svg.querySelectorAll('.dg-node rect')];
    const key = svg.querySelector('.dg-node--key rect');

    switch (project.dataset.project) {
      case 'infra':
        addTrace(layer, key, 'draw');
        break;
      case 'ansible':
        // Le schéma liste les départs du playbook avant les arrivées sur Debian.
        edges.forEach((edge, i) => addTrace(edgeLayer, edge, 'draw', Math.min(i * 70, 490)));
        break;
      case 'obsidian':
        edges.forEach((edge, i) => addTrace(edgeLayer, edge, 'draw', i * 230));
        addTrace(layer, key, 'pulse', 1280);
        break;
      case 'jobboard':
        edges.forEach((edge, i) => addTrace(edgeLayer, edge, 'draw', i * 450));
        nodes.forEach((node, i) => addTrace(layer, node, 'pulse', i * 450));
        break;
    }
    if (edgeLayer.childElementCount) svg.insertBefore(edgeLayer, svg.querySelector('[data-packets]'));
    if (layer.childElementCount) svg.append(layer);
  }
}

function prepareTags(project) {
  if (project.dataset.project !== 'infra') return [];
  const tags = [...project.querySelectorAll('.tools > span')];
  return ['Zero Trust', 'WireGuard'].map((word, i) => {
    const tag = tags.find((item) => item.textContent === word);
    const original = document.createElement('b');
    original.className = 'project-tag-original';
    original.append(...tag.childNodes);
    const overlay = document.createElement('i');
    overlay.className = 'project-tag-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    tag.classList.add('project-tag');
    tag.append(original, overlay);
    return { tag, overlay, word, delay: i * 800 };
  });
}

function updateTags(tags, time) {
  for (const { tag, overlay, word, delay } of tags) {
    const elapsed = time - delay;
    const scrambling = elapsed >= 0 && elapsed < 700;
    if (scrambling) {
      const resolved = Math.floor(elapsed / 700 * word.length);
      overlay.dataset.glyphs = [...word].map((letter, i) =>
        i < resolved || letter === ' ' ? letter : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
      ).join('');
    } else if (tag.hasAttribute('data-scrambling')) {
      overlay.dataset.glyphs = word;
    }
    tag.toggleAttribute('data-scrambling', scrambling);
  }
}

export function initProjectHover({ reduced }) {
  if (reduced) return;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  for (const project of document.querySelectorAll('.project[data-project]')) {
    let tags;
    let hovered = false;
    let playing = false;
    let frame = 0;
    let finish = 0;

    function sync() {
      const eligible = fine.matches && !motion.matches;
      const active = eligible && (hovered || project.matches(':focus-within') &&
        Boolean(project.querySelector(':focus-visible') || project.matches(':focus-visible')));
      if (active === playing) return;
      playing = active;
      clearTimeout(finish);

      if (active) {
        if (!tags) {
          buildTraces(project);
          tags = prepareTags(project);
        }
        // Un retour pendant le fondu redémarre la séquence à la première étape.
        project.removeAttribute('data-project-playing');
        project.getBoundingClientRect();
        project.setAttribute('data-project-playing', '');
        project.setAttribute('data-project-active', '');
        if (tags.length) {
          const start = performance.now();
          let previous = -1;
          const tick = (now) => {
            const time = Math.max(0, now - start);
            const step = Math.floor(time / 40);
            if (step !== previous) {
              updateTags(tags, time % CYCLE);
              previous = step;
            }
            frame = requestAnimationFrame(tick);
          };
          frame = requestAnimationFrame(tick);
        }
      } else {
        cancelAnimationFrame(frame);
        tags.forEach(({ tag }) => tag.removeAttribute('data-scrambling'));
        project.removeAttribute('data-project-active');
        if (eligible) finish = setTimeout(() => project.removeAttribute('data-project-playing'), EXIT);
        else project.removeAttribute('data-project-playing');
      }
    }

    function updateEligibility() {
      hovered = false;
      if (fine.matches && !motion.matches) project.tabIndex = 0;
      else project.removeAttribute('tabindex');
      sync();
    }

    project.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse' || !fine.matches) return;
      hovered = true;
      sync();
    });
    project.addEventListener('pointerleave', () => {
      hovered = false;
      sync();
    });
    project.addEventListener('focusin', sync);
    project.addEventListener('focusout', () => queueMicrotask(sync));
    fine.addEventListener('change', updateEligibility);
    motion.addEventListener('change', updateEligibility);
    updateEligibility();
  }
}
