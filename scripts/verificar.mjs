#!/usr/bin/env node
// Verificación de integridad de EDIFICIO VIVO · BOM COMPLETO. Sin dependencias externas.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { BOM, TOTALES, PISOS, NOTAS, SERVICIOS } from '../datos.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checks = [], fails = [];
const ok = (cond, msg) => (cond ? checks : fails).push((cond ? 'OK   ' : 'FAIL ') + msg);
const exists = rel => fs.existsSync(path.join(ROOT, rel));
const read = rel => fs.readFileSync(path.join(ROOT, rel));
const text = rel => read(rel).toString('utf8');

console.log('EDIFICIO VIVO · BOM COMPLETO — verificación de integridad\n');

// 1. Archivos mínimos para servir y mantener el sitio.
const required = [
  'index.html', 'styles.css', 'app.js', 'datos.js', 'serve.mjs', 'package.json', 'README.md', '.nojekyll',
  'vendor/three.module.js', 'vendor/LICENSE-three.txt',
  'vendor/jsm/loaders/GLTFLoader.js', 'vendor/jsm/controls/OrbitControls.js',
  'vendor/jsm/postprocessing/EffectComposer.js', 'vendor/jsm/postprocessing/RenderPass.js',
  'vendor/jsm/postprocessing/UnrealBloomPass.js', 'vendor/jsm/postprocessing/OutputPass.js',
  'assets/modelo/edificio.glb', 'assets/modelo/edificio.json',
  'assets/iconos/fortigate.svg', 'assets/iconos/fortiswitch.svg', 'assets/iconos/fortiap.svg',
  'assets/capturas/01-hero.png', 'assets/capturas/contact-sheet.png',
  'source/build_edificio.py', 'scripts/verificar.mjs'
];
for (const f of required) ok(exists(f), `archivo requerido: ${f}`);

// 2. Integridad del BOM curado (sin precios ni nombre del cliente).
const esperados = [
  ['FG-120G-BDL-950-12', 2], ['FAP-241K-A', 9], ['FC-10-P241K-247-02-12', 9], ['FS-148F', 3],
  ['FC-10-148FN-247-02-12', 3], ['FS-124G-FPOE', 1], ['FC-10-S24GF-247-02-12', 1],
  ['FS-348G', 2], ['FC-10-348GN-247-02-12', 2]
];
ok(BOM.length === 9, 'BOM: 9 líneas (SKU y licencia)');
ok(new Set(BOM.map(x => x.sku)).size === 9, 'BOM: SKUs únicos');
for (const [sku, cant] of esperados) {
  const it = BOM.find(x => x.sku === sku);
  ok(!!it && it.cantidad === cant, `BOM: ${sku} × ${cant}`);
}
const unidades = BOM.reduce((n, x) => n + x.cantidad, 0);
const equiposActivos = BOM.filter(x => x.categoria !== 'Licencias').reduce((n, x) => n + x.cantidad, 0);
ok(unidades === 32 && TOTALES.unidades === 32, 'BOM: 32 unidades totales');
ok(equiposActivos === 17 && TOTALES.equiposActivos === 17, 'BOM: 17 equipos activos');
ok(BOM.find(x => x.id === 'fap').cantidad === 9 && TOTALES.puntosDeAcceso === 9, 'BOM: 9 FortiAP-241K');
ok(TOTALES.meses === 12 && TOTALES.lineas === 9, 'BOM: licenciamiento 12 meses');
ok(SERVICIOS.horas === 40, 'Servicios: 40 h de configuración/activación (sin precio)');
ok(BOM.every(x => !('precio' in x) && !('costo' in x) && !('valor' in x)), 'BOM: datos sin precios');
ok(PISOS.length === 4 && PISOS.every(x => x.src && x.nombre && x.meta), 'PISOS: 4 niveles declarados');
ok(NOTAS.length >= 4, 'NOTAS: supuestos y límites declarados');

