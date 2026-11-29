import { createVelocityTracker, projectDistance, rubberBand, solveSpring } from '@ui-sdk/react/gesture';

export const MIN_ZOOM = 0.32;
export const MAX_ZOOM = 1.65;
export const OVERVIEW_ZOOM = 0.48;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function prefersReducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function createCanvasController({ onCameraChange }) {
  const camera = { x: 80, y: 92, zoom: 0.94 };
  let worldEl = null;
  let viewportEl = null;
  let rafId = 0;
  let flight = null;
  let lastReportedZoom = Math.round(camera.zoom * 100);
  let lastOverview = camera.zoom < OVERVIEW_ZOOM;

  const vx = createVelocityTracker();
  const vy = createVelocityTracker();

  function apply() {
    if (worldEl) {
      worldEl.style.transform = `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${camera.zoom})`;
    }
    if (viewportEl) {
      const minor = 40 * camera.zoom;
      const major = 200 * camera.zoom;
      viewportEl.style.backgroundPosition = `${camera.x}px ${camera.y}px, ${camera.x}px ${camera.y}px, ${camera.x}px ${camera.y}px, ${camera.x}px ${camera.y}px`;
      viewportEl.style.backgroundSize = `${minor}px ${minor}px, ${minor}px ${minor}px, ${major}px ${major}px, ${major}px ${major}px`;
      const isOverview = camera.zoom < OVERVIEW_ZOOM;
      if (isOverview !== lastOverview) {
        lastOverview = isOverview;
        viewportEl.dataset.lod = isOverview ? 'overview' : 'detail';
      }
    }
    const percent = Math.round(camera.zoom * 100);
    if (percent !== lastReportedZoom) {
      lastReportedZoom = percent;
      onCameraChange?.({ ...camera, percent, overview: lastOverview });
    }
  }

  function stopFlight() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    flight = null;
  }

  function animateTo(target, { response = 0.42, dampingRatio = 1, velocityX = 0, velocityY = 0 } = {}) {
    stopFlight();
    const goal = {
      x: target.x ?? camera.x,
      y: target.y ?? camera.y,
      zoom: clamp(target.zoom ?? camera.zoom, MIN_ZOOM, MAX_ZOOM),
    };
    if (prefersReducedMotion()) {
      Object.assign(camera, goal);
      apply();
      onCameraChange?.({ ...camera, percent: Math.round(camera.zoom * 100), overview: camera.zoom < OVERVIEW_ZOOM });
      return;
    }
    const sx = solveSpring(response, dampingRatio, camera.x - goal.x, velocityX);
    const sy = solveSpring(response, dampingRatio, camera.y - goal.y, velocityY);
    const sz = solveSpring(response, 1, camera.zoom - goal.zoom, 0);
    const started = performance.now();

    flight = { goal, sx, sy, sz, started };

    function tick(now) {
      if (!flight) return;
      const elapsed = now - flight.started;
      const dx = flight.sx.position(elapsed);
      const dy = flight.sy.position(elapsed);
      const dz = flight.sz.position(elapsed);
      const vxNow = flight.sx.velocity(elapsed);
      const vyNow = flight.sy.velocity(elapsed);
      const settled =
        Math.abs(dx) < 0.35 &&
        Math.abs(dy) < 0.35 &&
        Math.abs(dz) < 0.002 &&
        Math.abs(vxNow) < 0.01 &&
        Math.abs(vyNow) < 0.01;

      if (settled || elapsed > 2400) {
        Object.assign(camera, flight.goal);
        flight = null;
        rafId = 0;
        apply();
        onCameraChange?.({ ...camera, percent: Math.round(camera.zoom * 100), overview: camera.zoom < OVERVIEW_ZOOM });
        return;
      }

      camera.x = flight.goal.x + dx;
      camera.y = flight.goal.y + dy;
      camera.zoom = flight.goal.zoom + dz;
      apply();
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
  }

  function startPan(clientX, clientY) {
    stopFlight();
    vx.reset();
    vy.reset();
    const now = performance.now();
    vx.add(now, clientX);
    vy.add(now, clientY);
    return { originX: clientX, originY: clientY, startX: camera.x, startY: camera.y };
  }

  function movePan(state, clientX, clientY) {
    const now = performance.now();
    vx.add(now, clientX);
    vy.add(now, clientY);
    camera.x = state.startX + (clientX - state.originX);
    camera.y = state.startY + (clientY - state.originY);
    apply();
  }

  function endPan() {
    if (prefersReducedMotion()) return;
    const now = performance.now();
    const velX = vx.velocity(now);
    const velY = vy.velocity(now);
    const speed = Math.hypot(velX, velY);
    if (speed < 0.08) return;
    const targetX = camera.x + projectDistance(velX, 0.994);
    const targetY = camera.y + projectDistance(velY, 0.994);
    animateTo({ x: targetX, y: targetY, zoom: camera.zoom }, { response: 0.52, dampingRatio: 1, velocityX: velX, velocityY: velY });
  }

  function panBy(dx, dy) {
    stopFlight();
    camera.x += dx;
    camera.y += dy;
    apply();
  }

  function zoomAt(clientX, clientY, rawZoom, { smooth = false } = {}) {
    stopFlight();
    let nextZoom = rawZoom;
    if (rawZoom < MIN_ZOOM) {
      nextZoom = MIN_ZOOM - rubberBand(MIN_ZOOM - rawZoom, 0.2, 0.45);
    } else if (rawZoom > MAX_ZOOM) {
      nextZoom = MAX_ZOOM + rubberBand(rawZoom - MAX_ZOOM, 0.35, 0.45);
    }
    const clamped = clamp(nextZoom, MIN_ZOOM, MAX_ZOOM);
    const rect = viewportEl?.getBoundingClientRect() ?? { left: 0, top: 0 };
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const worldX = (px - camera.x) / camera.zoom;
    const worldY = (py - camera.y) / camera.zoom;
    const targetX = px - worldX * clamped;
    const targetY = py - worldY * clamped;
    if (smooth) {
      animateTo({ x: targetX, y: targetY, zoom: clamped }, { response: 0.32, dampingRatio: 1 });
    } else {
      camera.x = targetX;
      camera.y = targetY;
      camera.zoom = clamped;
      apply();
    }
  }

  function fitBounds(bounds, padding = 104) {
    if (!viewportEl) return;
    const rect = viewportEl.getBoundingClientRect();
    const availableW = Math.max(240, rect.width - padding * 2);
    const availableH = Math.max(200, rect.height - padding * 2 - 72);
    const width = Math.max(1, bounds.maxX - bounds.minX);
    const height = Math.max(1, bounds.maxY - bounds.minY);
    const zoom = clamp(Math.min(availableW / width, availableH / height, 1.02), MIN_ZOOM, 1.05);
    const cx = (bounds.minX + bounds.maxX) / 2;
    const cy = (bounds.minY + bounds.maxY) / 2;
    const x = rect.width / 2 - cx * zoom;
    const y = (rect.height - 56) / 2 - cy * zoom;
    animateTo({ x, y, zoom }, { response: 0.44, dampingRatio: 1 });
  }

  function attach(viewport, world) {
    viewportEl = viewport;
    worldEl = world;
    if (viewportEl) viewportEl.dataset.lod = camera.zoom < OVERVIEW_ZOOM ? 'overview' : 'detail';
    apply();
  }

  return {
    camera,
    attach,
    apply,
    stopFlight,
    animateTo,
    startPan,
    movePan,
    endPan,
    panBy,
    zoomAt,
    fitBounds,
    screenToWorld(clientX, clientY) {
      const rect = viewportEl?.getBoundingClientRect() ?? { left: 0, top: 0 };
      return {
        x: (clientX - rect.left - camera.x) / camera.zoom,
        y: (clientY - rect.top - camera.y) / camera.zoom,
      };
    },
  };
}
