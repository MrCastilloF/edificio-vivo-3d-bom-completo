/* ==========================================================================
   EDIFICIO VIVO · Visor Three.js de la maqueta arquitectónica
   Escena GLB elaborada en Blender · narrativa e iluminación en el navegador
   ========================================================================== */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BOM, TOTALES, SERVICIOS, PISOS, NOTAS } from './datos.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const W = 15.6, D = 9.6, FLOOR_H = 3.38, MAX_SPREAD = 1.10, FLOORS_N = 4;
const CLOUD_BASE = new THREE.Vector3(10.4, 19.4, -1.15);


const FLOORS = PISOS;

const STAGES = [
  { id: 'edificio', label: 'Edificio', step: 'El edificio completo', stepSub: 'Arquitectura en una sola mirada', tourSub: 'Visión de conjunto',
    tag: 'VISIÓN GENERAL', title: 'El edificio completo', tone: 'cyan',
    text: 'Cuatro niveles ilustrativos y una red entera por recorrer. Arquitectura, interiores y una capa de red viva: 17 equipos activos, 9 puntos de acceso y 12 meses de licenciamiento en un solo plano.',
    tags: ['4 niveles ilustrativos', '17 equipos activos', '9 AP Wi-Fi 7'], foot: 'Arrastra para orbitar · rueda para acercar',
    explode: .50, selected: null, camera: 'hero' },
  { id: 'capas', label: 'Niveles', step: 'Cuatro niveles', stepSub: 'Cada piso, una escena y un rol de red', tourSub: 'Lectura en capas',
    tag: 'ARQUITECTURA EN CAPAS', title: 'Cuatro niveles, una lectura en capas', tone: 'cyan',
    text: 'La separación vertical abre la torre en módulos: núcleo técnico en planta baja, administración en el piso 1, creación y auditorio en el 2 y dirección con terraza en el 3. Selecciona un nivel para aislarlo y ver su red.',
    tags: ['Núcleo técnico', '3 pisos de usuario', 'Selección por piso'], foot: 'Elige un nivel en la lista o directamente sobre la escena',
    explode: .94, selected: null, camera: 'layers' },
  { id: 'perimetro', label: 'Perímetro', step: 'El perímetro', stepSub: 'FortiGate-120G · pareja HA propuesta · UTP 12 meses', tourSub: 'El borde de la red',
    tag: 'CAPA FORTINET · PERÍMETRO', title: 'Dos FortiGate-120G en el borde', tone: 'coral',
    text: 'El perímetro se concentra en dos FortiGate-120G: firewall de nueva generación con inspección UTP, 18 puertos GE RJ45, 8 GE SFP y 4 puertos de 10GE SFP+. El bundle incluye FortiCare Premium y FortiGuard Unified Threat Protection por 12 meses. La pareja en alta disponibilidad es un supuesto de diseño.',
    tags: ['2× FG-120G', 'UTP + FortiCare 12 m', 'HA propuesto'], foot: 'Clic en el núcleo para volver · el flujo es ilustrativo',
    explode: .55, selected: 0, camera: 'perimeter' },
  { id: 'nucleo', label: 'Núcleo', step: 'El núcleo 10G', stepSub: 'Dos FortiSwitch-348G · agregación y FortiLink', tourSub: 'Agregación y FortiLink',
    tag: 'CAPA DE AGREGACIÓN', title: 'Dos 348G para ordenar todo el tráfico', tone: 'amber',
    text: 'El núcleo son dos FortiSwitch-348G: cada uno suma 24 puertos 1GE + 24 de 2.5GE, 4 uplinks de 10GE y MACsec. Entre ellos se propone un LAG de 2 DAC y desde aquí bajan los enlaces de fibra OM4 a cada piso. El FortiLink los administra desde el perímetro.',
    tags: ['2× FS-348G', '4× 10GE SFP+', 'OM4 · 10G por piso'], foot: 'Los DAC y transceptores no están en el BOM: ver supuestos',
    explode: .62, selected: 0, camera: 'core' },
  { id: 'borde', label: 'Borde', step: 'Del IDF al aire', stepSub: '3× FS-148F · 1× FS-124G-FPOE · 9× FortiAP-241K', tourSub: 'Acceso, PoE y Wi-Fi 7',
    tag: 'CAPA DE ACCESO', title: 'Nueve APs, tres pisos, un solo PoE', tone: 'cyan',
    text: 'Cada piso tiene un FortiSwitch-148F de 48 puertos 1G y tres FortiAP-241K. En el piso 2, el FS-124G-FPOE suma PoE 802.3at hasta 780 W y alimenta sus tres AP directamente. En los pisos 1 y 3 los AP necesitan inyector GPI-145 o un switch PoE adicional: decisión de diseño pendiente.',
    tags: ['3× FS-148F', 'FS-124G-FPOE · 780 W', '9× FortiAP-241K'], foot: 'Cada punto de acceso enciende su cable · el flujo es ilustrativo',
    explode: .78, selected: null, camera: 'edge' },
  { id: 'bom', label: 'BOM', step: 'Todo el BOM', stepSub: '9 líneas · 32 unidades · sin precios', tourSub: 'BOM completo',
    tag: 'CAPA TÉCNICA COMPLETA', title: 'El BOM completo, sin cabos sueltos', tone: 'amber',
    text: 'Dos FortiGate-120G, dos FS-348G, tres FS-148F, un FS-124G-FPOE y nueve FortiAP-241K. A eso se suman los licenciamientos FortiCare Premium a 12 meses y los bundles FortiGuard UTP. Los 40 h de configuración, aprovisionamiento y activación completan la historia. Abre la tabla para revisar cada SKU.',
    tags: ['9 líneas de BOM', '17 equipos activos', '40 h de servicios'], foot: 'Abre «Ver las 9 líneas del BOM» para el detalle completo',
    explode: .48, selected: null, camera: 'bom' }
];
const DURATIONS = [6500, 7500, 8000, 8500, 8500, 9000];

const state = {
  stage: 0, selectedFloor: null, hoveredFloor: null,
  targetExplode: STAGES[0].explode, explode: STAGES[0].explode,
  flowsWanted: true, glassWanted: false, networkWanted: true,
  labelsVisible: true, playing: false, ready: false
};
let renderer, scene, camera, controls, composer, bloom;
let model, floorRoots = [], floorMaterials = [], fgtAnchor, fgtMesh;
let cloudGroup, glassShell, glassEdges, glassMat, glassLineMat;
let feederLines = [], feederCurves = [], feederPoints = null, feederPositions = null, logCurve, logLine, logBeam, logPoints = null, logPositions = null;
let groundRings = [], motes = null;
let cameraTween = null, tourStart = 0, lastFrame = performance.now(), frameCounter = 30, lastFpsTime = performance.now(), fps = 60;
let ripples = [];

const gl = { feederCount: 15, logCount: 26 };
const labelsLayer = $('#labels');
const floorListEl = $('#floorList');
const timelineEl = $('#timeline');
const floorButtons = [];
const floorPins = [];
const labelAnchors = [];
let cloudLabelEl, hotspotLabelEl;

