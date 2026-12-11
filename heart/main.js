/**
 * 粉色 3D 爱心主题 — 独立页面（与圣诞树主题分离）
 *
 * 本主题以 MIT 许可发布，见同目录 LICENSE。心形参数方程为公知数学公式。
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const TAU = Math.PI * 2;

/** 公知二维心形曲线（经典心形），作为正面轮廓 */
function heart2D(t) {
  const s = Math.sin(t);
  const c = Math.cos(t);
  // 经典：x=16sin^3(t), y=13cos(t)-5cos(2t)-2cos(3t)-cos(4t)
  const x = 16 * s * s * s;
  const y = 13 * c - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return [x, y];
}

// 轮廓多边形（已居中、按半宽归一化），以及按弧长均匀重采样的轮廓点
const HEART_POLY = (() => {
  const raw = [];
  for (let i = 0; i < 1440; i++) raw.push(heart2D((i / 1440) * TAU));
  let minY = Infinity, maxY = -Infinity, maxX = 0;
  for (const [x, y] of raw) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); maxX = Math.max(maxX, Math.abs(x)); }
  const cy = (minY + maxY) / 2;
  return raw.map(([x, y]) => [x / maxX, (y - cy) / maxX]);
})();

function distToOutline(px, py) {
  let best = Infinity;
  const P = HEART_POLY;
  for (let i = 0, n = P.length; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n];
    const vx = b[0] - a[0], vy = b[1] - a[1];
    const wx = px - a[0], wy = py - a[1];
    const L2 = vx * vx + vy * vy;
    let u = L2 > 0 ? (wx * vx + wy * vy) / L2 : 0;
    u = Math.max(0, Math.min(1, u));
    const dx = wx - u * vx, dy = wy - u * vy;
    const d = dx * dx + dy * dy;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}

