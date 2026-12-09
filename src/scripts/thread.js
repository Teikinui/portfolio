import '../styles/thread.css';

export function initThread({ reduced }) {
  if (reduced) return;

  const section = document.querySelector('#parcours');
  const wrap = section?.querySelector('.wrap');
  if (!wrap) return;

  const dates = [...wrap.querySelectorAll('article.job .job__when')];
  if (dates.length < 2) return;

  const thread = document.createElement('div');
  thread.className = 'career-thread';
  thread.setAttribute('aria-hidden', 'true');

  const track = document.createElement('div');
  track.className = 'career-thread__track';
  thread.append(track);

  const stops = dates.map((date) => {
    const node = document.createElement('span');
    node.className = 'career-thread__node';
    thread.append(node);
    return { date, job: date.closest('article'), node, y: 0 };
  });

  wrap.append(thread);
  wrap.classList.add('career-thread-wrap');

  let queued = false;
  let needsMeasure = true;
  let documentTop = 0;
  let first = 0;
  let length = 0;
  let start = 0;
  let span = 0;
  let halfViewport = 0;
  let lastProgress = -1;

  function measure() {
    const wrapTop = wrap.getBoundingClientRect().top;
    documentTop = wrapTop + window.scrollY;
    halfViewport = window.innerHeight / 2;

    for (const stop of stops) {
      const dateStyle = getComputedStyle(stop.date);
      const transform = getComputedStyle(stop.job).transform;
      // Retire le décalage temporaire de la révélation de life.js.
      const rise = transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m42;
      stop.bounds = stop.job.getBoundingClientRect();
      stop.rise = rise;
      stop.y = stop.date.getBoundingClientRect().top - wrapTop - rise
        + parseFloat(dateStyle.paddingTop) + parseFloat(dateStyle.lineHeight) / 2;
    }

    first = stops[0].y;
    length = stops.at(-1).y - first;
    const firstJob = stops[0];
    const lastJob = stops.at(-1);
    start = firstJob.bounds.top - firstJob.rise - wrapTop;
    span = lastJob.bounds.bottom - lastJob.rise - wrapTop - start;
    track.style.top = `${first}px`;
    track.style.height = `${length}px`;
    for (const { node, y } of stops) node.style.top = `${y}px`;
  }

  function update() {
    queued = false;
    if (needsMeasure) {
      measure();
      needsMeasure = false;
    }

    const midpoint = window.scrollY + halfViewport - documentTop;
    const progress = span > 0 ? Math.max(0, Math.min(1, (midpoint - start) / span)) : 0;
    if (progress !== lastProgress) {
      track.style.setProperty('--thread-progress', progress);
      lastProgress = progress;
    }

    for (const { date, node, y } of stops) {
      const lit = midpoint >= start && progress >= (y - first) / length;
      node.classList.toggle('is-lit', lit);
      date.classList.toggle('is-thread-lit', lit);
      if (lit && !node.classList.contains('has-lit')) node.classList.add('has-lit');
    }
  }

  function requestUpdate() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  function requestMeasure() {
    needsMeasure = true;
    requestUpdate();
  }

  new ResizeObserver(requestMeasure).observe(section);
  document.fonts.ready.then(requestMeasure);
  window.addEventListener('resize', requestMeasure, { passive: true });
  window.addEventListener('scroll', requestUpdate, { passive: true });
  requestUpdate();
}