// ---------------------------------------------------------------------------
// Texturas procedurales (sin peticiones externas)
// ---------------------------------------------------------------------------
function makeGlowTexture(size = 128) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(.16, 'rgba(255,255,255,.95)');
  g.addColorStop(.38, 'rgba(255,255,255,.42)');
  g.addColorStop(.72, 'rgba(255,255,255,.08)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
const glowTexture = makeGlowTexture();

function makeGlowSprite(color, size, opacity = .55) {
  const mat = new THREE.SpriteMaterial({ map: glowTexture, color, transparent: true, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true });
  const sp = new THREE.Sprite(mat); sp.scale.setScalar(size); sp.renderOrder = 2; return sp;
}

// ---------------------------------------------------------------------------
// DOM: pisos y recorrido
// ---------------------------------------------------------------------------
FLOORS.forEach((f, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'floor-btn'; b.dataset.floor = i; b.dataset.tone = f.tone;
  b.setAttribute('aria-pressed', 'false');
  b.innerHTML = `<span class="num">${String(i + 1).padStart(2, '0')}</span>
    <span class="name"><strong>${f.nombre}</strong><small>${f.meta}</small></span><span class="dot"></span>`;
  b.addEventListener('click', () => { stopPlayback(); selectFloor(i); });
  floorListEl.appendChild(b); floorButtons.push(b);
});
STAGES.forEach((s, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'timeline-item'; b.dataset.stage = i;
  b.setAttribute('aria-label', `Etapa ${i + 1}: ${s.label}`);
  b.innerHTML = `<span class="t-num">${String(i + 1).padStart(2, '0')}</span>
    <span class="t-copy"><strong>${s.label}</strong><small>${s.tourSub}</small></span>`;
  b.addEventListener('click', () => { stopPlayback(); goToStage(i); });
  timelineEl.appendChild(b);
});

// ---------------------------------------------------------------------------
// Escena Three.js
// ---------------------------------------------------------------------------
function initThree() {
  const viewport = $('#viewport');
  const canvas = $('#scene');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false, stencil: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.35 : 1.8));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  // Las sombras dinámicas se omiten a propósito: el look se resuelve con luz
  // ambiental, material emisivo y bloom, y se gana fluidez en gráficos integrados.
  renderer.shadowMap.enabled = false;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x050c14, 1);
  renderer.info.autoReset = false;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050c14);
  scene.fog = new THREE.FogExp2(0x06111a, 0.0052);

  camera = new THREE.PerspectiveCamera(35, 1, .1, 240);
  camera.position.set(26, 20, 36);

  controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = .07;
  controls.enablePan = false; controls.rotateSpeed = .58; controls.zoomSpeed = .72;
  controls.minDistance = 7; controls.maxDistance = 94;
  controls.minPolarAngle = .18; controls.maxPolarAngle = 1.49;
  controls.target.set(1.8, 6.5, 0);
  controls.addEventListener('start', () => { cameraTween = null; if (state.playing) stopPlayback(); });

  // Iluminación de estudio: clave fría, relleno coral y contra luz turquesa.
  scene.add(new THREE.HemisphereLight(0xa9dcff, 0x0a1820, .95));
  scene.add(new THREE.AmbientLight(0x6da8bc, .27));
  const key = new THREE.DirectionalLight(0xe9f4ff, 1.72);
  key.position.set(16, 27, 20); key.castShadow = false;
  key.shadow.mapSize.set(2048, 2048); key.shadow.camera.left = -22; key.shadow.camera.right = 22;
  key.shadow.camera.top = 28; key.shadow.camera.bottom = -10; key.shadow.camera.near = 1; key.shadow.camera.far = 80;
  key.shadow.bias = -.0005; key.shadow.normalBias = .035;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x4cdcff, .58); fill.position.set(22, 10, 18); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xa982ff, .30); rim.position.set(-18, 19, -20); scene.add(rim);
  const top = new THREE.DirectionalLight(0xffd7a2, .27); top.position.set(-5, 28, -8); scene.add(top);

  // Base y halo atmosférico.
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(62, 96),
    new THREE.MeshStandardMaterial({ color: 0x06101a, roughness: .36, metalness: .52 })
  );
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.392; ground.receiveShadow = true; scene.add(ground);
  const grid = new THREE.GridHelper(112, 70, 0x36b5d0, 0x15516a);
  grid.position.y = -.386; grid.material.transparent = true; grid.material.opacity = .16; grid.material.depthWrite = false; scene.add(grid);

  [13.8, 16.4, 19.4].forEach((r, i) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(r - .035, r + .035, 160),
      new THREE.MeshBasicMaterial({ color: i === 1 ? 0xff5d70 : 0x37d8f7, transparent: true, opacity: i === 1 ? .20 : .25,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.position.y = -.375; m.userData.r = r; m.userData.base = m.material.opacity; scene.add(m); groundRings.push(m);
  });

  // Postproceso: bloom contenido sobre luz emisiva, sin lavar la arquitectura.
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .24, .46, .84);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  resize();
  new ResizeObserver(resize).observe(viewport);
  window.addEventListener('resize', resize);
}

function resize() {
  if (!renderer) return;
  const el = $('#viewport'); const w = Math.max(1, el.clientWidth), h = Math.max(1, el.clientHeight);
  renderer.setSize(w, h, false); composer.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (bloom) bloom.resolution.set(w, h);
}

// ---------------------------------------------------------------------------
// Carga del GLB y construcción de capas web
// ---------------------------------------------------------------------------
function loadBuilding() {
  const loader = new GLTFLoader();
  loader.load('./assets/modelo/edificio.glb', gltf => {
    model = gltf.scene; scene.add(model); model.updateMatrixWorld(true);
    model.traverse(o => {
      if (!o.isMesh) return;
      if (Array.isArray(o.material)) o.material = o.material[0];
      o.material = o.material.clone();
      o.castShadow = !o.material.transparent; o.receiveShadow = true;
      const m = o.material;
      if (m.name === 'MAT_Vidrio_Aqua' || m.name === 'MAT_Pantalla' || m.name === 'MAT_Glow_Cian') {
        o.castShadow = false;
      }
      o.userData.baseColor = m.color ? m.color.clone() : null;
      o.userData.baseEmissive = m.emissive ? m.emissive.clone() : null;
      if (m.emissiveIntensity) m.emissiveIntensity *= .56;
      o.userData.baseEmissiveIntensity = m.emissiveIntensity || 0;
      o.userData.baseOpacity = m.opacity;
      o.userData.dim = 1; o.userData.dimTarget = 1;
      if (m.transparent) { m.depthWrite = false; m.side = THREE.DoubleSide; }
    });

    // Nueva torre conceptual de 4 niveles: del GLB fuente de 6 plantas usamos
    // Acceso (01), Administración (02), Auditorio (05) y Terraza (06).
    // El nivel 01 pasa a ser MDF / planta baja y los tres siguientes, los IDF.
    const origen = [1, 2, 5, 6];
    origen.forEach((num, i) => {
      const r = model.getObjectByName(`NIVEL_0${num}`);
      if (!r) throw new Error(`No se encontró NIVEL_0${num} en el GLB`);
      r.position.y = 0.18 + i * FLOOR_H;
      r.userData.baseY = r.position.y; r.userData.index = i; r.userData.nombre = FLOORS[i].nombre;
      floorRoots.push(r);
    });
    [3, 4].forEach(num => {
      const r = model.getObjectByName(`NIVEL_0${num}`);
      if (r && r.parent) r.parent.remove(r);
    });
    // Quitar el FortiGate-100F heredado del modelo fuente: el BOM habla de FortiGate-120G.
    ['N1_FORTIGATE_100F', 'N1_ANCLA_FORTIGATE'].forEach(name => {
      const o = model.getObjectByName(name); if (o && o.parent) o.parent.remove(o);
    });
    model.updateMatrixWorld(true);

    // Materiales clonados por malla para atenuar pisos de forma independiente.
    floorRoots.forEach((root, i) => {
      const mats = [];
      root.traverse(o => { if (o.isMesh) mats.push({ mesh: o, mat: o.material, baseColor: o.userData.baseColor, baseEI: o.userData.baseEmissiveIntensity, baseOpacity: o.userData.baseOpacity }); });
      floorMaterials.push(mats);
    });

    createGlassShell();
    createCloud();
    createNetworkLayer();
    createFlowSystem();
    createAtmosphere();
    createLabels();
    initBomModal();

    state.ready = true;
    applyExplodeInstant(state.targetExplode, false);
    applyStage(0, { instant: true, keepPlayback: true });
    glideCloud(true);
    $('#floorCount').textContent = String(FLOORS.length).padStart(2, '0');
    $('#loaderBar').style.width = '100 %'; $('#loaderPct').textContent = '100 %';
    setTimeout(() => { const loader = $('#loader'); loader.classList.add('is-done'); loader.style.display = 'none'; }, 420);
    window.__DEMO__.ready = true;
  }, ev => {
    if (ev && ev.total) {
      const p = Math.min(90, Math.round(ev.loaded / ev.total * 90));
      $('#loaderBar').style.width = p + '%'; $('#loaderPct').textContent = p + ' %';
    }
  }, err => {
    console.error(err); $('#loader').classList.add('is-done'); $('#loader').style.display = 'none'; $('#errorBox').hidden = false;
  });
}

