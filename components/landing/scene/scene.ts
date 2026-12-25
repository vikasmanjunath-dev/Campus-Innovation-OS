/**
 * The 3D dive. This file is the ONLY importer of three.js, and it is loaded with a dynamic import after
 * window load and idle, so it ships as its own chunk. All constants come from lib/scene/score.ts.
 *
 * Budget (checked in tests/e2e/scene.spec.ts via window.__sceneStats): <=100 draw calls, <=150k triangles,
 * no textures. Every geometry, material and listener is released by dispose().
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Material,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PerspectiveCamera,
  Points,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import {
  AUDIENCE_META,
  CAMERA_KEYS,
  CONSTELLATION,
  GATES,
  GATE_RADIUS,
  PERF,
  SIDE_OFFSET,
  STATUS,
  WIDE_MIN_PX,
  clamp,
  keyPosition,
  localProgress,
  type DegradeStep,
} from "@/lib/scene/score";
import { NODES } from "@/lib/scene/nodes";
import { setDegrade, state } from "@/lib/scene/store";

export type SceneHooks = {
  onReady(): void;
  /** Frame guard exhausted its steps, the context was lost, or setup failed. */
  onCalm(reason: "frame-guard" | "error"): void;
};

export type SceneStats = {
  calls: number;
  triangles: number;
  avgMs: number;
  dpr: number;
  degrade: DegradeStep | null;
  frames: number;
};

declare global {
  interface Window {
    __sceneStats?: SceneStats;
  }
}

const VERT_POINTS = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uSize;
  uniform float uPx;
  varying float vTw;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    vTw = 0.55 + 0.45 * sin(uTime * (0.6 + aSeed) + aSeed * 40.0);
    gl_PointSize = clamp(uSize * uPx * (30.0 / -mv.z), 1.0, 7.0 * uPx);
  }
`;
const FRAG_POINTS = /* glsl */ `
  uniform vec3 uAccent;
  varying float vTw;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = (1.0 - d * 2.0) * vTw;
    gl_FragColor = vec4(mix(vec3(0.62, 0.7, 0.9), uAccent, 0.45) * a, 1.0);
  }
`;
const VERT_UV = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vPos;
  void main() { vUv = uv; vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const FRAG_GATE = /* glsl */ `
  uniform float uTime; uniform float uActive; uniform vec3 uAccent;
  varying vec2 vUv;
  void main() {
    float w = 0.5 + 0.5 * sin(vUv.x * 6.28318 * 4.0 - uTime * 1.6);
    float base = 0.3 + 0.7 * uActive;
    gl_FragColor = vec4(uAccent * (base + w * 0.55 * (0.35 + uActive)), 1.0);
  }
`;
const FRAG_HALO = /* glsl */ `
  uniform float uTime; uniform float uActive; uniform vec3 uAccent; uniform float uR;
  varying vec3 vPos;
  void main() {
    float r = length(vPos.xy) / uR;
    float fall = 1.0 - smoothstep(1.0, 1.75, r);
    float pulse = 0.85 + 0.15 * sin(uTime * 1.3);
    gl_FragColor = vec4(uAccent * fall * fall * pulse * (0.10 + 0.4 * uActive), 1.0);
  }
`;
const FRAG_MILESTONE = /* glsl */ `
  uniform float uFill; uniform vec3 uAccent;
  varying vec3 vPos;
  void main() {
    float a = atan(vPos.x, vPos.y);
    float f = a < 0.0 ? a / 6.28318 + 1.0 : a / 6.28318;
    float on = step(f, uFill);
    gl_FragColor = vec4(uAccent * mix(0.12, 1.1, on), 1.0);
  }
