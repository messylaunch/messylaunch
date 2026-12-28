// The mess, as a 3D paper storm.
//
// A few hundred scraps of paper share one InstancedMesh. Each scrap is pulled
// toward a target that depends on the current mode:
//   storm  — everything orbits loosely; this is the mess you land in
//   flow   — the scraps fall into one rising stream (order showing up)
//   rocket — most of them assemble into the rocket; the rest hang back as dust
//   launch — the rocket leaves
//   calm   — what's left drifts slowly
// The pointer pushes scraps around in every mode. Nothing here is required for
// the page to work: the tap-through flow is plain DOM on top of this canvas.

import {
  Color,
  DirectionalLight,
  DoubleSide,
  DynamicDrawUsage,
  Fog,
  HemisphereLight,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  WebGLRenderer,
} from "three";

export type FieldMode = "storm" | "flow" | "rocket" | "launch" | "calm";

export type FieldOptions = {
  colors: { stage: string; paper: string; accent: string; accent2: string; blue: string };
  count: number;
  reduced: boolean;
  onReady?: () => void;
};

export type FieldApi = {
  setMode(mode: FieldMode): void;
  /** Pointer position in normalized stage coordinates: x and y from -1 to 1, y up. */
  pointer(nx: number, ny: number, active: boolean): void;
  burst(nx: number, ny: number): void;
  /** Where the rocket assembles: centre and half-height, in the same -1..1 stage coordinates. */
  setPad(nx: number, ny: number, half: number): void;
  setRunning(on: boolean): void;
  dispose(): void;
};

const CAM_Z = 10;
const FOV = 50;
const TAN = Math.tan((FOV * Math.PI) / 360);

// rocket regions
const BODY = 0;
const NOSE = 1;
const FIN = 2;
const WINDOW = 3;
const COLLAR = 4;
const FLAME = 5;
const NONE = 255;