function createGlassShell() {
  const b = new THREE.Box3();
  for (const r of floorRoots) b.expandByObject(r);
  const c = b.getCenter(new THREE.Vector3()); const s = b.getSize(new THREE.Vector3());
  const geo = new THREE.BoxGeometry(s.x + .42, s.y - .18, s.z + .42);
  glassMat = new THREE.MeshPhysicalMaterial({ color: 0x66d8f6, emissive: 0x1e9fc5, emissiveIntensity: .26,
    roughness: .12, metalness: .16, clearcoat: 1, clearcoatRoughness: .08, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  glassShell = new THREE.Mesh(geo, glassMat); glassShell.position.set(c.x, c.y + .02, c.z); glassShell.renderOrder = 1; scene.add(glassShell);
  const eg = new THREE.EdgesGeometry(geo, 15);
  glassLineMat = new THREE.LineBasicMaterial({ color: 0x84edff, transparent: true, opacity: 0, depthWrite: false });
  glassEdges = new THREE.LineSegments(eg, glassLineMat); glassEdges.position.copy(glassShell.position); scene.add(glassEdges);
  glassShell.visible = glassEdges.visible = false;
}

function createCloud() {
  cloudGroup = new THREE.Group(); cloudGroup.position.copy(CLOUD_BASE); scene.add(cloudGroup);
  const halo = makeGlowSprite(0x39d8ff, 8.8, .13); halo.position.set(0, 0.2, 0); cloudGroup.add(halo);
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xb4e9ff, emissive: 0x209fc9, emissiveIntensity: .30, roughness: .26, metalness: .34,
    clearcoat: .65, clearcoatRoughness: .18, transparent: true, opacity: .96 });
  const lobes = [
    [-1.72, -.12, .05, 1.12], [1.66, -.1, .12, 1.18], [-.83, .46, -.12, 1.22],
    [.58, .54, .05, 1.36], [1.1, .02, .42, 1.0], [-.1, -.18, .45, 1.38], [-1.25, -.34, .35, 1.0]
  ];
  const geo = new THREE.SphereGeometry(1, 28, 18);
  for (const [x, y, z, r] of lobes) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(r * 1.08, r * .83, r); m.castShadow = false; cloudGroup.add(m);
  }
  // Aro orbital y nodos: lectura de servicio en la nube, no de hardware.
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x48ddff, transparent: true, opacity: .58, blending: THREE.AdditiveBlending, depthWrite: false });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(3.95, .028, 8, 128), ringMat); ring1.rotation.set(Math.PI / 2.25, 0, .12); cloudGroup.add(ring1);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(4.65, .018, 8, 128), ringMat.clone()); ring2.material.opacity = .28; ring2.material.color.set(0xff6a80); ring2.rotation.set(Math.PI / 1.9, .28, -.25); cloudGroup.add(ring2);
  cloudGroup.userData.ring1 = ring1; cloudGroup.userData.ring2 = ring2;
  const orbitMat = new THREE.PointsMaterial({ color: 0xbef6ff, size: .22, map: glowTexture, transparent: true, opacity: .95, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const positions = new Float32Array(26 * 3);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.399963, rr = 3.3 + (i % 4) * .44;
    positions[i * 3] = Math.cos(a) * rr; positions[i * 3 + 1] = ((i % 5) - 2) * .25; positions[i * 3 + 2] = Math.sin(a) * rr * .62;
  }
  const og = new THREE.BufferGeometry(); og.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const orbitals = new THREE.Points(og, orbitMat); cloudGroup.add(orbitals); cloudGroup.userData.orbitals = orbitals;
  const light = new THREE.PointLight(0x38d9ff, 9, 22, 2); light.position.set(0, 1.0, 2); cloudGroup.add(light);
}

// ---------------------------------------------------------------------------
// Capa de red: dispositivos procedurales con datos reales del BOM
// ---------------------------------------------------------------------------
const netNodes = {};
const netRoots = [];
const netLabels = [];
const accessFlows = [];
const backboneLinks = [];
const backboneLines = [];
let backboneCurves = [];
let backboneParticles = null, backbonePositions = null;
let cloudLine = null, cloudTravellers = null, cloudPositions = null, cloudCurve = null;
let mdfHalo = null;
const cloudTripCount = 26;
const apHaloRings = [];
const _tmpA = new THREE.Vector3(), _tmpB = new THREE.Vector3(), _tmpC = new THREE.Vector3();

function canvasLabel(text, accent = '#55e4ff', size = 512) {
  const cv = document.createElement('canvas'); cv.width = size; cv.height = 112;
  const g = cv.getContext('2d');
  g.clearRect(0, 0, size, 112);
  g.fillStyle = 'rgba(3,12,20,.82)';
  const r = 18, w = size - 8, h = 94, x = 4, y = 9;
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill();
  g.lineWidth = 2.5; g.strokeStyle = accent; g.stroke();
  g.font = '600 38px "Cascadia Mono", Consolas, monospace';
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e0fbff';
  g.fillText(text, size / 2, 57, size - 30);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false });
  mat.userData.isBadge = true;
  const sp = new THREE.Sprite(mat);
  const sw = Math.min(3.9, Math.max(1.45, .34 + text.length * .155));
  sp.scale.set(sw, sw * 112 / 512, 1); sp.renderOrder = 20;
  return sp;
}

function addNetLabel(group, text, floor, kind, accent, yOffset = .48) {
  const sp = canvasLabel(text, '#' + new THREE.Color(accent).getHexString());
  if (kind === 'ap') sp.scale.multiplyScalar(1.35);
  sp.position.set(0, yOffset, 0); sp.visible = false; group.add(sp);
  netLabels.push({ sprite: sp, floor, kind, text });
  group.userData.labelSprite = sp;
  return sp;
}

