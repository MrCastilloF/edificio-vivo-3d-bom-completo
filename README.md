# EDIFICIO VIVO · BOM completo en 3D

**Demo publicada:** [https://mrcastillof.github.io/edificio-vivo-3d-bom-completo/](https://mrcastillof.github.io/edificio-vivo-3d-bom-completo/)

![EDIFICIO VIVO · BOM completo](assets/capturas/01-hero.png)

Maqueta **conceptual, autocontenida y anonimizada** de un edificio conectado de **cuatro niveles**.
Recompone el **BOM v1.0 completo (12 meses)** en una torre 3D navegable: perímetro FortiGate-120G,
núcleo FortiSwitch-348G, acceso FortiSwitch 148F/124G-FPOE, nueve FortiAP-241K y sus licenciamientos.
No incluye nombre del cliente, contactos, precios ni datos comerciales.

## Qué contiene

- **17 equipos activos, 32 unidades, 9 líneas de BOM:** 2× FortiGate-120G, 2× FortiSwitch-348G,
  3× FortiSwitch-148F, 1× FortiSwitch-124G-FPOE, 9× FortiAP-241K y las licencias FortiCare Premium /
  FortiGuard UTP a 12 meses. La tabla **«BOM completo»** abre el detalle SKU por SKU, sin precios.
- **Capa de red 3D real:** dispositivos con hardware geométrico (faceplates con puertos, SFP, LEDs,
  halo), etiquetas 3D, anillos de cobertura Wi-Fi y flujos de partículas por cada AP y por los cuatro
  uplinks de fibra OM4 hacia el MDF.
- **Seis etapas narradas:** Edificio → Niveles → Perímetro → Núcleo → Borde → BOM. Botones inferiores
  y teclas `1`–`6`.
- **Cuatro niveles ilustrativos:** N01 Núcleo técnico y acceso (MDF) · N02 Administración y operaciones
  (Piso 1) · N03 Creación y auditorio (Piso 2) · N04 Dirección y terraza (Piso 3).
- **Exploración:** órbita con arrastre, zoom con rueda, selección por lista/etiqueta/escena, separación
  vertical de pisos, toggles de **Capa de red**, **Flujos de datos** y **Fachada de vidrio**, recorrido
  automático con pausa, `Esc` para volver y diseño adaptable a móvil.
- **Capacidad de demo:** el API `window.__DEMO__` expone estado e inspección (`inspect()`,
  `setStage(i)`, `selectFloor(i)`, `openBom()`, `getRenderInfo()`).

## Datos del BOM (sin precios)

| # | Producto | No. de parte | Cant. |
|---:|---|---|---:|
| 1 | FortiGate-120G (bundle FortiCare Premium + FortiGuard UTP, 12 meses) | FG-120G-BDL-950-12 | 2 |
| 2 | FortiAP-241K (Wi-Fi 7, región A) | FAP-241K-A | 9 |
| 3 | FortiCare Premium Support · FortiAP-241K, 1 año | FC-10-P241K-247-02-12 | 9 |
| 4 | FortiSwitch-148F | FS-148F | 3 |
| 5 | FortiCare Premium Support · FortiSwitch-148F, 1 año | FC-10-148FN-247-02-12 | 3 |
| 6 | FortiSwitch-124G-FPOE | FS-124G-FPOE | 1 |
| 7 | FortiCare Premium Support · FortiSwitch-124G-FPOE, 1 año | FC-10-S24GF-247-02-12 | 1 |
| 8 | FortiSwitch-348G | FS-348G | 2 |
| 9 | FortiCare Premium Support · FortiSwitch-348G, 1 año | FC-10-348GN-247-02-12 | 2 |

**Servicios:** configuración, aprovisionamiento y activación de toda la solución — **40 h de ingeniería**
(incluye instalación física y lógica, pruebas, documentación y transferencia). Se muestran como
servicio complementario, no como SKU de hardware.

## Límites y supuestos (leer antes de presentar)

- La torre es una **maqueta conceptual**: los cuatro niveles, su ambientación y la ubicación de los
  equipos **no corresponden a planos reales, ni al número final de pisos, ni a un levantamiento del cliente**.
- **HA** entre los dos FortiGate, **LAG 2× DAC** FG↔348G y 348G↔348G, y la distribución de **3 AP/piso**
  son supuestos de diseño para explicar el alcance del BOM. No constan como diseño final.
- El **PoE 802.3at directo** solo existe en el piso 2, desde el FortiSwitch-124G-FPOE (presupuesto
  documentado: 780 W máx., 24 puertos 2.5G). En pisos 1 y 3 los AP requieren **inyector GPI-145** o un
  switch PoE adicional: se representa con flujos ámbar.
- **Óptica, DAC, cableado Cat6A, patch panels, patch cords, inyectores GPI-145, racks, PDU, UPS y
  canalizaciones no están en el BOM de productos**: son suministros a implementar. El demo sólo dibuja
  el sentido de los flujos.
- La banda de **6 GHz** depende del dominio regulatorio de la sede; la cobertura de los 9 AP requiere
  estudio de radio sobre plano.
- Se usa el BOM **v1.0 vigente de 12 meses**. Las variantes parciales de otros proveedores no se
  muestran. **No hay precios, costos, descuentos ni condiciones comerciales en el repositorio.**
- La base arquitectónica GLB proviene de la maqueta `edificio-vivo-3d` del autor: se usan cuatro módulos
  (`NIVEL_01`, `NIVEL_02`, `NIVEL_05`, `NIVEL_06`) recompuestos como nueva torre de cuatro niveles y se
  retira el FortiGate-100F heredado. Detalle en `assets/modelo/edificio.json`.

## Cómo verla en local

Requisitos: Node.js 18 o superior (sin dependencias npm).

```bash
npm run serve
# abrir http://127.0.0.1:4173/
```

También funciona como servidor estático: `python -m http.server 4173` dentro de esta carpeta.
Debe servirse por HTTP, no con doble clic `file://` (el navegador bloquea módulos y GLB).

### Controles

| Acción | Cómo |
|---|---|
| Orbitar / acercar | Arrastrar / rueda del ratón |
| Seleccionar un piso | Lista «Niveles», píldoras numeradas sobre la torre o clic en la escena |
| Separar pisos | Deslizador «Separación de pisos» (0–100 %) |
| Mostrar/ocultar red | Interruptor «Capa de red» (dispositivos, flujos y etiquetas) |
| Mostrar/ocultar flujos | Interruptor «Flujos de datos» (partículas cian: PoE / ámbar: GPI-145 / coral: nube) |
| Mostrar fachada | Interruptor «Fachada de vidrio»; compacta a 0 % |
| Reproducir/pausar recorrido | Botón «Reproducir recorrido» o `Espacio` |
| Ir a etapa | Botones inferiores o teclas `1`–`6`; `←`/`→` adyacentes |
| Ver el BOM completo | Botones «BOM completo» de la cabecera y «Ver las 9 líneas del BOM» del panel derecho |
| Volver a la vista general | Botón «Vista general» o `Esc` |

## Arquitectura del proyecto

| Ruta | Uso |
|---|---|
| `index.html` | Estructura de la interfaz, modal del BOM, etiquetas y metadatos. |
| `styles.css` | Sistema visual oscuro, grilla responsive, controles, etiquetas, modal del BOM. |
| `app.js` | Escena Three.js: carga GLB, compone 4 niveles, capa de red procedural, flujos, narración, UI y eventos. |
| `datos.js` | **Fuente única editable** del BOM, totales, pisos, servicios y notas. Sin cliente ni precios. |
| `assets/modelo/edificio.glb` | Base arquitectónica local (GLB 2.0, sin descargas). |
| `assets/modelo/edificio.json` | Metadatos de la torre y su relación con los nodos del GLB. |
| `assets/iconos/` | Iconos Fortinet de la leyenda visual/README. |
| `assets/capturas/` | Capturas reales de QA y hoja de contacto. |
| `vendor/` | Three.js r169 y add-ons locales (MIT). |
| `source/build_edificio.py` | Script Blender original de la maqueta base (referencia de procedencia). |
| `serve.mjs` | Servidor estático local sin dependencias. |
| `scripts/verificar.mjs` | Verificación de integridad `npm run verify`. |

### Render

- `GLTFLoader` carga `assets/modelo/edificio.glb` local (sin red externa).
- El visor selecciona `NIVEL_01`, `NIVEL_02`, `NIVEL_05` y `NIVEL_06`, los recompone en un stack de
  cuatro y retira los niveles no usados. Los dispositivos de red se generan en el navegador: no hay
  imágenes de producto externas ni peticiones a Fortinet.
- Postproceso con `EffectComposer`, `RenderPass`, `UnrealBloomPass` y `OutputPass`.
- Los flujos de acceso viven como objetos hijos de cada piso (se mueven al separar capas). El backbone
  se recalcula entre switches de piso y los 348G del MDF; la nube usa una curva Bézier local.
- Rendimiento en Edge 159 headless con GPU: **entre ~50 y 58 fps** a 1440×900, ~228 llamadas de dibujo y
  ~69 222 triángulos (incluye postproceso) en la vista de portada; móvil 390×844 sin scroll horizontal.
  El rendimiento real depende de la GPU del equipo.

## Publicación y autogestión

El sitio es **estático, sin backend, sin CDN, sin analítica y sin build obligatorio**. GitHub Pages lo
publica directamente desde la **rama `main`**, raíz del repositorio (`.nojekyll` incluido). No hay
secretos ni compilación remota.
Cada push a `main` dispara el workflow **«Verificar integridad»** (`.github/workflows/verify.yml`),
que ejecuta `npm run verify` en GitHub Actions con Node 22.

```bash
npm run verify      # integridad de archivos, datos, GLB y ausencia de recursos remotos
git add -A
git commit -m "EDIFICIO VIVO · BOM completo: nueva torre 3D de 4 niveles"
git push origin main
```

**URL estable:** https://mrcastillof.github.io/edificio-vivo-3d-bom-completo/
El origen de Pages se configura en GitHub: **Settings → Pages → Source: Deploy from a branch → `main` / `/ (root)`**.
La URL se actualiza automáticamente con cada push.

### Actualizar el BOM o la narrativa

1. Edita `datos.js` (SKU, cantidades, `TOTALES`, textos de `PISOS`, `SERVICIOS`, `NOTAS`).
2. Usa la tabla del README o la narrativa de las etapas en `app.js` si cambia el alcance.
3. Ejecuta `npm run verify` y comprueba la demo en local.
4. `git add -A && git commit && git push`.

**No hay paso de compilación:** lo que ves en el repositorio es exactamente lo que sirve Pages.

## Procedencia y créditos

- Demostración y curaduría de datos: preventa de infraestructura, COEM.
- Motor: Three.js r169 MIT (vendor local en `vendor/`, licencia incluida).
- Base arquitectónica: GLB de `edificio-vivo-3d` del autor, recompuesto para esta demo.
- Los nombres de producto y especificaciones provienen del BOM v1.0 y de la documentación de producto
  del fabricante. Las marcas son de sus titulares; uso ilustrativo en documentación de preventa.
- **Caso anonimizado:** el repositorio no contiene nombre de cliente, contactos, ubicación real ni precios.

## Validación

- `npm run verify` → sin fallos (BOM, GLB, archivos, autocontenido, privacidad).
- QA real con **Edge 159 headless + CDP** a 1440×900 y 390×844: 0 errores JS, 0 errores de consola, 0
  peticiones fallidas, 6 etapas, 4 pisos, 9 filas de BOM; slider, toggles, teclado, hotspot MDF,
  autoplay/pausa, modal BOM y móvil comprobados.
- Capturas reales en `assets/capturas/` y resultados en `assets/capturas/qa.json`.

![Recorrido por etapas](assets/capturas/contact-sheet.png)