function insideHeart(px, py) {
  let inside = false;
  const P = HEART_POLY;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

let HEART_MIN_Y = Infinity;
for (const [, yy] of HEART_POLY) HEART_MIN_Y = Math.min(HEART_MIN_Y, yy);
const HEART_SCALE = 2.25;
const HEART_HALF_DEPTH = 0.56; // 归一化单位下的最大半厚度（立体感，不影响正面投影）

/**
 * 生成立体爱心：
 * - 正面 (x, y) 在经典心形曲线内部均匀采样 + 一部分精确落在轮廓线上，
 *   因此正面投影严格是心形，没有内圈、没有第二轮廓。
 * - 厚度 z 由到轮廓的距离决定：中心最厚、边缘收薄到 0，形成饱满的 3D 体积。
 */
function buildHeartTargets(count, seed = 20261211) {
  let s = seed >>> 0;
  const rnd = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const targets = new Float32Array(count * 3);
  const randoms = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const depthN = new Float32Array(count); // 0 边缘 … 1 最深处，用于配色明暗
  const frontN = new Float32Array(count); // 该粒子 z 相对当地半厚度：-1 背面 … +1 正面

  let minY = Infinity, maxY = -Infinity;
  for (const [, y] of HEART_POLY) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  const dMax = distToOutline(0, -0.1);

  const outlineCount = Math.round(count * 0.16);
  for (let i = 0; i < count; i++) {
    let x, y, d;
    if (i < outlineCount) {
      // 轮廓粒子：精确落在心形曲线上，z≈0，勾出干净的心形边缘
      // 轮廓带：贴着心形曲线内侧一条窄带，而不是全部压在 z=0 的一条线上，
      // 否则斜看时这条线会在内部形成第二轮廓
      const k = Math.floor(rnd() * HEART_POLY.length);
      const a = HEART_POLY[k], b = HEART_POLY[(k + 1) % HEART_POLY.length];
      let tx = b[0] - a[0], ty = b[1] - a[1];
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl; ty /= tl;
      let nx = -ty, ny = tx;
      const px = a[0] + (b[0] - a[0]) * rnd(), py = a[1] + (b[1] - a[1]) * rnd();
      if (!insideHeart(px + nx * 0.01, py + ny * 0.01)) { nx = -nx; ny = -ny; }
      // 下尖附近不内缩，保持尖角清晰
      const tipness = Math.max(0, Math.min(1, 1 - (py - HEART_MIN_Y) / 0.5));
      const inset = rnd() * 0.035 * (1 - tipness);
      x = px + nx * inset;
      y = py + ny * inset;
      d = distToOutline(x, y);
    } else {
      do {
        x = rnd() * 2 - 1;
        y = minY + rnd() * (maxY - minY);
      } while (!insideHeart(x, y));
      d = distToOutline(x, y);
    }
    const dn = Math.min(1, d / dMax);
    const half = HEART_HALF_DEPTH * Math.pow(dn, 0.55);
    // 体积内均匀填充厚度（不是只放在前后表面）
    const z = (rnd() * 2 - 1) * half;

    const i3 = i * 3;
    targets[i3] = x * HEART_SCALE;
    targets[i3 + 1] = y * HEART_SCALE + 0.1;
    targets[i3 + 2] = z * HEART_SCALE;
    depthN[i] = dn;
    frontN[i] = half > 1e-4 ? z / half : 0;

    // 散开云
    const R = 4.2 + rnd() * 5.5;
    const a = rnd() * TAU;
    const b = (rnd() - 0.5) * Math.PI;
    randoms[i3] = Math.cos(a) * Math.cos(b) * R;
    randoms[i3 + 1] = Math.sin(b) * R * 0.75;
    randoms[i3 + 2] = Math.sin(a) * Math.cos(b) * R;

    seeds[i] = rnd() * TAU;
    colors[i3] = 1;
    colors[i3 + 1] = 0.45;
    colors[i3 + 2] = 0.72;
  }
  buildHeartTargets.lastDepth = depthN;
  buildHeartTargets.lastFront = frontN;
  buildHeartTargets.lastOutline = outlineCount;
  return { targets, randoms, colors, seeds };
}

const PALETTES = {
  sakura: [
    [1.00, 0.72, 0.86],
    [1.00, 0.45, 0.72],
    [1.00, 0.30, 0.58],
    [0.95, 0.55, 0.90],
  ],
  rose: [
    [1.00, 0.35, 0.45],
    [0.95, 0.20, 0.38],
    [1.00, 0.55, 0.62],
    [0.80, 0.12, 0.28],
  ],
  magenta: [
    [1.00, 0.20, 0.85],
    [0.85, 0.10, 1.00],
    [1.00, 0.45, 0.95],
    [0.70, 0.15, 0.90],
  ],
  pearl: [
    [1.00, 0.88, 0.94],
    [1.00, 0.70, 0.84],
    [0.95, 0.78, 0.90],
    [1.00, 0.60, 0.78],
  ],
};

let depthArr = null;
let frontArr = null;
let outlineN = 0;
function applyPalette(colors, seeds, name) {
  const pal = PALETTES[name] || PALETTES.sakura;
  for (let i = 0; i < seeds.length; i++) {
    // 轮廓粒子用最亮的色，内部按厚度明暗：边缘亮、中心略深，突出心形轮廓与体积
    const isEdge = i < outlineN;
    const c = isEdge ? pal[0] : pal[i % pal.length];
    const dn = depthArr ? depthArr[i] : 0;
    // 体积明暗：靠前的粒子亮、靠后的粒子暗，形成立体光影；边缘略亮勾勒轮廓
    const fn = frontArr ? frontArr[i] : 0;
    const shade = (0.52 + 0.44 * (fn * 0.5 + 0.5)) * (1.0 - 0.08 * dn) + 0.10 * (1 - dn) + (isEdge ? 0.06 : 0);
    // 正面鼓起处的柔和高光（左上 lobes），只落在靠前的粒子上，表现立体曲面
    let gloss = 0;
    if (!isEdge && fn > 0.25) {
      const gx = targets[i * 3] / HEART_SCALE, gy = (targets[i * 3 + 1] - 0.1) / HEART_SCALE;
      const g1 = Math.exp(-((gx + 0.45) ** 2 + (gy - 0.42) ** 2) / 0.06);
      const g2 = Math.exp(-((gx - 0.45) ** 2 + (gy - 0.45) ** 2) / 0.05) * 0.45;
      gloss = (g1 + g2) * Math.min(1, (fn - 0.25) / 0.5);
    }
    const wobble = shade * (0.94 + 0.06 * Math.sin(seeds[i] * 3.1));
    const i3 = i * 3;
    colors[i3] = Math.min(1, c[0] * wobble + gloss * 0.55);
    colors[i3 + 1] = Math.min(1, c[1] * wobble + gloss * 0.45);
    colors[i3 + 2] = Math.min(1, c[2] * wobble + gloss * 0.5);
  }
}

// ---- scene ----
const wrap = document.getElementById('canvas-wrap');
const statusEl = document.getElementById('status');
const gatherEl = document.getElementById('gather');
const densityEl = document.getElementById('density');

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 0);
wrap.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x1a0614, 0.045);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0.4, 7.2);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 3.2;
controls.maxDistance = 14;
controls.target.set(0, 0.2, 0);