function rr(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

function faceTexture(kind) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
  const g = cv.getContext('2d');
  const conf = {
    fg:   { title: 'FortiGate 120G', sub: 'NGFW · UTP · HA', bg: '#280d13', panel: '#3a1118', accent: '#ff6b7c', ink: '#ffd9de', cols: 12, rows: 2, pw: 19, ph: 13, gap: 4, sfp: 4 },
    sw348:{ title: 'FortiSwitch 348G', sub: 'AGREGACIÓN · 24×1G + 24×2.5G', bg: '#22190d', panel: '#3a2a13', accent: '#ffca7a', ink: '#ffe8c2', cols: 16, rows: 2, pw: 14, ph: 12, gap: 4, sfp: 4 },
    sw148:{ title: 'FortiSwitch 148F', sub: 'ACCESO · 48×1G · FORTILINK', bg: '#081d29', panel: '#0d2b3a', accent: '#55e4ff', ink: '#c9f8ff', cols: 24, rows: 2, pw: 8.5, ph: 11, gap: 3, sfp: 4 },
    sw124:{ title: 'FortiSwitch 124G-FPOE', sub: 'ACCESO PoE · 24×2.5G · 10G UPLINK', bg: '#211a0b', panel: '#3a2c12', accent: '#ffc474', ink: '#ffe6bb', cols: 12, rows: 2, pw: 19, ph: 13, gap: 4, sfp: 6 }
  }[kind];
  g.fillStyle = conf.bg; g.fillRect(0, 0, 512, 128);
  const grd = g.createLinearGradient(0, 0, 512, 128); grd.addColorStop(0, conf.panel); grd.addColorStop(1, conf.bg);
  g.fillStyle = grd; g.fillRect(0, 0, 512, 128);
  g.fillStyle = conf.accent; g.fillRect(0, 0, 512, 6);
  g.font = '700 30px "Bahnschrift", "Segoe UI", sans-serif'; g.fillStyle = '#f2fbff'; g.fillText(conf.title, 18, 39);
  g.font = '600 12px "Cascadia Mono", Consolas, monospace'; g.fillStyle = conf.accent; g.fillText(conf.sub, 19, 58);
  // puertos: dos filas de conectores; el patrón evoca el frontal real.
  const total = conf.cols * (conf.pw + conf.gap) - conf.gap;
  for (let r = 0; r < conf.rows; r++) {
    for (let i = 0; i < conf.cols; i++) {
      const x = 18 + i * (conf.pw + conf.gap), y = 70 + r * 23;
      g.fillStyle = '#07111a'; rr(g, x, y, conf.pw, conf.ph, 2); g.fill();
      g.strokeStyle = kind === 'sw124' ? 'rgba(255,196,116,.55)' : 'rgba(85,228,255,.38)'; g.lineWidth = 1;
      rr(g, x, y, conf.pw, conf.ph, 2); g.stroke();
      if (kind === 'sw124') { g.fillStyle = 'rgba(255,196,116,.55)'; g.fillRect(x + conf.pw - 3, y + 3, 2, 2); }
      else if (i % 4 === 0) { g.fillStyle = conf.accent; g.globalAlpha = .8; g.fillRect(x + 2, y + 2, 2, 2); g.globalAlpha = 1; }
    }
  }
  const sfx = 18 + total + 15;
  for (let i = 0; i < conf.sfp; i++) {
    const x = sfx + i * 21;
    g.fillStyle = '#050c12'; rr(g, x, 74, 15, 27, 2); g.fill();
    g.strokeStyle = conf.accent; g.lineWidth = 1.2; rr(g, x, 74, 15, 27, 2); g.stroke();
  }
  g.font = '700 14px "Cascadia Mono", Consolas, monospace'; g.fillStyle = conf.ink; g.textAlign = 'right';
  g.fillText(kind === 'sw148' ? '48×1G' : kind === 'sw124' ? 'POE' : kind === 'sw348' ? '10GE' : 'UTP', 500, 120);
  g.textAlign = 'left';
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

const faceCache = {};
const rackKind = {
  fg:    { w: 1.62, h: .34, d: .72, body: 0x241017, accent: 0xff5d70, glow: 2.5 },
  sw348: { w: 1.56, h: .24, d: .66, body: 0x1e1b11, accent: 0xffc474, glow: 2.3 },
  sw148: { w: 1.48, h: .22, d: .62, body: 0x0d202a, accent: 0x55e4ff, glow: 2.2 },
  sw124: { w: 1.58, h: .26, d: .66, body: 0x251d0d, accent: 0xffc474, glow: 2.4 }
};

function makeRackDevice(id, kind, label, floor, x, y, z, labelY = .5) {
  const c = rackKind[kind];
  const g = new THREE.Group(); g.position.set(x, y, z); g.userData.id = id;
  const body = new THREE.Mesh(new THREE.BoxGeometry(c.w, c.h, c.d),
    new THREE.MeshStandardMaterial({ color: c.body, metalness: .66, roughness: .38, emissive: c.accent, emissiveIntensity: .045 }));
  g.add(body);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry),
    new THREE.LineBasicMaterial({ color: c.accent, transparent: true, opacity: .40 }));
  g.add(edge);
  if (!faceCache[kind]) faceCache[kind] = faceTexture(kind);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(c.w * .93, c.h * .77),
    new THREE.MeshBasicMaterial({ map: faceCache[kind], transparent: true, toneMapped: false }));
  face.position.set(0, 0, c.d / 2 + .012); g.add(face);
  const halo = makeGlowSprite(c.accent, c.glow, .14); halo.position.set(0, 0, .1); g.add(halo);
  netRoots[floor].add(g);
  netNodes[id] = { id, kind, label, floor, group: g, w: c.w, h: c.h, d: c.d };
  addNetLabel(g, label, floor, kind, c.accent, labelY);
  return g;
}

function makeAP(id, floor, x, y, z, poe, num, switchId) {
  const accent = poe ? 0x55e4ff : 0xffb55f;
  const g = new THREE.Group(); g.position.set(x, y, z); g.userData.id = id;
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(.30, .34, .10, 32),
    new THREE.MeshStandardMaterial({ color: 0xcde9f0, metalness: .25, roughness: .32, emissive: 0x1b5665, emissiveIntensity: .55 }));
  g.add(shell);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(.13, .18, .028, 24),
    new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 2.4, roughness: .25, metalness: .2 }));
  crown.position.y = .066; g.add(crown);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.47, .012, 8, 64),
    new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false }));
  ring.rotation.x = Math.PI / 2; g.add(ring); ring.userData.kind = 'ap-ring';
  const wave = new THREE.Mesh(new THREE.TorusGeometry(.66, .007, 8, 64),
    new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false }));
  wave.rotation.x = Math.PI / 2; g.add(wave);
  const halo = makeGlowSprite(accent, 1.8, .36); halo.position.y = .05; g.add(halo);
  netRoots[floor].add(g);
  const text = `AP-${String(num).padStart(2, '0')} · ${poe ? 'PoE' : 'GPI'}`;
  netNodes[id] = { id, kind: 'ap', floor, group: g, poe, num, switchId,
    label: text, w: .66, h: .25, d: .66 };
  netNodes[id].labelSprite = addNetLabel(g, text, floor, 'ap', accent, -.49);
  apHaloRings.push({ ring, wave, floor, poe });
  return g;
}

function createNetworkLayer() {
  for (let i = 0; i < FLOORS_N; i++) {
    const root = new THREE.Group(); root.name = `CAPA_RED_${i}`; floorRoots[i].add(root); netRoots.push(root);
  }
  // El GLB original incluye un ancla técnica en N1: la reutilizamos como centro del MDF.
  // x/y/z son coordenadas locales del nivel de planta baja.
  makeRackDevice('gateA', 'fg', 'FG-120G A', 0, 4.03, 1.88, -1.45, .53);
  makeRackDevice('gateB', 'fg', 'FG-120G B', 0, 5.77, 1.88, -1.45, .53);
  makeRackDevice('coreA', 'sw348', 'FS-348G A', 0, 4.03, 1.26, -1.45, -.42);
  makeRackDevice('coreB', 'sw348', 'FS-348G B', 0, 5.77, 1.26, -1.45, -.42);
  makeRackDevice('fs148_1', 'sw148', 'FS-148F A', 1, 4.42, 1.30, -1.42, .42);
  makeRackDevice('fs148_2', 'sw148', 'FS-148F B', 2, 3.68, 1.31, -1.42, .42);
  makeRackDevice('fs124_2', 'sw124', 'FS-124G-FPOE', 2, 5.58, 1.31, -1.42, -.46);
  makeRackDevice('fs148_3', 'sw148', 'FS-148F C', 3, 4.42, 1.30, -1.42, .42);

  // Anillo lumínico del MDF: señala el corazón técnico de la maqueta.
  mdfHalo = new THREE.Mesh(new THREE.TorusGeometry(2.2, .022, 8, 110),
    new THREE.MeshBasicMaterial({ color: 0x50dfff, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }));
  mdfHalo.rotation.x = Math.PI / 2; mdfHalo.position.set(4.9, .95, -1.45); netRoots[0].add(mdfHalo);

  const apXY = [
    [-4.6, 2.56, 1.15], [-.1, 2.56, -.75], [4.65, 2.56, 1.0],
    [-4.75, 2.56, -.8], [-.1, 2.56, 1.35], [4.72, 2.56, -.9],
    [-4.55, 2.56, 1.2], [.05, 2.56, -.95], [4.62, 2.56, 1.15]
  ];
  const apSwitch = ['fs148_1', 'fs148_1', 'fs148_1', 'fs124_2', 'fs124_2', 'fs124_2', 'fs148_3', 'fs148_3', 'fs148_3'];
  const apFloor = [1, 1, 1, 2, 2, 2, 3, 3, 3];
  for (let i = 0; i < 9; i++) {
    const num = i + 1, id = `ap${String(num).padStart(2, '0')}`;
    const g = makeAP(id, apFloor[i], apXY[i][0], apXY[i][1], apXY[i][2], apFloor[i] === 2, num, apSwitch[i]);
    g.userData.phase = i * .8;
  }
  // Datos de la capa para el inspector/diagnóstico.
  netNodes.apList = Array.from({ length: 9 }, (_, i) => `ap${String(i + 1).padStart(2, '0')}`);
}