// deterministic randomness, so the storm looks the same on every load
function mulberry(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Which part of the rocket a point falls in. The rocket spans y from -1 to 1.
function rocketRegion(x: number, y: number): number {
  const ax = Math.abs(x);
  let bodyHalf = -1;
  if (y >= 0.05 && y <= 1) {
    const s = (y - 0.05) / 0.95;
    bodyHalf = 0.31 * Math.pow(Math.max(0, 1 - s * s), 0.9);
  } else if (y >= -0.42 && y < 0.05) {
    bodyHalf = 0.31 - 0.05 * ((0.05 - y) / 0.47);
  }
  if (bodyHalf >= 0 && ax <= bodyHalf) {
    const dy = y - 0.2;
    if (x * x + dy * dy < 0.125 * 0.125) return WINDOW;
    if (y > 0.58) return NOSE;
    return BODY;
  }
  if (y >= -0.62 && y <= -0.02) {
    const f = (-0.02 - y) / 0.6;
    const inner = y >= -0.42 ? bodyHalf : 0.16;
    const outer = (y >= -0.42 ? bodyHalf : 0.26) + 0.3 * Math.pow(f, 1.2);
    if (ax > inner && ax <= outer) return FIN;
  }
  if (y >= -0.52 && y < -0.42 && ax < 0.19) return COLLAR;
  if (y >= -1 && y < -0.52) {
    const g = (y + 1) / 0.48;
    if (ax < 0.17 * Math.pow(g, 0.6)) return FLAME;
  }
  return NONE;
}

const MODES: Record<FieldMode, { k: number; damp: number; wander: number; spin: number; speed: number }> = {
  storm: { k: 1.0, damp: 1.6, wander: 0.9, spin: 1, speed: 1 },
  flow: { k: 5, damp: 3.5, wander: 0.35, spin: 0.7, speed: 1 },
  rocket: { k: 16, damp: 7, wander: 0.04, spin: 0, speed: 0.45 },
  launch: { k: 42, damp: 9, wander: 0.04, spin: 0, speed: 0.45 },
  calm: { k: 0.8, damp: 1.6, wander: 0.5, spin: 0.5, speed: 0.4 },
};

export function createField(canvas: HTMLCanvasElement, opts: FieldOptions): FieldApi | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null; // no WebGL: the page still works, it's just quieter
  }
  renderer.setClearColor(0x000000, 0);

  const stage = new Color(opts.colors.stage);
  const scene = new Scene();
  scene.fog = new Fog(stage, 7, 21);
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.set(0, 0, CAM_Z);
  scene.add(new HemisphereLight(0xffffff, stage.clone().lerp(new Color(0xffffff), 0.35), 2.1));
  const sun = new DirectionalLight(0xffffff, 2.6);
  sun.position.set(3, 6, 8);
  scene.add(sun);

  const N = opts.count;
  const geo = new PlaneGeometry(1, 1);
  const mat = new MeshStandardMaterial({ side: DoubleSide, roughness: 1, metalness: 0 });
  const mesh = new InstancedMesh(geo, mat, N);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;
  scene.add(mesh);

  const paper = new Color(opts.colors.paper);
  const accent = new Color(opts.colors.accent);
  const accent2 = new Color(opts.colors.accent2);
  const blue = new Color(opts.colors.blue);
  const ghost = paper.clone().lerp(stage, 0.62);
  const regionColor = [paper, accent, blue, blue, accent, accent2];

  const f = () => new Float32Array(N);
  const px = f(), py = f(), pz = f();
  const vx = f(), vy = f(), vz = f();
  const rx = f(), ry = f(), rz = f();
  const sx = f(), sy = f(), sz = f();
  const w = f(), h = f();
  const ph = f(), spd = f();
  const nx = f(), ny = f(), nz = f(); // storm home, normalized to the view
  const u0 = f(), o1 = f(), o2 = f(); // place in the stream
  const tx = f(), ty = f(), tz = f(); // place in the rocket
  const lag = f(), tilt = f();
  const cr = f(), cg = f(), cb = f(); // colour right now
  const hr = f(), hg = f(), hb = f(); // colour at home in the storm
  const region = new Uint8Array(N).fill(NONE);

  const rnd = mulberry(20261228);
  const rocketCount = Math.floor(N * 0.78);

  for (let i = 0; i < N; i++) {
    nx[i] = rnd() * 2 - 1;
    ny[i] = rnd() * 2 - 1;
    nz[i] = rnd() * 2 - 1;
    ph[i] = rnd() * Math.PI * 2;
    spd[i] = 0.55 + rnd() * 0.9;
    rx[i] = rnd() * 6.28;
    ry[i] = rnd() * 6.28;
    rz[i] = rnd() * 6.28;
    sx[i] = (rnd() - 0.5) * 2.2;
    sy[i] = (rnd() - 0.5) * 2.2;
    sz[i] = (rnd() - 0.5) * 1.4;
    const big = rnd() < 0.06;
    w[i] = big ? 0.42 + rnd() * 0.4 : 0.07 + rnd() * 0.2;
    h[i] = w[i] * (0.5 + rnd() * 1.1);
    if (big) nz[i] = -0.4 - rnd() * 0.6; // large sheets stay in the back
    u0[i] = rnd();
    o1[i] = rnd() + rnd() - 1;
    o2[i] = rnd() + rnd() - 1;
    lag[i] = rnd();
    tilt[i] = (rnd() - 0.5) * 0.3;

    const pick = rnd();
    const c = pick < 0.5 ? paper : pick < 0.64 ? accent : pick < 0.76 ? blue : ghost;
    hr[i] = cr[i] = c.r;
    hg[i] = cg[i] = c.g;
    hb[i] = cb[i] = c.b;
  }

  // The rocket is laid out as a brick grid sized to the number of scraps, so
  // the silhouette fills edge to edge with no holes on any screen. Whatever is
  // left over after the body is built becomes the flame.
  const solid = (x: number, y: number) => {
    const r = rocketRegion(x, y);
    return r === FLAME ? NONE : r;
  };
  let area = 0;
  for (let y = -0.62; y <= 1; y += 0.02) {
    for (let x = -0.66; x <= 0.66; x += 0.02) if (solid(x, y) !== NONE) area += 0.0004;
  }
  const gap = Math.sqrt(area / (rocketCount * 0.8));
  const tile = gap * 1.22; // tiles overlap their neighbours a little
  let slot = 0;
  for (let row = 0, y = 1 - gap / 2; y > -0.64; y -= gap, row++) {
    const shift = row % 2 ? gap / 2 : 0;
    for (let k = -Math.ceil(0.66 / gap); k * gap + shift <= 0.66; k++) {
      const x = k * gap + shift;
      const r = solid(x, y);
      if (r === NONE || slot >= rocketCount) continue;
      tx[slot] = x;
      ty[slot] = y;
      tz[slot] = (rnd() - 0.5) * 0.05;
      region[slot] = r;
      slot++;
    }
  }
  for (; slot < rocketCount; slot++) {
    for (let tries = 0; tries < 40; tries++) {
      const x = rnd() * 0.36 - 0.18;
      const y = -1 + rnd() * 0.48;
      if (rocketRegion(x, y) !== FLAME) continue;
      tx[slot] = x;
      ty[slot] = y;
      tz[slot] = (rnd() - 0.5) * 0.12;
      region[slot] = FLAME;
      break;
    }
  }

  let viewW = 10;
  let viewH = 2 * CAM_Z * TAN;
  let mode: FieldMode = "storm";
  let t = 0;
  let launchAt = 0;
  let colorFrames = 0;
  let running = false;
  let raf = 0;
  let last = 0;
  let ready = false;
  let disposed = false;

  let ptrX = 0, ptrY = 0, ptrOn = false;
  let padX = 0.5, padY = 0, padH = 0.6;
  let camX = 0, camY = 0;

  const dummy = new Object3D();
  const col = new Color();

  function resize() {
    const el = canvas.parentElement ?? canvas;
    const cw = Math.max(1, el.clientWidth);
    const ch = Math.max(1, el.clientHeight);
    const small = cw < 720;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2));
    renderer.setSize(cw, ch, false);
    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
    viewH = 2 * CAM_Z * TAN;
    viewW = viewH * camera.aspect;
  }

  // Where scrap i wants to be right now. Writes into target[0..2].
  const target = [0, 0, 0];
  function aim(i: number, speed: number) {
    const inRocket = region[i] !== NONE && (mode === "rocket" || mode === "launch");
    if (inRocket) {
      const scale = (padH * viewH) / 2;
      let cx = (padX * viewW) / 2;
      let cy = (padY * viewH) / 2 + Math.sin(t * 1.3) * 0.07;
      const lean = 0.14;
      let lx = tx[i];
      let ly = ty[i];
      if (mode === "launch") {
        const tau = t - launchAt;
        if (tau < 0.35) {
          cx += Math.sin(tau * 90) * 0.035; // rumble on the pad
        } else {
          const up = (tau - 0.35) * (tau - 0.35);
          cy += up * 11;
          cx += up * 1.6;
        }
        if (region[i] === FLAME) {
          const burn = Math.min(1, tau * 2.2);
          ly -= burn * (0.25 + lag[i] * 1.5);
          lx += Math.sin(t * 22 + ph[i]) * 0.07 * burn;
        }
      } else if (region[i] === FLAME) {
        ly += Math.sin(t * 9 + ph[i]) * 0.035;
      }
      const cs = Math.cos(lean), sn = Math.sin(lean);
      target[0] = cx + (lx * cs + ly * sn) * scale;
      target[1] = cy + (-lx * sn + ly * cs) * scale;
      target[2] = tz[i] * scale + 0.5;
      return;
    }
    if (mode === "flow") {
      let u = u0[i] + t * 0.035 * spd[i];
      u -= Math.floor(u);
      // low along the bottom, then climbing at the far side: clear of the words
      const wide = viewW > viewH;
      const climb = wide ? 0.7 * Math.pow(u, 2.6) : 0.22 * Math.pow(u, 1.5);
      target[0] = (u - 0.5) * viewW * 1.5;
      target[1] = -viewH * 0.46 + viewH * climb + Math.sin(u * 7 + t * 0.5) * 0.22 + o1[i] * 0.45;
      target[2] = -2 + o2[i] * 1.3 + Math.sin(u * 5 + ph[i]) * 0.5;
      return;
    }
    // storm, calm, and the dust that stays out of the rocket: a slow orbit
    const bx = nx[i] * viewW * 0.85;
    const bz = nz[i] * 5.5 - 1.5;
    const a = t * 0.07 * spd[i] * speed + ph[i];
    const ca = Math.cos(a), sa = Math.sin(a);
    target[0] = bx * ca - bz * sa * 0.9;
    target[1] = ny[i] * viewH * 0.75 + Math.sin(t * 0.35 + ph[i] * 3) * 0.35;
    target[2] = (bx * sa + bz * ca) * 0.55 - 1.2;
  }

  function writeMatrix(i: number, bw: number, bh: number) {
    dummy.position.set(px[i], py[i], pz[i]);
    dummy.rotation.set(rx[i], ry[i], rz[i]);
    dummy.scale.set(bw, bh, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }

  function step(dt: number) {
    t += dt;
    const m = MODES[mode];
    const assembling = mode === "rocket" || mode === "launch";
    const bitSize = ((padH * viewH) / 2) * tile;
    const decay = Math.exp(-m.damp * dt);
    const reach = Math.max(1.3, Math.min(viewW, viewH) * 0.22);
    const cxw = (ptrX * viewW) / 2;
    const cyw = (ptrY * viewH) / 2;
    const push = assembling ? 14 : 26;
    const recolor = colorFrames > 0;
    if (recolor) colorFrames--;

    for (let i = 0; i < N; i++) {
      aim(i, m.speed);
      const mine = assembling && region[i] !== NONE;
      const k = mine ? m.k : assembling ? MODES.calm.k : m.k;

      // a scrap that wraps from the end of the stream back to the start
      // jumps there instead of flying across the screen
      if (mode === "flow" && Math.abs(target[0] - px[i]) > viewW * 1.1) {
        px[i] = target[0];
        py[i] = target[1];
        pz[i] = target[2];
        vx[i] = vy[i] = vz[i] = 0;
      }

      const wander = mine ? (region[i] === FLAME ? 0.5 : m.wander) : m.wander || 0.5;
      vx[i] += ((target[0] - px[i]) * k + Math.sin(t * 0.9 + ph[i] * 2.1) * wander) * dt;
      vy[i] += ((target[1] - py[i]) * k + Math.cos(t * 0.8 + ph[i] * 1.7) * wander) * dt;
      vz[i] += ((target[2] - pz[i]) * k + Math.sin(t * 0.6 + ph[i]) * wander * 0.6) * dt;

      if (ptrOn) {
        const s = CAM_Z / (CAM_Z - pz[i]); // where the scrap appears on the z=0 plane
        const dx = px[i] * s - cxw;
        const dy = py[i] * s - cyw;
        const d2 = dx * dx + dy * dy;
        if (d2 < reach * reach) {
          const d = Math.sqrt(d2) + 0.0001;
          const fall = 1 - d / reach;
          const force = fall * fall * push * dt;
          vx[i] += (dx / d) * force - (dy / d) * force * 0.45;
          vy[i] += (dy / d) * force + (dx / d) * force * 0.45;
        }
      }

      const dk = mine ? decay : assembling ? Math.exp(-MODES.calm.damp * dt) : decay;
      vx[i] *= dk;
      vy[i] *= dk;
      vz[i] *= dk;
      px[i] += vx[i] * dt;
      py[i] += vy[i] * dt;
      pz[i] += vz[i] * dt;

      let bw = w[i];
      let bh = h[i];
      if (mine) {
        // settle flat, facing out, like tiles in a mosaic
        const ease = 1 - Math.exp(-6 * dt);
        rx[i] -= rx[i] * ease;
        ry[i] -= ry[i] * ease;
        rz[i] += (tilt[i] - rz[i]) * ease;
        bw = bitSize * (0.96 + lag[i] * 0.3);
        bh = bitSize * (0.96 + (1 - lag[i]) * 0.3);
      } else {
        const spin = assembling ? MODES.calm.spin : m.spin;
        rx[i] += sx[i] * spin * dt;
        ry[i] += sy[i] * spin * dt;
        rz[i] += sz[i] * spin * dt;
      }
      writeMatrix(i, bw, bh);

      if (recolor) {
        const to = mine ? regionColor[region[i]] : null;
        const tr = to ? to.r : hr[i];
        const tg = to ? to.g : hg[i];
        const tb = to ? to.b : hb[i];
        cr[i] += (tr - cr[i]) * 0.09;
        cg[i] += (tg - cg[i]) * 0.09;
        cb[i] += (tb - cb[i]) * 0.09;
        mesh.setColorAt(i, col.setRGB(cr[i], cg[i], cb[i]));
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (recolor && mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    if (mode === "launch" && t - launchAt > 2.6) setMode("calm");

    camX += (ptrX * 0.55 - camX) * 0.05;
    camY += (ptrY * 0.3 - camY) * 0.05;
    camera.position.set(camX, camY, CAM_Z);
    camera.lookAt(0, 0, 0);
  }

  function draw() {
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      opts.onReady?.();
    }
  }

  // Put every scrap exactly where it wants to be. Used for the first frame,
  // and instead of animating when the visitor prefers reduced motion.
  function settle() {
    const m = MODES[mode];
    const assembling = mode === "rocket" || mode === "launch";
    const bitSize = ((padH * viewH) / 2) * tile;
    for (let i = 0; i < N; i++) {
      aim(i, m.speed);
      px[i] = target[0];
      py[i] = target[1];
      pz[i] = target[2];
      vx[i] = vy[i] = vz[i] = 0;
      const mine = assembling && region[i] !== NONE;
      if (mine) {
        rx[i] = ry[i] = 0;
        rz[i] = tilt[i];
      }
      writeMatrix(i, mine ? bitSize : w[i], mine ? bitSize : h[i]);
      const to = mine ? regionColor[region[i]] : null;
      cr[i] = to ? to.r : hr[i];
      cg[i] = to ? to.g : hg[i];
      cb[i] = to ? to.b : hb[i];
      mesh.setColorAt(i, col.setRGB(cr[i], cg[i], cb[i]));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }

  function frame(now: number) {
    if (!running || disposed) return;
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    step(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }

  function setMode(next: FieldMode) {
    if (next === mode) return;
    mode = next;
    colorFrames = 110;
    if (next === "launch") launchAt = t;
    if (opts.reduced) {
      // no flying around: the launch simply ends in the calm state
      if (next === "launch") mode = "calm";
      settle();
      draw();
    }
  }

  const ro = new ResizeObserver(() => {
    resize();
    if (opts.reduced || !running) {
      if (opts.reduced) settle();
      draw();
    }
  });
  ro.observe(canvas.parentElement ?? canvas);

  resize();
  settle();
  draw();

  return {
    setMode,
    pointer(x, y, active) {
      ptrX = x;
      ptrY = y;
      ptrOn = active && !opts.reduced;
    },
    burst(x, y) {
      if (opts.reduced) return;
      const cxw = (x * viewW) / 2;
      const cyw = (y * viewH) / 2;
      const reach = Math.max(2, Math.min(viewW, viewH) * 0.4);
      for (let i = 0; i < N; i++) {
        const s = CAM_Z / (CAM_Z - pz[i]);
        const dx = px[i] * s - cxw;
        const dy = py[i] * s - cyw;
        const d = Math.sqrt(dx * dx + dy * dy) + 0.0001;
        if (d < reach) {
          const kick = (1 - d / reach) * 9;
          vx[i] += (dx / d) * kick;
          vy[i] += (dy / d) * kick;
          vz[i] += (lag[i] - 0.5) * kick * 0.6;
        }
      }
    },
    setPad(x, y, half) {
      padX = x;
      padY = y;
      padH = Math.max(0.05, half);
      if (opts.reduced) {
        settle();
        draw();
      }
    },
    setRunning(on) {
      if (opts.reduced || disposed) return;
      if (on && !running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else if (!on && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    },
    dispose() {
      disposed = true;
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      geo.dispose();
      mat.dispose();
      mesh.dispose();
      renderer.dispose();
    },
  };
}