// soft lights for romantic pink look
const amb = new THREE.AmbientLight(0xffb6d9, 0.55);
scene.add(amb);
const key = new THREE.PointLight(0xff66b3, 2.2, 40);
key.position.set(3, 4, 5);
scene.add(key);
const fill = new THREE.PointLight(0x9b5cff, 1.1, 40);
fill.position.set(-4, -1, 3);
scene.add(fill);
const rim = new THREE.PointLight(0xff9ad5, 1.4, 30);
rim.position.set(0, 2, -4);
scene.add(rim);

// background sparkles (not christmas trees / snow scenes)
function makeBokeh(n = 180) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const i3 = i * 3;
    pos[i3] = (Math.random() - 0.5) * 28;
    pos[i3 + 1] = (Math.random() - 0.5) * 18;
    pos[i3 + 2] = (Math.random() - 0.5) * 28 - 4;
    col[i3] = 1;
    col[i3 + 1] = 0.55 + Math.random() * 0.35;
    col[i3 + 2] = 0.75 + Math.random() * 0.2;
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.PointsMaterial({
    size: 0.06,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    sizeAttenuation: true,
  });
  return new THREE.Points(g, m);
}
const bokeh = makeBokeh();
scene.add(bokeh);

// soft ground glow disc
const glowGeo = new THREE.CircleGeometry(2.8, 64);
const glowMat = new THREE.MeshBasicMaterial({
  color: 0xff4fa3,
  transparent: true,
  opacity: 0.12,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const glow = new THREE.Mesh(glowGeo, glowMat);
glow.rotation.x = -Math.PI / 2;
glow.position.y = -2.15;
scene.add(glow);

let particleCount = Number(densityEl.value) || 7000;
let targets, randoms, colors, seeds;
let positions;
let geometry;
let points;
let gather = 1; // 1 = formed heart, 0 = scattered
let targetGather = 1;
let pulseOn = true;
let spinOn = false; // 默认正面朝向，不自转，保证正视是心形
let paletteName = 'sakura';

function rebuildParticles(count) {
  particleCount = count;
  ({ targets, randoms, colors, seeds } = buildHeartTargets(count));
  depthArr = buildHeartTargets.lastDepth;
  frontArr = buildHeartTargets.lastFront;
  outlineN = buildHeartTargets.lastOutline;
  applyPalette(colors, seeds, paletteName);
  positions = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i++) positions[i] = targets[i];

  if (points) {
    scene.remove(points);
    geometry.dispose();
    points.material.dispose();
  }
  geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.05,
    transparent: true,
    opacity: 0.95,
    depthWrite: true,
    blending: THREE.NormalBlending,
    vertexColors: true,
    sizeAttenuation: true,
  });
  points = new THREE.Points(geometry, material);
  scene.add(points);
}