function createFlowSystem() {
  // 1) Flujos locales AP → switch del piso (cobre Cat6A; cian si es PoE directo, ámbar si pasa por GPI-145).
  for (let i = 1; i <= 9; i++) {
    const id = `ap${String(i).padStart(2, '0')}`, ap = netNodes[id], sw = netNodes[ap.switchId];
    const a = ap.group.position.clone(), b = sw.group.position.clone();
    const mid = a.clone().lerp(b, .48); mid.y = Math.max(a.y, b.y) + .62;
    const curve = new THREE.QuadraticBezierCurve3(a.clone().add(new THREE.Vector3(0, -.04, 0)), mid, b.clone().add(new THREE.Vector3(0, .06, 0)));
    const col = ap.poe ? 0x5be4ff : 0xffb35f;
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(30)),
      new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: ap.poe ? .34 : .24, blending: THREE.AdditiveBlending, depthWrite: false }));
    line.frustumCulled = false; netRoots[ap.floor].add(line);
    const count = 5, positions = new Float32Array(count * 3);
    const pts = makePoints(positions, col, .145); netRoots[ap.floor].add(pts);
    accessFlows.push({ curve, line, pts, positions, count, floor: ap.floor, color: col, id });
  }

  // 2) Backbone: cuatro uplinks OM4 desde los IDF hacia los 348G. Se recalculan si cambia la explosión.
  const specs = [
    { from: 'fs148_1', to: 'coreA', floor: 1 },
    { from: 'fs148_2', to: 'coreA', floor: 2 },
    { from: 'fs124_2', to: 'coreB', floor: 2 },
    { from: 'fs148_3', to: 'coreB', floor: 3 }
  ];
  specs.forEach((sp, i) => {
    const line = new THREE.Line(new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ color: 0x7beaff, transparent: true, opacity: .32, blending: THREE.AdditiveBlending, depthWrite: false }));
    line.frustumCulled = false; scene.add(line); backboneLines.push(line);
    backboneLinks.push({ ...sp, line });
  });
  backbonePositions = new Float32Array(specs.length * 7 * 3);
  backboneParticles = makePoints(backbonePositions, 0x9bf1ff, .185); scene.add(backboneParticles);

  // 3) Nube: el perímetro dialoga con Internet y la suscripción FortiGuard/FortiCare.
  const fgWorld = netNodes.gateA.group.getWorldPosition(new THREE.Vector3());
  const target = cloudGroup.position.clone().add(new THREE.Vector3(-1.65, -1.7, .1));
  cloudCurve = new THREE.CubicBezierCurve3(fgWorld.clone().add(new THREE.Vector3(.07, .1, 0)),
    fgWorld.clone().add(new THREE.Vector3(3.2, 4.5, 1.0)), target.clone().add(new THREE.Vector3(-3.4, -2.3, 1.1)), target);
  cloudLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(cloudCurve.getPoints(72)),
    new THREE.LineBasicMaterial({ color: 0xff8d8d, transparent: true, opacity: .46, blending: THREE.AdditiveBlending, depthWrite: false }));
  cloudLine.frustumCulled = false; scene.add(cloudLine);
  cloudPositions = new Float32Array(cloudTripCount * 3);
  cloudTravellers = makePoints(cloudPositions, 0xffb1a1, .23); scene.add(cloudTravellers);
  rebuildFeederCurves();
}

function makePoints(positions, color, size) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const m = new THREE.PointsMaterial({ color, size, map: glowTexture, transparent: true, opacity: .96, alphaTest: .02, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const p = new THREE.Points(g, m); p.frustumCulled = false; return p;
}

function rebuildFeederCurves() {
  if (!backboneLinks.length || !netNodes.gateA) return;
  backboneCurves = [];
  backboneLinks.forEach((l, i) => {
    const a = netNodes[l.from].group.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, .08, .12));
    const b = netNodes[l.to].group.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, .04, .05));
    const mid = a.clone().lerp(b, .48);
    mid.x += 1.50 + (i % 2) * .28; mid.z += 1.05;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    backboneCurves.push(curve);
    l.line.geometry.setFromPoints(curve.getPoints(44));
    l.line.geometry.attributes.position.needsUpdate = true;
  });
}

function createAtmosphere() {
  // Polvo luminoso muy leve: da profundidad sin competir con el edificio.
  const N = 110, pos = new Float32Array(N * 3);
  let seed = 7319; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < N; i++) { pos[i * 3] = (rnd() - .5) * 58; pos[i * 3 + 1] = rnd() * 36 + 1; pos[i * 3 + 2] = (rnd() - .5) * 48; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  motes = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x74dff7, size: .095, map: glowTexture, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(motes);
}

// ---------------------------------------------------------------------------
// Etiquetas proyectadas
// ---------------------------------------------------------------------------
function createLabels() {
  FLOORS.forEach((f, i) => {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'world-label floor-pin'; el.dataset.floor = i;
    el.innerHTML = `<span class="pin-num">${String(i + 1).padStart(2, '0')}</span><span class="pin-name">${f.corto}</span>`;
    el.addEventListener('click', e => { e.stopPropagation(); stopPlayback(); selectFloor(i); });
    labelsLayer.appendChild(el);
    const holder = document.createElement('div'); holder.className = 'world-label floor-anchor'; holder.style.display = 'none'; holder.appendChild(el); labelsLayer.appendChild(holder);
    floorPins.push({ holder, btn: el });
  });
  hotspotLabelEl = document.createElement('button'); hotspotLabelEl.type = 'button'; hotspotLabelEl.className = 'world-label hotspot-label';
  hotspotLabelEl.innerHTML = `<span class="hot-dot"></span><span class="hot-text">MDF · 2× FG-120G · 2× FS-348G</span>`;
  hotspotLabelEl.addEventListener('click', e => { e.stopPropagation(); stopPlayback(); goToStage(2); });
  labelsLayer.appendChild(hotspotLabelEl);
  cloudLabelEl = document.createElement('button'); cloudLabelEl.type = 'button'; cloudLabelEl.className = 'world-label hotspot-label cloud-label';
  cloudLabelEl.innerHTML = `<span class="hot-dot"></span><span class="hot-text">Internet · FortiGuard UTP</span>`;
  cloudLabelEl.addEventListener('click', e => { e.stopPropagation(); stopPlayback(); goToStage(5); });
  labelsLayer.appendChild(cloudLabelEl);
}

const _v = new THREE.Vector3();
function placeLabel(el, world, w, h, show = true, marginX = 24) {
  if (!show) { el.style.display = 'none'; return; }
  _v.copy(world).project(camera);
  const x = (_v.x * .5 + .5) * w, y = (-_v.y * .5 + .5) * h;
  const inside = _v.z > -1 && _v.z < 1 && x > -80 && x < w + 80 && y > -40 && y < h + 40;
  el.style.display = inside ? '' : 'none';
  const cx = clamp(x, marginX, w - marginX);
  el.style.transform = `translate3d(${cx.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%)`;
}

