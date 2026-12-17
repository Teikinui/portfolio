// The poster and the live globe use the same orthographic projection.
// Rotation only changes longitude, so each pixel's map coordinates can be cached.
const sphere = document.querySelector('[data-world]');
const canvas = sphere.querySelector('canvas');
const tools = document.querySelector('.rotate-tools');
const planet = sphere.parentElement;
const caption = tools.querySelector('span');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const plane = planet.querySelector('.plane');
const route = planet.querySelector('path');
const texture = new Image();
const rad = Math.PI / 180;

function fly(progress) {
  const d = route.getTotalLength() * progress;
  const point = route.getPointAtLength(d);
  const ahead = route.getPointAtLength(d + 1);
  const angle = Math.atan2(ahead.y - point.y, ahead.x - point.x) / rad;
  plane.setAttribute('transform', `translate(${point.x},${point.y}) rotate(${angle})`);
}
if (!reduced.matches) {
  const start = performance.now();
  function enter(now) {
    const p = Math.min(1, (now - start) / 2100);
    fly(0.07 + 0.5 * (1 - (1 - p) ** 3));
    if (p < 1) requestAnimationFrame(enter);
  }
  requestAnimationFrame(enter);
} else fly(0.57);

function enableRotation() {
  const map = document.createElement('canvas');
  const width = (map.width = 2048);
  const height = (map.height = width / 2);
  const source = map.getContext('2d');
  const ctx = canvas.getContext('2d');
  if (!source || !ctx) return;
  source.drawImage(texture, 0, 0, width, height);
  const pixels = new Uint32Array(source.getImageData(0, 0, width, height).data.buffer);
  const size = (canvas.height = canvas.width = Math.min(880, Math.ceil(sphere.offsetWidth * 1.6)));
  const frame = ctx.createImageData(size, size);
  const buffer = new Uint32Array(frame.data.buffer);
  const lookup = new Int32Array(buffer.length);
  const cos = Math.cos(12 * rad),
    sin = Math.sin(12 * rad);
  for (let i = 0; i < lookup.length; i++) {
    const x = (((i % size) + 0.5) * 2) / size - 1;
    const y = 1 - ((Math.floor(i / size) + 0.5) * 2) / size;
    const z = Math.sqrt(1 - x * x - y * y);
    if (!z) continue;
    const lat = Math.asin(y * cos + z * sin);
    const lon = Math.atan2(x, z * cos - y * sin);
    const row = Math.floor((0.5 - lat / Math.PI) * height);
    const col = Math.floor((1.5 + lon / (2 * Math.PI) - 78 / 360) * width) % width;
    lookup[i] = row * width + col;
  }

  // Project each destination using the same latitude and longitude as the map.
  const markers = [
    { pin: planet.querySelector('.tahiti'), lat: -17.65 * rad, lon: -149.4 },
    { pin: planet.querySelector('.paris'), lat: 48.86 * rad, lon: 2.35 },
  ];
  function locate(angle) {
    for (const { pin, lat, lon } of markers) {
      const delta = (lon + 78 - angle) * rad;
      const side = Math.cos(lat) * Math.cos(delta);
      const depth = side * cos + Math.sin(lat) * sin;
      pin.hidden = depth < 0;
      pin.style.left = 50 + 50 * Math.cos(lat) * Math.sin(delta) + '%';
      pin.style.top = 50 - 50 * (Math.sin(lat) * cos - side * sin) + '%';
    }
  }

  let angle = 0,
    animation,
    drag;
  function paint(value) {
    angle = value % 360;
    const away = Math.abs(angle) > 0.01;
    locate(angle);
    canvas.hidden = !away;
    planet.classList.toggle('exploring', away);
    const label = away ? 'Recentrer le trajet' : 'Faire tourner le globe';
    if (caption.textContent !== label) {
      caption.textContent = label;
      caption.parentElement.setAttribute('aria-label', label);
    }
    if (!away) return;
    const shift = Math.round((angle / 360) * width);
    const mask = width - 1;
    for (let i = 0; i < lookup.length; i++) {
      const index = lookup[i];
      buffer[i] = pixels[(index & ~mask) | ((index + shift) & mask)];
    }
    ctx.putImageData(frame, 0, 0);
  }
  function turn(direction) {
    cancelAnimationFrame(animation);
    const start = performance.now(),
      from = angle;
    const target = direction ? from + 45 * direction : Math.round(from / 360) * 360;
    function tick(now) {
      const p = reduced.matches ? 1 : Math.min(1, (now - start) / 560);
      paint(from + (target - from) * (1 - (1 - p) ** 3));
      if (p < 1) animation = requestAnimationFrame(tick);
    }
    animation = requestAnimationFrame(tick);
  }
  sphere.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    cancelAnimationFrame(animation);
    drag = { start: e.clientX, angle };
    sphere.setPointerCapture(e.pointerId);
  });
  sphere.addEventListener('pointermove', (e) => {
    if (!drag || !sphere.hasPointerCapture(e.pointerId)) return;
    const delta = e.clientX - drag.start;
    const diameter = sphere.offsetWidth;
    if (Math.abs(delta) < 3) return;
    cancelAnimationFrame(animation);
    animation = requestAnimationFrame(() => {
      if (drag) paint(drag.angle - (delta * 155) / diameter);
    });
  });
  sphere.addEventListener('lostpointercapture', () => {
    drag = null;
  });
  tools.querySelectorAll('button').forEach((button) =>
    button.addEventListener('click', () => {
      const direction = Number(button.dataset.turn);
      turn(!direction && !angle ? 1 : direction);
    }),
  );
  tools.hidden = false;
  sphere.classList.add('draggable');
}
texture.fetchPriority = 'low';
texture.src = sphere.dataset.world;
texture
  .decode()
  .then(enableRotation)
  .catch(() => {
    /* Keep the static map and its links. */
  });