rebuildParticles(particleCount);

const heartGroup = new THREE.Group();
// points added to scene directly; group used for optional future mesh
scene.add(heartGroup);

// UI
document.getElementById('btn-pulse').addEventListener('click', (e) => {
  pulseOn = !pulseOn;
  e.currentTarget.classList.toggle('active', pulseOn);
});
document.getElementById('btn-spin').addEventListener('click', (e) => {
  spinOn = !spinOn;
  e.currentTarget.classList.toggle('active', spinOn);
});
gatherEl.addEventListener('input', () => {
  targetGather = Number(gatherEl.value) / 100;
  if (!handActive) statusEl.textContent = `聚散 ${Math.round(targetGather * 100)}%`;
});
densityEl.addEventListener('change', () => {
  rebuildParticles(Number(densityEl.value));
  statusEl.textContent = `粒子数 ${particleCount}`;
});
document.querySelectorAll('[data-palette]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-palette]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    paletteName = btn.getAttribute('data-palette');
    applyPalette(colors, seeds, paletteName);
    geometry.attributes.color.needsUpdate = true;
    statusEl.textContent = `配色：${btn.textContent}`;
  });
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---- optional MediaPipe hand openness ----
let handActive = false;
let handLandmarker = null;
let camStream = null;
const video = document.getElementById('cam');

async function enableCamera() {
  statusEl.textContent = '正在加载手势模型…';
  // 使用仓库内本地 vendor（demo/vendor），不依赖 CDN
  const vision = await import('../demo/vendor/mediapipe/vision_bundle.mjs');
  const { FilesetResolver, HandLandmarker } = vision;
  const fileset = await FilesetResolver.forVisionTasks('../demo/vendor/mediapipe/wasm');
  const modelAssetPath = '../demo/vendor/models/hand_landmarker.task';
  const commonOpts = {
    runningMode: 'VIDEO',
    numHands: 1,
    minHandDetectionConfidence: 0.45,
    minHandPresenceConfidence: 0.45,
    minTrackingConfidence: 0.45,
  };
  try {
    handLandmarker = await HandLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath, delegate: 'GPU' },
      ...commonOpts,
    });
  } catch (gpuErr) {
    console.warn('MediaPipe GPU delegate failed, falling back to CPU:', gpuErr);
    handLandmarker = await HandLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath, delegate: 'CPU' },
      ...commonOpts,
    });
  }
  camStream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'user', width: 640, height: 480 },
    audio: false,
  });
  video.srcObject = camStream;
  video.style.display = 'block';
  await video.play();
  handActive = true;
  statusEl.textContent = '手势已开 · 握拳聚合，张开散开';
}

document.getElementById('btn-cam').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  if (handActive) {
    handActive = false;
    if (camStream) camStream.getTracks().forEach((t) => t.stop());
    video.style.display = 'none';
    btn.classList.remove('active');
    btn.textContent = '开启手势';
    statusEl.textContent = '已关闭手势 · 使用滑杆';
    return;
  }
  try {
    await enableCamera();
    btn.classList.add('active');
    btn.textContent = '关闭手势';
  } catch (err) {
    console.error(err);
    statusEl.textContent = '手势不可用：' + (err?.message || err) + ' · 请用滑杆';
  }
});

function opennessFromLandmarks(lm) {
  // wrist 0, tips 4/8/12/16/20 — 距离越大越张开
  const wrist = lm[0];
  const tips = [4, 8, 12, 16, 20];
  let sum = 0;
  for (const id of tips) {
    const p = lm[id];
    const dx = p.x - wrist.x;
    const dy = p.y - wrist.y;
    sum += Math.hypot(dx, dy);
  }
  const avg = sum / tips.length;
  // 经验映射：握拳 ~0.15–0.25，张开 ~0.45–0.65
  const closed = 0.22;
  const open = 0.50;
  let n = (avg - closed) / (open - closed);
  n = Math.min(1, Math.max(0, n));
  // 握拳 -> gather=1；张开 -> gather=0
  return 1 - n;
}