function updateLabels() {
  if (!state.ready || !labelsLayer) return;
  const w = $('#viewport').clientWidth, h = $('#viewport').clientHeight;
  labelsLayer.classList.toggle('is-hidden', !state.labelsVisible);
  netNodes.gateA.group.getWorldPosition(_tmpA);
  _fgProj.copy(_tmpA).add(new THREE.Vector3(.85, .62, .1));
  placeLabel(hotspotLabelEl, _fgProj, w, h, state.labelsVisible && state.networkWanted && state.selectedFloor === null, Math.min(118, w * .29));
  placeLabel(cloudLabelEl, _clProj.copy(cloudGroup.position).add(new THREE.Vector3(-.2, 2.9, 0)), w, h, state.labelsVisible, Math.min(108, w * .28));
  for (let i = 0; i < FLOORS_N; i++) {
    const p = floorRoots[i].position.clone().add(new THREE.Vector3(W / 2 + .45, 1.55, 1.7));
    floorPins[i].btn.classList.toggle('is-active', state.selectedFloor === i || state.hoveredFloor === i);
    floorPins[i].btn.classList.toggle('is-dim', state.selectedFloor !== null && state.selectedFloor !== i && state.hoveredFloor !== i);
    floorPins[i].btn.setAttribute('aria-pressed', String(state.selectedFloor === i));
    placeLabel(floorPins[i].holder, p, w, h, state.labelsVisible, 22);
  }
  const stid = state.stage >= 0 ? STAGES[state.stage].id : null;
  for (const entry of netLabels) {
    let vis = state.labelsVisible && state.networkWanted;
    if (state.selectedFloor !== null) vis = vis && entry.floor === state.selectedFloor;
    else if (stid === 'perimetro') vis = vis && entry.floor === 0 && entry.kind === 'fg';
    else if (stid === 'nucleo') vis = vis && entry.floor === 0 && entry.kind === 'sw348';
    else if (stid === 'borde') vis = vis && entry.kind === 'ap';
    else vis = false;
    entry.sprite.visible = vis;
  }
}
const fgtAnchorWorld = new THREE.Vector3(), _fgProj = new THREE.Vector3(), _clProj = new THREE.Vector3();

// ---------------------------------------------------------------------------
// Estado, UI y cámara
// ---------------------------------------------------------------------------
function updateUI() {
  const selected = state.selectedFloor;
  let tag, index, title, text, tags, foot, tone;
  const totalFloors = String(FLOORS_N).padStart(2, '0');
  const totalStages = String(STAGES.length).padStart(2, '0');
  if (selected !== null && state.stage < 0) {
    const f = FLOORS[selected];
    tag = `NIVEL ${String(selected + 1).padStart(2, '0')}`; index = `${String(selected + 1).padStart(2, '0')} / ${totalFloors}`;
    title = f.nombre; text = f.texto; tags = f.tags; foot = 'Vista enfocada · pulsa Vista general para volver'; tone = f.tone;
    $('#captionStep').textContent = `NIVEL ${String(selected + 1).padStart(2, '0')} / ${totalFloors}`;
    $('#captionTitle').textContent = f.nombre; $('#captionSub').textContent = f.meta;
  } else {
    const s = STAGES[state.stage];
    tag = s.tag; index = `${String(state.stage + 1).padStart(2, '0')} / ${totalStages}`; title = s.title; text = s.text; tags = s.tags; foot = s.foot; tone = s.tone;
    $('#captionStep').textContent = index; $('#captionTitle').textContent = s.step; $('#captionSub').textContent = s.stepSub;
  }
  $('#storyTag').textContent = tag; $('#storyTag').className = 'story-tag' + (tone === 'coral' ? ' is-coral' : tone === 'amber' ? ' is-amber' : '');
  $('#storyIndex').textContent = index; $('#storyTitle').textContent = title; $('#storyText').textContent = text;
  $('#storyTags').innerHTML = tags.map(t => `<span>${t}</span>`).join('');
  $('#storyFoot').textContent = foot;
  $('#scopePanel').classList.toggle('is-hot', state.stage === 5 || selected === 0);
  floorButtons.forEach((b, i) => { const a = state.selectedFloor === i; b.classList.toggle('is-active', a); b.setAttribute('aria-pressed', String(a)); });
  floorPins.forEach((p, i) => p.btn.setAttribute('aria-pressed', String(state.selectedFloor === i)));
  $$('.timeline-item', timelineEl).forEach((b, i) => {
    b.classList.toggle('is-active', state.stage === i);
    b.classList.toggle('is-done', state.stage >= 0 && i < state.stage);
  });
  $('#tourState').textContent = state.playing ? `Recorrido automático · ${state.stage + 1} de ${STAGES.length}` : 'Explora libremente';
}

function posFromTarget(target, dist, azDeg, elevDeg) {
  const az = THREE.MathUtils.degToRad(azDeg), el = THREE.MathUtils.degToRad(elevDeg);
  return new THREE.Vector3(target.x + dist * Math.cos(el) * Math.sin(az), target.y + dist * Math.sin(el), target.z + dist * Math.cos(el) * Math.cos(az));
}

function cameraFor(stageId) {
  if (stageId === 'hero') {
    const t = new THREE.Vector3(2.6, 6.8, 0);
    return { target: t, pos: posFromTarget(t, 48.5, 30, 22.5) };
  }
  if (stageId === 'layers') {
    const t = new THREE.Vector3(2.0, 7.5, -.2);
    return { target: t, pos: posFromTarget(t, 54.0, 30, 23.0) };
  }
  if (stageId === 'perimeter') {
    const t = netNodes.gateA.group.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(.82, .0, .1));
    return { target: t, pos: posFromTarget(t, 15.8, 32, 18.5) };
  }
  if (stageId === 'core') {
    const t = netNodes.coreA.group.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(.82, .0, .12));
    return { target: t, pos: posFromTarget(t, 14.5, 34, 16.0) };
  }
  if (stageId === 'edge') {
    const t = new THREE.Vector3(2.0, 5.9, 0);
    return { target: t, pos: posFromTarget(t, 44.0, 27, 20.0) };
  }
  // bom
  const t = new THREE.Vector3(2.4, 6.8, 0);
  return { target: t, pos: posFromTarget(t, 48.0, 28, 21.5) };
}

function floorCamera(i) {
  const y = floorRoots[i].position.y + (i === 0 ? 1.5 : 1.6);
  const t = new THREE.Vector3(i === 0 ? 1.8 : .55, y, -.15);
  return { target: t, pos: posFromTarget(t, i === 0 ? 24.5 : 24.0, 33, i === 3 ? 16 : 18) };
}

function glideCamera(preset, instant = false) {
  if (instant || reducedMotion) {
    camera.position.copy(preset.pos); controls.target.copy(preset.target); controls.update(); cameraTween = null; return;
  }
  cameraTween = { p0: camera.position.clone(), t0: controls.target.clone(), p1: preset.pos.clone(), t1: preset.target.clone(), start: performance.now(), dur: 1650 };
}

function applyStage(i, opts = {}) {
  state.stage = i; state.selectedFloor = STAGES[i].selected;
  if (state.selectedFloor === null && STAGES[i].camera !== 'core') state.selectedFloor = null;
  state.targetExplode = STAGES[i].explode;
  if (opts.instant) state.explode = state.targetExplode;
  $('#explode').value = Math.round(state.targetExplode * 100); updateRangeDisplay();
  const c = cameraFor(STAGES[i].camera); glideCamera(c, !!opts.instant);
  updateUI();
  if (!opts.keepPlayback) { /* la reproducción la controla el llamador */ }
}
function goToStage(i) {
  applyStage(i, {});
}

function selectFloor(i) {
  state.selectedFloor = i; state.stage = -1;
  state.targetExplode = Math.max(state.targetExplode, .55);
  $('#explode').value = Math.round(state.targetExplode * 100); updateRangeDisplay();
  glideCamera(floorCamera(i)); updateUI();
}

function updateRangeDisplay() {
  const pct = Math.round(state.targetExplode * 100);
  $('#explodeValue').textContent = `${pct} %`;
  $('#explode').style.setProperty('--pct', `${pct}%`);
}

function applyExplodeInstant(v, rebuild = true) {
  state.explode = v;
  floorRoots.forEach((r, i) => { r.position.y = r.userData.baseY + i * v * MAX_SPREAD; });
  if (rebuild) rebuildFeederCurves();
}

function startPlayback() {
  if (!state.ready) return;
  state.playing = true; tourStart = performance.now();
  if (state.stage < 0) goToStage(0);
  else applyStage(state.stage, {});
  $('#btnPlay').setAttribute('aria-pressed', 'true'); $('#btnPlayText').textContent = 'Pausar recorrido'; updateUI();
}
function stopPlayback() {
  if (!state.playing) return;
  state.playing = false; $('#btnPlay').setAttribute('aria-pressed', 'false'); $('#btnPlayText').textContent = 'Reproducir recorrido';
  $('#tourProgress').style.width = '0%'; updateUI();
}
function togglePlayback() { state.playing ? stopPlayback() : startPlayback(); }