`;

type Disposable = { dispose(): void };

export function mountScene(container: HTMLElement, hooks: SceneHooks): { dispose(): void; setParticles(frac: number): void } {
  // `?guard=off` keeps the frame guard from degrading the scene. For software-GL screenshots and tests only.
  const guardOn = new URLSearchParams(window.location.search).get("guard") !== "off";
  const coarse = window.matchMedia?.("(pointer: coarse)").matches || window.innerWidth < 768;
  const dprMax = Math.min(window.devicePixelRatio || 1, coarse ? PERF.dprCapMobile : PERF.dprCap);

  const renderer = new WebGLRenderer({ antialias: !coarse, powerPreference: "high-performance", alpha: false });
  renderer.setClearColor(new Color(0x04060b), 1);
  let dpr = dprMax;
  renderer.setPixelRatio(dpr);
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  container.appendChild(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(55, 1, 0.1, 400);
  const owned: Disposable[] = [];
  const own = <T extends Disposable>(x: T): T => (owned.push(x), x);

  /* ── shared uniforms ── */
  const uTime = { value: 0 };
  const uAccent = { value: new Vector3(...AUDIENCE_META[state.audience].rgb) };
  const accentTarget = new Vector3();

  /* ── dust ── */
  const dustGeo = own(new BufferGeometry());
  {
    const n = PERF.dustCount;
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 70;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 38;
      pos[i * 3 + 2] = 24 - Math.random() * 250;
      seed[i] = Math.random();
    }
    dustGeo.setAttribute("position", new BufferAttribute(pos, 3));
    dustGeo.setAttribute("aSeed", new BufferAttribute(seed, 1));
  }
  const dustMat = own(
    new ShaderMaterial({
      vertexShader: VERT_POINTS,
      fragmentShader: FRAG_POINTS,
      uniforms: { uTime, uAccent, uSize: { value: 2.4 }, uPx: { value: dpr } },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    })
  );
  const dust = new Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  scene.add(dust);

  /* ── gates ── */
  const gateActive = GATES.map(() => ({ value: 0 }));
  const gateMats: ShaderMaterial[] = [];
  GATES.forEach((g, gi) => {
    const torus = own(new TorusGeometry(GATE_RADIUS, 0.07, 8, 112));
    const ringMat = own(
      new ShaderMaterial({
        vertexShader: VERT_UV,
        fragmentShader: FRAG_GATE,
        uniforms: { uTime, uAccent, uActive: gateActive[gi]! },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      })
    );
    gateMats.push(ringMat);
    const ring = new Mesh(torus, ringMat);
    ring.position.z = g.z;
    scene.add(ring);

    const haloGeo = own(new RingGeometry(GATE_RADIUS * 0.98, GATE_RADIUS * 1.75, 96, 1));
    const haloMat = own(
      new ShaderMaterial({
        vertexShader: VERT_UV,
        fragmentShader: FRAG_HALO,
        uniforms: { uTime, uAccent, uActive: gateActive[gi]!, uR: { value: GATE_RADIUS } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
      })
    );
    const halo = new Mesh(haloGeo, haloMat);
    halo.position.z = g.z - 0.02;
    scene.add(halo);
  });

  /* ── gate 3: milestone ring that fills as mentors sign off ── */
  const uFill = { value: 0 };
  {
    const geo = own(new RingGeometry(1.7, 1.98, 96, 1));
    const mat = own(
      new ShaderMaterial({
        vertexShader: VERT_UV,
        fragmentShader: FRAG_MILESTONE,
        uniforms: { uAccent, uFill },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
      })
    );
    const m = new Mesh(geo, mat);
    m.position.z = GATES[2].z + 0.05;
    scene.add(m);
  }

  /* ── gate 2: commit branch that grows ── */
  const BRANCH_COUNT = 150;
  const branchGeo = own(new BufferGeometry());
  {
    const pos = new Float32Array(BRANCH_COUNT * 3);
    const seed = new Float32Array(BRANCH_COUNT);
    let k = 0;
    const put = (x: number, y: number) => {
      pos[k * 3] = x;
      pos[k * 3 + 1] = y;
      pos[k * 3 + 2] = GATES[1].z + 0.1;
      seed[k] = (k % 7) / 7;
      k++;
    };
    for (let i = 0; i < 70; i++) {
      const t = i / 69;
      put(-2.5 + t * 5, -1.3 + t * 2.6 + Math.sin(t * 9) * 0.18);
    }
    [0.22, 0.5, 0.78].forEach((at, bi) => {
      const ox = -2.5 + at * 5;
      const oy = -1.3 + at * 2.6;
      for (let i = 0; i < 26 && k < BRANCH_COUNT; i++) {
        const t = i / 25;
        put(ox + t * 1.1, oy + (bi % 2 ? -1 : 1) * t * 1.2);
      }
    });
    while (k < BRANCH_COUNT) put(2.5, 1.3);
    branchGeo.setAttribute("position", new BufferAttribute(pos, 3));
    branchGeo.setAttribute("aSeed", new BufferAttribute(seed, 1));
  }
  const branchMat = own(
    new ShaderMaterial({
      vertexShader: VERT_POINTS,
      fragmentShader: FRAG_POINTS,
      uniforms: { uTime, uAccent, uSize: { value: 5.5 }, uPx: { value: dpr } },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    })
  );
  const branch = new Points(branchGeo, branchMat);
  branch.frustumCulled = false;
  branchGeo.setDrawRange(0, 0);
  scene.add(branch);

  /* ── gate 4: three evidence tags light up ── */
  const tagGeo = own(new SphereGeometry(0.34, 12, 8));
  const tags = [-1.7, 0, 1.7].map((x, i) => {
    const mat = own(new MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: AdditiveBlending, depthWrite: false }));
    const m = new Mesh(tagGeo, mat);
    m.position.set(x, i === 1 ? -0.5 : 0.5, GATES[3].z + 0.1);
    scene.add(m);
    return m;
  });

  /* ── gate 1: the spark that ignites while a student types ── */
  const spark = new Mesh(
    own(new SphereGeometry(0.4, 16, 12)),
    own(new MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: AdditiveBlending, depthWrite: false }))
  );
  spark.position.set(0, 0, GATES[0].z + 0.3);
  spark.scale.setScalar(0.001);
  scene.add(spark);

  /* ── constellation: ONE InstancedMesh + faint edges ── */
  const N = Math.min(CONSTELLATION.count, PERF.maxNodes);
  const nodeGeo = own(new SphereGeometry(0.3, 8, 6));
  const nodeMat = own(new MeshBasicMaterial({ color: 0xffffff }));
  const nodes = new InstancedMesh(nodeGeo, nodeMat, N);
  nodes.frustumCulled = false;
  scene.add(nodes);
  const glow = new Float32Array(N);
  const dummy = new Object3D();
  const tmpCol = new Color();
  const baseRgb = NODES.map((n) => STATUS[n.evidence].rgb);

  {
    const seg: number[] = [];
    for (let i = 0; i < N; i++) {
      if (i === CONSTELLATION.igniteIndex) continue;
      const a = NODES[i];
      const d: [number, number][] = [];
      for (let j = 0; j < N; j++) {
        if (j === i || j === CONSTELLATION.igniteIndex) continue;
        const b = NODES[j];
        d.push([(a!.x - b!.x) ** 2 + (a!.y - b!.y) ** 2 + (a!.z - b!.z) ** 2, j]);
      }
      d.sort((u, v) => u[0] - v[0]);
      for (const [, j] of d.slice(0, 2)) if (i < j || !seg.length) seg.push(a!.x, a!.y, a!.z, NODES[j]!.x, NODES[j]!.y, NODES[j]!.z);
    }
    const g = own(new BufferGeometry());
    g.setAttribute("position", new BufferAttribute(new Float32Array(seg), 3));
    const m = own(new LineBasicMaterial({ color: 0x6f86b8, transparent: true, opacity: 0.14, blending: AdditiveBlending, depthWrite: false }));
    const lines = new LineSegments(g, m);
    lines.frustumCulled = false;
    scene.add(lines);
  }

  /* ── camera rails ── */
  let wide = container.clientWidth >= WIDE_MIN_PX;
  let posCurve: CatmullRomCurve3;
  let lookCurve: CatmullRomCurve3;
  const buildCurves = () => {
    const dx = wide ? SIDE_OFFSET : 0;
    posCurve = new CatmullRomCurve3(CAMERA_KEYS.map((k) => new Vector3(k.pos[0] + dx * k.side, k.pos[1], k.pos[2])), false, "catmullrom", 0.5);
    lookCurve = new CatmullRomCurve3(CAMERA_KEYS.map((k) => new Vector3(k.look[0] + dx * k.side, k.look[1], k.look[2])), false, "catmullrom", 0.5);
  };
  buildCurves();
  state.wide = wide;

  /* ── sizing ── */
  const resize = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 68 : 55;
    camera.updateProjectionMatrix();
    const nowWide = w >= WIDE_MIN_PX;
    if (nowWide !== wide) {
      wide = nowWide;
      state.wide = wide;
      buildCurves();
    }
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  /* ── parallax: pointer or gyro, limited to +-PERF.parallaxDeg ── */
  const maxRad = (PERF.parallaxDeg * Math.PI) / 180;
  const par = { tx: 0, ty: 0, x: 0, y: 0 };
  const onPointer = (e: PointerEvent) => {
    par.tx = (e.clientX / window.innerWidth) * 2 - 1;
    par.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };
  const onTilt = (e: DeviceOrientationEvent) => {
    if (e.gamma == null || e.beta == null) return;
    par.tx = clamp(e.gamma / 30, -1, 1);
    par.ty = clamp((e.beta - 45) / 30, -1, 1);
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  if (coarse) window.addEventListener("deviceorientation", onTilt, { passive: true });

  /* ── run loop with pause + frame guard ── */
  let raf = 0;
  let running = false;
  let visible = true;
  let inView = true;
  let last = 0;
  let time = 0;
  let ps = state.p;
  const accentNow = new Vector3().copy(uAccent.value);
  let frames = 0;
  let sum = 0;
  let count = 0;
  let warm = 40;
  let disposed = false;
  let degradeIdx = 0;
  let avgMs = 0;
  let igniteSeq = state.ignite.seq;
  let igniteT0 = -9;
  let focusSeq = state.focus.seq;
  let focusT0 = -9;
  const posV = new Vector3();
  const lookV = new Vector3();

  const degrade = () => {
    const steps: DegradeStep[] = ["dpr", "particles", "calm"];
    while (degradeIdx < steps.length) {
      const step = steps[degradeIdx++];
      if (step === "dpr") {
        if (dpr <= PERF.dprFloor) continue;
        dpr = PERF.dprFloor;
        renderer.setPixelRatio(dpr);
        dustMat.uniforms.uPx!.value = dpr;
        branchMat.uniforms.uPx!.value = dpr;
        resize();
      } else if (step === "particles") {
        dustGeo.setDrawRange(0, Math.floor(PERF.dustCount / 2));
      }
      setDegrade(step!);
      if (step === "calm") {
        stop();
        hooks.onCalm("frame-guard");
      }
      return;
    }
  };

  const tick = (now: number) => {
    if (!running || disposed) return;
    raf = requestAnimationFrame(tick);
    const dtRaw = (now - last) / 1000;
    last = now;
    if (dtRaw > 0.25) return; // resumed after a pause: do not count or animate the gap
    const dt = Math.min(dtRaw, 0.05);
    time += dt;
    uTime.value = time;

    // frame guard: rolling average over PERF.windowFrames
    if (warm > 0) warm--;
    else {
      sum += dtRaw * 1000;
      if (++count === PERF.windowFrames) {
        avgMs = sum / count;
        sum = 0;
        count = 0;
        if (guardOn && avgMs > PERF.budgetMs) degrade();
        if (disposed) return;
      }
    }

    // camera: damped progress, then eased spline
    ps += (state.p - ps) * (1 - Math.exp(-dt * PERF.cameraDamping));
    const { i, f } = keyPosition(ps);
    const t = (i + f) / (CAMERA_KEYS.length - 1);
    posCurve.getPoint(t, posV);
    lookCurve.getPoint(t, lookV);
    const sway = 1 - clamp(ps / 0.12);
    posV.x += Math.sin(time * 0.35) * 0.18 * sway;
    posV.y += Math.cos(time * 0.28) * 0.12 * sway;
    camera.position.copy(posV);
    camera.lookAt(lookV);
    par.x += (par.tx - par.x) * 0.06;
    par.y += (par.ty - par.y) * 0.06;
    camera.rotateY(-par.x * maxRad);
    camera.rotateX(-par.y * maxRad);

    // accent eases to the audience colour
    accentTarget.set(...AUDIENCE_META[state.audience].rgb);
    accentNow.lerp(accentTarget, 1 - Math.exp(-dt / PERF.accentTau));
    uAccent.value.copy(accentNow);

    // gate emphasis + per-gate effects
    GATES.forEach((g, gi) => {
      const centre = (g.p[0] + g.p[1]) / 2;
      const target = clamp(1 - Math.abs(ps - centre) / 0.13);
      gateActive[gi]!.value += (target - gateActive[gi]!.value) * (1 - Math.exp(-dt * 6));
    });
    uFill.value = clamp(localProgress(ps, 3) * 1.25);
    branchGeo.setDrawRange(0, Math.floor(BRANCH_COUNT * clamp(localProgress(ps, 2) * 1.3)));
    const l4 = localProgress(ps, 4);
    tags.forEach((m, ti) => {
      const on = clamp((l4 - (0.12 + ti * 0.2)) * 6);
      m.scale.setScalar(0.001 + on * (1 + 0.08 * Math.sin(time * 2 + ti)));
      (m.material as MeshBasicMaterial).color.setRGB(accentNow.x * on, accentNow.y * on, accentNow.z * on);
    });

    // student spark
    if (state.ignite.seq !== igniteSeq) {
      igniteSeq = state.ignite.seq;
      igniteT0 = time;
    }
    const ign = state.ignite.on ? 1 : 0;
    const sparkS = spark.scale.x + (ign * (1 + 0.5 * Math.exp(-(time - igniteT0) * 2.5) * Math.cos((time - igniteT0) * 9)) - spark.scale.x) * (1 - Math.exp(-dt * 8));
    spark.scale.setScalar(Math.max(0.001, sparkS));
    (spark.material as MeshBasicMaterial).color.setRGB(accentNow.x, accentNow.y, accentNow.z);

    // nodes
    if (state.focus.seq !== focusSeq) {
      focusSeq = state.focus.seq;
      focusT0 = time;
    }
    const k = 1 - Math.exp(-dt / 0.14);
    const mask = state.mask;
    for (let n = 0; n < N; n++) {
      const isIgnite = n === CONSTELLATION.igniteIndex;
      const target = isIgnite ? ign : mask[n];
      glow[n]! += (target! - glow[n]!) * k;
      const g = glow[n];
      let s = isIgnite ? 0.001 + g! * 1.6 : 0.5 + g! * 0.95;
      if (n === state.focus.id) s += 1.1 * Math.exp(-(time - focusT0) * 2.2);
      if (isIgnite && ign) s += 0.9 * Math.exp(-(time - igniteT0) * 2.5);
      const nd = NODES[n];
      dummy.position.set(nd!.x, nd!.y, nd!.z);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      nodes.setMatrixAt(n, dummy.matrix);
      const br = 0.18 + g! * 0.55;
      const rgb = isIgnite ? ([accentNow.x, accentNow.y, accentNow.z] as const) : baseRgb[n];
      tmpCol.setRGB(rgb![0] * br + accentNow.x * 0.28 * g! * g!, rgb![1] * br + accentNow.y * 0.28 * g! * g!, rgb![2] * br + accentNow.z * 0.28 * g! * g!);
      nodes.setColorAt(n, tmpCol);
    }
    nodes.instanceMatrix.needsUpdate = true;
    if (nodes.instanceColor) nodes.instanceColor.needsUpdate = true;

    renderer.render(scene, camera);
    frames++;
    if (frames % 20 === 0 || frames === 1) {
      window.__sceneStats = {
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        avgMs,
        dpr,
        degrade: state.degrade,
        frames,
      };
    }
  };

  const start = () => {
    if (running || disposed || !visible || !inView) return;
    running = true;
    last = performance.now();
    warm = Math.max(warm, 10);
    count = 0;
    sum = 0;
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  const onVis = () => {
    visible = document.visibilityState === "visible";
    visible ? start() : stop();
  };
  document.addEventListener("visibilitychange", onVis);
  const io = new IntersectionObserver(
    (entries) => {
      inView = entries.some((e) => e.isIntersecting);
      inView ? start() : stop();
    },
    { threshold: 0 }
  );
  io.observe(container);

  const onLost = (e: Event) => {
    e.preventDefault();
    stop();
    hooks.onCalm("error");
  };
  canvas.addEventListener("webglcontextlost", onLost);

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    stop();
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("deviceorientation", onTilt);
    canvas.removeEventListener("webglcontextlost", onLost);
    ro.disconnect();
    io.disconnect();
    nodes.dispose();
    scene.traverse((o) => {
      const m = (o as Mesh).material as Material | Material[] | undefined;
      if (Array.isArray(m)) m.forEach((x) => x.dispose());
      else m?.dispose();
    });
    owned.forEach((x) => x.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    delete window.__sceneStats;
  };

  hooks.onReady();
  start();
  return {
    dispose,
    setParticles(frac: number) {
      dustGeo.setDrawRange(0, Math.floor(PERF.dustCount * clamp(frac)));
    },
  };
}