// 3. GLB válido y nodos de los cuatro niveles.
let glb = null, jsonChunk = null;
try { glb = read('assets/modelo/edificio.glb'); } catch { /* reportado como archivo faltante */ }
if (glb) {
  ok(glb.subarray(0, 4).toString('ascii') === 'glTF', 'GLB: cabecera mágica glTF');
  ok(glb.readUInt32LE(4) === 2, 'GLB: versión 2');
  ok(glb.readUInt32LE(8) === glb.length, 'GLB: longitud declarada coincide');
  const jsonLen = glb.readUInt32LE(12);
  try { jsonChunk = JSON.parse(glb.subarray(20, 20 + jsonLen).toString('utf8')); } catch { /* abajo */ }
  ok(!!jsonChunk, 'GLB: chunk JSON legible');
  if (jsonChunk) {
    const names = (jsonChunk.nodes || []).map(n => n.name || '');
    for (const p of PISOS) ok(names.includes(p.src), `GLB: nodo ${p.src} presente`);
    ok(names.includes('N1_FORTIGATE_100F'), 'GLB fuente: ancla heredada localizable (se retira en el visor)');
    ok(jsonChunk.scenes?.length === 1, 'GLB: una escena raíz');
  }
  console.log(`\nGLB ${(glb.length / 1024 / 1024).toFixed(2)} MB · sha256 ${crypto.createHash('sha256').update(glb).digest('hex').slice(0, 16)}`);
}

// 4. Sitio autocontenido: sin CDN, backend ni rutas locales personales.
const propios = ['index.html', 'styles.css', 'app.js', 'datos.js', 'serve.mjs', 'README.md', 'package.json'];
const joined = propios.filter(exists).map(text).join('\n');
ok(!/<script[^>]+src=["']https?:/i.test(text('index.html')), 'index.html: sin scripts remotos');
ok(!/<link[^>]+href=["']https?:/i.test(text('index.html')), 'index.html: sin hojas de estilo remotas');
ok(!/url\(\s*["']?https?:|@import\s+(url\()?["']?https?:/i.test(text('styles.css')), 'styles.css: sin recursos remotos');
ok(!/(?:import|export)\s[^;]*from\s*["']https?:|fetch\(\s*["']https?:|new\s+WebSocket/i.test(text('app.js')), 'app.js: sin importaciones o llamadas remotas');
ok(text('index.html').includes('importmap') && text('index.html').includes('./vendor/three.module.js'), 'importmap local de Three.js');
ok(text('app.js').includes('./assets/modelo/edificio.glb'), 'app.js usa el GLB local');
ok(text('app.js').includes("from './datos.js'"), 'app.js importa datos.js (fuente editable)');
ok(!/[A-Za-z]:\\Users\\/i.test(joined), 'sin rutas locales de usuario en archivos públicos');
ok(!/(github_pat_[A-Za-z0-9_]{20,}|ghp_[A-Za-z0-9]{20,})/.test(joined), 'sin tokens de acceso en archivos públicos');
const clienteProhibido = ['editorial', 'planeta'].join(' ');
ok(!joined.toLowerCase().includes(clienteProhibido), 'sin nombre del cliente en el sitio público');
ok(!joined.toLowerCase().includes('eduardo castillo'), 'sin datos de contacto personales en el sitio público');
ok(text('README.md').includes('https://mrcastillof.github.io/edificio-vivo-3d-bom-completo/'), 'URL pública documentada en README');
ok(text('README.md').includes('Settings → Pages') && text('README.md').includes('rama `main`'), 'publicación desde main documentada');

// 5. Componentes de la historia presentes.
const app = text('app.js');
for (const needle of ['makeRackDevice', 'makeAP', 'createNetworkLayer', 'createFlowSystem', 'initBomModal', 'BOM.map'])
  ok(app.includes(needle), `app.js: componente presente (${needle})`);
for (const needle of ['FortiGate-120G', 'FortiSwitch-348G', 'FortiSwitch-148F', 'FortiSwitch-124G-FPOE', 'FortiAP-241K'])
  ok(JSON.stringify(BOM).includes(needle), `BOM contiene ${needle}`);

// 6. Resumen
for (const line of checks) console.log(line);
for (const line of fails) console.log(line);
console.log(`\nRESULTADO: ${checks.length} verificaciones OK, ${fails.length} fallos.`);
if (fails.length) process.exit(1);