function resetView() {
  stopPlayback(); state.glassWanted = false; state.flowsWanted = true; state.labelsVisible = true; state.networkWanted = true;
  $('#toggleGlass').classList.remove('is-on'); $('#toggleGlass').setAttribute('aria-checked', 'false');
  $('#toggleFlows').classList.add('is-on'); $('#toggleFlows').setAttribute('aria-checked', 'true');
  $('#toggleNetwork').classList.add('is-on'); $('#toggleNetwork').setAttribute('aria-checked', 'true');
  labelsLayer.classList.remove('is-hidden'); goToStage(0);
}

// ---------------------------------------------------------------------------
// Controles DOM
// ---------------------------------------------------------------------------
$('#explode').addEventListener('input', e => {
  stopPlayback(); state.targetExplode = clamp(+e.target.value / 100, 0, 1); state.explode = state.targetExplode;
  updateRangeDisplay(); applyExplodeInstant(state.explode); updateUI();
});
$('#toggleFlows').addEventListener('click', e => {
  state.flowsWanted = !state.flowsWanted; e.currentTarget.classList.toggle('is-on', state.flowsWanted); e.currentTarget.setAttribute('aria-checked', String(state.flowsWanted));
});
$('#toggleNetwork').addEventListener('click', e => {
  state.networkWanted = !state.networkWanted; e.currentTarget.classList.toggle('is-on', state.networkWanted); e.currentTarget.setAttribute('aria-checked', String(state.networkWanted));
});
$('#toggleGlass').addEventListener('click', e => {
  state.glassWanted = !state.glassWanted; e.currentTarget.classList.toggle('is-on', state.glassWanted); e.currentTarget.setAttribute('aria-checked', String(state.glassWanted));
  if (state.glassWanted) { stopPlayback(); state.targetExplode = 0; state.selectedFloor = null; state.stage = 0; $('#explode').value = 0; updateRangeDisplay(); applyExplodeInstant(0); glideCamera(cameraFor('hero')); updateUI(); }
});
$('#btnPlay').addEventListener('click', togglePlayback);
$('#btnReset').addEventListener('click', resetView);
window.addEventListener('keydown', e => {
  if ($('#bomDialog')?.open) return; // el diálogo maneja su propio Escape
  if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
  if (e.code === 'Space') { e.preventDefault(); togglePlayback(); }
  else if (e.key === 'Escape') resetView();
  else if (/^[1-6]$/.test(e.key)) { stopPlayback(); goToStage(+e.key - 1); }
  else if (e.key === 'ArrowRight') { stopPlayback(); goToStage(Math.min(STAGES.length - 1, Math.max(0, (state.stage < 0 ? 0 : state.stage) + 1))); }
  else if (e.key === 'ArrowLeft') { stopPlayback(); goToStage(Math.max(0, (state.stage < 0 ? 0 : state.stage) - 1)); }
});

// ---------------------------------------------------------------------------
// Raycasting sobre pisos y hover
// ---------------------------------------------------------------------------
const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
function rootFromObject(o) { while (o) { if (o.userData && typeof o.userData.piso === 'number') return o; o = o.parent; } return null; }
function pickFloor(clientX, clientY) {
  if (!state.ready) return null;
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1; pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(floorRoots, true);
  for (const h of hits) { const r = rootFromObject(h.object); if (r) return r.userData.index; }
  return null;
}
let pointerDown = null;
renderer?.domElement.addEventListener('pointermove', e => { /* se asigna tras initThree */ });
function bindPointer() {
  const canvas = renderer.domElement;
  canvas.addEventListener('pointerdown', e => { pointerDown = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const f = pickFloor(e.clientX, e.clientY); state.hoveredFloor = f; canvas.style.cursor = f !== null ? 'pointer' : 'grab';
  });
  canvas.addEventListener('pointerleave', () => { state.hoveredFloor = null; });
  canvas.addEventListener('pointerup', e => {
    if (pointerDown && Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y) < 6 && state.ready) {
      const f = pickFloor(e.clientX, e.clientY);
      if (f !== null) { stopPlayback(); selectFloor(f); }
    }
    pointerDown = null;
  });
}