let lastVideoTime = -1;
function updateHand() {
  if (!handActive || !handLandmarker || video.readyState < 2) return;
  if (video.currentTime === lastVideoTime) return;
  lastVideoTime = video.currentTime;
  const res = handLandmarker.detectForVideo(video, performance.now());
  if (res.landmarks && res.landmarks[0]) {
    targetGather = opennessFromLandmarks(res.landmarks[0]);
    gatherEl.value = String(Math.round(targetGather * 100));
    statusEl.textContent = `手势聚散 ${Math.round(targetGather * 100)}%`;
  }
}

// ---- animate ----
const clock = new THREE.Clock();
function tick() {
  const t = clock.getElapsedTime();
  updateHand();

  gather += (targetGather - gather) * 0.08;

  const beat = pulseOn ? 1 + 0.055 * Math.sin(t * 5.2) + 0.025 * Math.sin(t * 10.4) : 1;
  // 自转开启时只做左右轻微摆动（±22°），正面心形始终可辨认，不会转到侧面变成椭圆
  const spin = spinOn ? 0.38 * Math.sin(t * 0.6) : 0;

  const posAttr = geometry.attributes.position;
  const arr = posAttr.array;
  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    const g = gather;
    // 插值目标心与散开云，再轻微噪声呼吸
    let x = targets[i3] * g + randoms[i3] * (1 - g);
    let y = targets[i3 + 1] * g + randoms[i3 + 1] * (1 - g);
    let z = targets[i3 + 2] * g + randoms[i3 + 2] * (1 - g);

    const wob = 0.018 * Math.sin(t * 2.1 + seeds[i]);
    x += wob;
    y += 0.018 * Math.cos(t * 1.7 + seeds[i] * 1.3);
    z += wob * 0.6;

    // heartbeat scale + slow spin around Y
    x *= beat;
    y *= beat;
    z *= beat;
    const cs = Math.cos(spin);
    const sn = Math.sin(spin);
    const rx = x * cs - z * sn;
    const rz = x * sn + z * cs;

    arr[i3] = rx;
    arr[i3 + 1] = y;
    arr[i3 + 2] = rz;
  }
  posAttr.needsUpdate = true;

  bokeh.rotation.y = t * 0.02;
  glow.material.opacity = 0.08 + 0.06 * (0.5 + 0.5 * Math.sin(t * 5.2)) * gather;

  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
tick();

// expose for verification / screenshots
window.__PINK_HEART__ = {
  setGather(v) { targetGather = Math.min(1, Math.max(0, v)); gatherEl.value = String(Math.round(targetGather * 100)); },
  setPalette(name) {
    if (!PALETTES[name]) return;
    paletteName = name;
    applyPalette(colors, seeds, paletteName);
    geometry.attributes.color.needsUpdate = true;
    document.querySelectorAll('[data-palette]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-palette') === name);
    });
  },
  setDensity(n) { densityEl.value = String(n); rebuildParticles(n); },
  setSpin(on) {
    spinOn = !!on;
    document.getElementById('btn-spin').classList.toggle('active', spinOn);
  },
  setPulse(on) {
    pulseOn = !!on;
    document.getElementById('btn-pulse').classList.toggle('active', pulseOn);
  },
  /** 相机绕目标点转到指定方位角/俯仰角（度），0/0 = 正视 */
  setView(yawDeg = 0, pitchDeg = 0, dist = 7.2) {
    const yaw = (yawDeg * Math.PI) / 180, pitch = (pitchDeg * Math.PI) / 180;
    const tg = controls.target;
    camera.position.set(
      tg.x + dist * Math.sin(yaw) * Math.cos(pitch),
      tg.y + dist * Math.sin(pitch),
      tg.z + dist * Math.cos(yaw) * Math.cos(pitch)
    );
    camera.lookAt(tg);
    controls.update();
  },
  getState() {
    return { gather, targetGather, particleCount, paletteName, pulseOn, spinOn, handActive };
  },
};