// ---------------------------------------------------------------------------
// Animación
// ---------------------------------------------------------------------------
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(.05, (now - lastFrame) / 1000); lastFrame = now;
  const t = now / 1000;
  if (!state.ready) { if (composer) { controls.update(); composer.render(); } return; }

  // Tour guiado: cada etapa tiene su propia duración, el final reinicia el ciclo.
  if (state.playing) {
    const elapsed = now - tourStart, dur = DURATIONS[state.stage] || 8000;
    const frac = clamp(elapsed / dur, 0, 1);
    $('#tourProgress').style.width = (frac * 100).toFixed(1) + '%';
    if (elapsed >= dur) { const next = (state.stage + 1) % STAGES.length; tourStart = now; applyStage(next, {}); }
  }

  // Separación vertical suavizada; las líneas se recalculan cuando se mueve.
  const prev = state.explode;
  state.explode += (state.targetExplode - state.explode) * (1 - Math.exp(-dt * (reducedMotion ? 40 : 5.6)));
  if (Math.abs(state.explode - state.targetExplode) < .0002) state.explode = state.targetExplode;
  if (Math.abs(state.explode - prev) > .00001) {
    floorRoots.forEach((r, i) => { r.position.y = r.userData.baseY + i * state.explode * MAX_SPREAD; });
    rebuildFeederCurves();
  }
  model.updateMatrixWorld(true);
  netNodes.gateA.group.getWorldPosition(fgtAnchorWorld);
  // La capa de red se muestra en el piso enfocado (o completa cuando no hay foco).
  netRoots.forEach((root, i) => { root.visible = state.networkWanted && (state.selectedFloor === null || state.selectedFloor === i); });

  // La nube flota levemente y sus anillos giran con parsimonia.
  glideCloud(false, t);
  if (cloudGroup.userData.ring1) { cloudGroup.userData.ring1.rotation.z = t * .055; cloudGroup.userData.ring2.rotation.z = -.045 - t * .04; cloudGroup.userData.orbitals.rotation.y = t * .055; }

  // Fachada de vidrio: visible al compactar el edificio; se desvanece al separar.
  const gf = state.glassWanted ? clamp(1 - state.explode / .16, 0, 1) : 0;
  glassShell.visible = glassEdges.visible = gf > .002;
  glassMat.opacity = .105 * gf; glassLineMat.opacity = .32 * gf;

  // Atenuar pisos no seleccionados / destacar el hover.
  floorMaterials.forEach((arr, fi) => {
    let target = state.stage === 4 ? .66 : state.stage === 5 ? .82 : 1;
    if (state.selectedFloor !== null) target = fi === state.selectedFloor ? 1.08 : .31;
    else if (state.hoveredFloor !== null) target = fi === state.hoveredFloor ? 1.07 : .62;
    for (const item of arr) {
      item.mesh.userData.dim += (target - item.mesh.userData.dim) * Math.min(1, dt * 9);
      const d = item.mesh.userData.dim, mat = item.mat;
      const eff = clamp(d, 0, 1.08);
      if (item.baseColor) mat.color.copy(item.baseColor).multiplyScalar(Math.min(1, eff));
      if (mat.emissive && item.baseEmissive) {
        mat.emissive.copy(item.baseEmissive);
        mat.emissiveIntensity = item.baseEI * Math.min(1, eff);
      }
      if (item.baseOpacity !== undefined && mat.transparent && mat.name === 'MAT_Vidrio_Aqua') mat.opacity = item.baseOpacity * Math.min(1, eff);
    }
  });

  // Flujos: AP → switch del piso → backbone OM4 → nube. Velocidad ilustrativa.
  const showFlows = state.networkWanted && state.flowsWanted;
  const travelSpeed = reducedMotion ? .014 : .078;
  for (const flow of accessFlows) {
    flow.line.visible = showFlows;
    flow.pts.visible = showFlows;
    if (!showFlows) continue;
    const phase = parseInt(flow.id.slice(2), 10) * .071;
    for (let j = 0; j < flow.count; j++) {
      const u = (t * travelSpeed + j / flow.count + phase) % 1;
      const p = flow.curve.getPoint(u);
      const o = j * 3;
      flow.positions[o] = p.x; flow.positions[o + 1] = p.y; flow.positions[o + 2] = p.z;
    }
    flow.pts.geometry.attributes.position.needsUpdate = true;
    flow.pts.material.opacity = .72 + .22 * Math.sin(t * 2 + phase * 9);
  }

  let backVisiblePoints = showFlows && state.selectedFloor === null;
  backboneParticles.visible = backVisiblePoints;
  backboneLinks.forEach((l, i) => {
    const on = showFlows && (state.selectedFloor === null || state.selectedFloor === l.floor);
    l.line.visible = on;
    if (on) l.line.material.opacity = state.selectedFloor === null ? .32 : .56;
  });
  if (backVisiblePoints) {
    backboneLinks.forEach((l, i) => {
      const curve = backboneCurves[i]; if (!curve) return;
      for (let j = 0; j < 7; j++) {
        const u = (t * travelSpeed * 1.08 + j / 7 + i * .17) % 1;
        const p = curve.getPoint(u), o = (i * 7 + j) * 3;
        backbonePositions[o] = p.x; backbonePositions[o + 1] = p.y; backbonePositions[o + 2] = p.z;
      }
    });
    backboneParticles.geometry.attributes.position.needsUpdate = true;
  }

  const cloudOn = showFlows && (state.selectedFloor === null || state.selectedFloor === 0);
  cloudLine.visible = cloudTravellers.visible = cloudOn;
  if (cloudOn && cloudCurve) {
    for (let j = 0; j < cloudTripCount; j++) {
      const u = (t * travelSpeed * 1.13 + j / cloudTripCount) % 1;
      const p = cloudCurve.getPoint(u), o = j * 3;
      cloudPositions[o] = p.x; cloudPositions[o + 1] = p.y; cloudPositions[o + 2] = p.z;
    }
    cloudTravellers.geometry.attributes.position.needsUpdate = true;
    cloudLine.material.opacity = .36 + .10 * Math.sin(t * 1.7);
    cloudTravellers.material.size = .22 + .04 * Math.sin(t * 2.3);
  }

  // Latido de los puntos de acceso y del anillo MDF.
  for (let i = 0; i < apHaloRings.length; i++) {
    const a = apHaloRings[i], pulse = .5 + .5 * Math.sin(t * 1.55 + i * .74);
    a.wave.scale.setScalar(.94 + pulse * .26); a.wave.material.opacity = .08 + pulse * .25;
    a.ring.material.opacity = .40 + pulse * .32;
  }
  if (mdfHalo) {
    mdfHalo.material.opacity = .30 + .24 * Math.sin(t * 1.35);
    mdfHalo.scale.setScalar(1 + .014 * Math.sin(t * 1.35));
  }

  // Anillos del suelo respirando.
  groundRings.forEach((r, i) => { r.material.opacity = r.userData.base * (.68 + .28 * Math.sin(t * .65 + i * 1.3)); r.rotation.z = t * (i === 1 ? -.015 : .01); });
  if (motes) motes.rotation.y = t * .006;

  // Transición de cámara.
  if (cameraTween) {
    const k = clamp((now - cameraTween.start) / cameraTween.dur, 0, 1), e = easeIO(k);
    camera.position.lerpVectors(cameraTween.p0, cameraTween.p1, e);
    controls.target.lerpVectors(cameraTween.t0, cameraTween.t1, e);
    if (k >= 1) cameraTween = null;
  }
  controls.update();
  updateLabels();
  renderer.info.reset();
  composer.render();
  frameCounter++;
  if (now - lastFpsTime > 900) { fps = Math.round(frameCounter * 1000 / (now - lastFpsTime)); frameCounter = 0; lastFpsTime = now; }
  window.__DEMO__.fps = fps;
}

function glideCloud(instant = false, t = 0) {
  if (!cloudGroup) return;
  const base = CLOUD_BASE;
  const y = base.y + Math.sin(t * .65) * .16;
  cloudGroup.position.y = y;
}

// ---------------------------------------------------------------------------
// Tabla del BOM completo (capa técnica, sin precios)
// ---------------------------------------------------------------------------
function escaparBom(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

let bomReady = false;
function initBomModal() {
  if (bomReady) return; bomReady = true;
  const body = $('#bomBody'), dialog = $('#bomDialog');
  body.innerHTML = BOM.map((it, i) => `<tr>
    <td>${String(i + 1).padStart(2, '0')}</td>
    <td><span class="prod"><span><span class="cat-dot ${it.color === 'coral' ? 'coral' : it.color === 'amber' ? 'amber' : ''}"></span><strong>${escaparBom(it.producto)}</strong></span><small>${escaparBom(it.categoria)}</small></span></td>
    <td>${escaparBom(it.sku)}</td>
    <td>${it.cantidad}</td>
    <td>${escaparBom(it.descripcion)}</td>
  </tr>`).join('');
  $('#bomSummary').innerHTML = `
    <div class="bom-stat"><b>${TOTALES.lineas}</b><small>líneas en el BOM</small></div>
    <div class="bom-stat"><b>${TOTALES.equiposActivos}</b><small>equipos activos</small></div>
    <div class="bom-stat"><b>${TOTALES.unidades}</b><small>unidades totales</small></div>
    <div class="bom-stat"><b>${TOTALES.meses} m</b><small>licenciamiento y soporte</small></div>`;
  $('#bomServicio').innerHTML = `<strong>Servicios de implementación · ${SERVICIOS.horas} h de ingeniería</strong>${escaparBom(SERVICIOS.titulo)}. ${escaparBom(SERVICIOS.resumen)}`;
  $('#bomNotas').innerHTML = `<h3>SUPUESTOS Y ALCANCE DE ESTA MAQUETA</h3><ul>${NOTAS.map(n => `<li>${escaparBom(n)}</li>`).join('')}</ul>`;
  const abrir = () => { stopPlayback(); if (!dialog.open) dialog.showModal(); };
  $('#btnBom').addEventListener('click', abrir);
  $('#btnBomTop').addEventListener('click', abrir);
  $('#btnBomClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
}

// ---------------------------------------------------------------------------
// Arranque y API de diagnóstico
// ---------------------------------------------------------------------------
window.__DEMO__ = {
  ready: false, fps: 60, version: '2.0',
  get state() { return state; },
  get floors() { return floorRoots.map(f => ({ name: f.userData.nombre, baseY: f.userData.baseY, y: f.position.y, children: f.children.length })); },
  setStage(i) { stopPlayback(); goToStage(i); },
  selectFloor(i) { stopPlayback(); selectFloor(i); },
  reset() { resetView(); },
  getRenderInfo() { return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }; },
  projectCloud() { _v.copy(cloudGroup.position).add(new THREE.Vector3(0, 2.9, 0)).project(camera); return { x: _v.x, y: _v.y, z: _v.z }; },
  get network() { return { nodes: Object.keys(netNodes).filter(k => k !== 'apList').length, aps: netNodes.apList.length, accessFlows: accessFlows.length, backbone: backboneLinks.length, visible: state.networkWanted }; },
  openBom() { if (!$('#bomDialog').open) $('#bomDialog').showModal(); },
  closeBom() { if ($('#bomDialog').open) $('#bomDialog').close(); },
  inspect() { return { stage: state.stage, selectedFloor: state.selectedFloor, explode: state.explode, playing: state.playing, floors: floorRoots.length, stageCount: STAGES.length, networkWanted: state.networkWanted, bomRows: BOM.length, canvas: [renderer.domElement.width, renderer.domElement.height] }; }
};

initThree();
bindPointer();
updateRangeDisplay();
updateUI();
requestAnimationFrame(animate);
loadBuilding();
