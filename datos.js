/* ==========================================================================
   EDIFICIO VIVO · BOM COMPLETO
   Datos públicos del caso: sin nombres de cliente, sin precios ni contactos.
   Fuente curada: BOM v1.0 (vigente, 12 meses) · 9 líneas · 17 equipos · 32 unidades.
   Para actualizar el demo: edita este archivo y ejecuta `npm run verify`.
   ========================================================================== */

export const BOM = [
  {
    id: 'fg', categoria: 'Perímetro', producto: 'FortiGate-120G', cantidad: 2,
    sku: 'FG-120G-BDL-950-12',
    descripcion: 'FortiGate-120G Hardware plus 1 Year FortiCare Premium and FortiGuard Unified Threat Protection (UTP)',
    resumen: 'Hardware + FortiCare Premium + FortiGuard UTP · 12 meses',
    specs: '18× GE RJ45 · 8× GE SFP · 4× 10GE SFP+ · SP5 · fuentes AC duales',
    color: 'coral', icono: 'fortigate'
  },
  {
    id: 'fap', categoria: 'Wi-Fi', producto: 'FortiAP-241K', cantidad: 9,
    sku: 'FAP-241K-A',
    descripcion: 'FortiAP-241K',
    resumen: 'Wi-Fi 7 tri-banda 2.4/5/6 GHz · 4 radios · región A',
    specs: '2+2+2 streams · 1× GE RJ45 + 1× 10G RJ45 · PoE 802.3at · montaje techo/pared incluido',
    color: 'cyan', icono: 'fortiap'
  },
  {
    id: 'fap-lic', categoria: 'Licencias', producto: 'FortiCare Premium · FortiAP-241K', cantidad: 9,
    sku: 'FC-10-P241K-247-02-12',
    descripcion: 'FortiAP-241K 1 Year FortiCare Premium Support',
    resumen: 'Soporte FortiCare Premium · 12 meses',
    specs: 'Soporte del fabricante para los 9 puntos de acceso', color: 'cyan', icono: 'fortiguard'
  },
  {
    id: 'fs148', categoria: 'Acceso', producto: 'FortiSwitch-148F', cantidad: 3,
    sku: 'FS-148F',
    descripcion: 'FortiSwitch-148F',
    resumen: 'Acceso 48× 1G RJ45 · 4× 10G SFP+ · FortiLink',
    specs: '48× GE RJ45 · 4× 10G/1G SFP+/SFP · 1× consola · capa 2 administrada por FortiGate',
    color: 'cyan', icono: 'fortiswitch'
  },
  {
    id: 'fs148-lic', categoria: 'Licencias', producto: 'FortiCare Premium · FortiSwitch-148F', cantidad: 3,
    sku: 'FC-10-148FN-247-02-12',
    descripcion: 'FortiSwitch-148F 1 Year FortiCare Premium Support',
    resumen: 'Soporte FortiCare Premium · 12 meses',
    specs: 'Soporte del fabricante para los 3 switches de acceso', color: 'cyan', icono: 'fortiguard'
  },
  {
    id: 'fs124', categoria: 'Acceso PoE', producto: 'FortiSwitch-124G-FPOE', cantidad: 1,
    sku: 'FS-124G-FPOE',
    descripcion: 'FortiSwitch-124G-FPOE',
    resumen: 'Acceso 24× 2.5G · PoE bt/at hasta 780 W · FortiLink',
    specs: '24× 2.5G/1G/100M RJ45 · 8× 802.3bt 90 W + 16× 802.3af/at 30 W · 6× 10G SFP+ · 780 W máx. PoE',
    color: 'amber', icono: 'fortiswitch'
  },
  {
    id: 'fs124-lic', categoria: 'Licencias', producto: 'FortiCare Premium · FortiSwitch-124G-FPOE', cantidad: 1,
    sku: 'FC-10-S24GF-247-02-12',
    descripcion: 'FortiSwitch-124G-FPOE 1 Year FortiCare Premium Support',
    resumen: 'Soporte FortiCare Premium · 12 meses',
    specs: 'Soporte del fabricante para el switch PoE', color: 'amber', icono: 'fortiguard'
  },
  {
    id: 'fs348', categoria: 'Núcleo', producto: 'FortiSwitch-348G', cantidad: 2,
    sku: 'FS-348G',
    descripcion: 'FortiSwitch-348G',
    resumen: 'Agregación L2/L3 · 48× multigigabit · 4× 10GE · MACsec',
    specs: '24× 1GE + 24× 2.5GE RJ45 · 4× 10GE SFP+ · capa 2/3 · MACsec',
    color: 'amber', icono: 'fortiswitch'
  },
  {
    id: 'fs348-lic', categoria: 'Licencias', producto: 'FortiCare Premium · FortiSwitch-348G', cantidad: 2,
    sku: 'FC-10-348GN-247-02-12',
    descripcion: 'FortiSwitch-348G 1 Year FortiCare Premium Support',
    resumen: 'Soporte FortiCare Premium · 12 meses',
    specs: 'Soporte del fabricante para los 2 switches de agregación', color: 'amber', icono: 'fortiguard'
  }
];

export const TOTALES = {
  lineas: BOM.length,
  unidades: BOM.reduce((n, x) => n + x.cantidad, 0),
  equiposActivos: 17,          // 2 FG + 9 AP + 3 FS-148F + 1 FS-124G-FPOE + 2 FS-348G
  puntosDeAcceso: 9,
  meses: 12
};

/* Servicios profesionales dimensionados (sin precio): se muestran aparte del BOM. */
export const SERVICIOS = {
  titulo: 'Configuración, aprovisionamiento y activación de toda la solución',
  horas: 40,
  resumen: 'Incluye instalación física, configuración lógica, pruebas, documentación y transferencia.',
  supuesto: 'La configuración se ejecuta sobre el BOM completo. Instalación física y lógica por producto.'
};

/* Cuatro niveles conceptuales. La torre es ilustrativa: no corresponde a planos ni
   al número real de pisos. El GLB fuente tiene seis módulos y el visor usa cuatro
   (NIVEL_01, NIVEL_02, NIVEL_05 y NIVEL_06) recompuestos como una nueva torre. */
export const PISOS = [
  {
    src: 'NIVEL_01', nombre: 'Núcleo técnico y acceso', corto: 'MDF', meta: 'Recepción · perímetro HA · núcleo 10G', tone: 'coral',
    texto: 'Planta baja y núcleo de comunicaciones. Dos FortiGate-120G forman el perímetro y dos FortiSwitch-348G concentran la agregación. Desde aquí se administra por FortiLink todo el acceso; la bandeja de servidores y el acceso del edificio se concentran en este nivel.',
    tags: ['2× FortiGate-120G', '2× FortiSwitch-348G', 'MDF · núcleo 10G']
  },
  {
    src: 'NIVEL_02', nombre: 'Administración y operaciones', corto: 'Piso 1', meta: 'FS-148F-A · 3× FortiAP-241K', tone: 'cyan',
    texto: 'Primer piso de usuarios. El FortiSwitch-148F-A entrega acceso cableado y un uplink 10G; tres FortiAP-241K dan cobertura Wi-Fi 7. Como este FS-148F no suministra PoE, cada AP requiere inyector GPI-145 o un switch PoE adicional: decisión de diseño pendiente.',
    tags: ['FS-148F-A', '3× FortiAP-241K', 'GPI-145 por validar']
  },
  {
    src: 'NIVEL_05', nombre: 'Creación y auditorio', corto: 'Piso 2', meta: 'FS-148F-B + FS-124G-FPOE · 3 AP', tone: 'amber',
    texto: 'El piso de la energía PoE. El FortiSwitch-148F-B atiende el acceso cableado y el FortiSwitch-124G-FPOE alimenta directamente los tres FortiAP-241K con PoE 802.3at. Esto funciona si los AP quedan dentro del alcance de cobre de 90 m desde este IDF; el estudio de radio lo confirma.',
    tags: ['FS-148F-B', 'FS-124G-FPOE', 'PoE 802.3at · 780 W máx.']
  },
  {
    src: 'NIVEL_06', nombre: 'Dirección y terraza', corto: 'Piso 3', meta: 'FS-148F-C · 3× FortiAP-241K', tone: 'cyan',
    texto: 'Último piso y terraza. El FortiSwitch-148F-C completa el acceso cableado y los tres FortiAP-241K dan Wi-Fi 7. Igual que en el piso 1, sin PoE local cada AP requiere inyector GPI-145 o un switch PoE adicional. La terraza suma un reto de cobertura y exposición a exterior que se valida en el diseño de radio.',
    tags: ['FS-148F-C', '3× FortiAP-241K', 'Terraza · cubierta exterior']
  }
];

/* Avisos de alcance que acompañan al demo (no son datos de marca). */
export const NOTAS = [
  'Maqueta conceptual e ilustrativa: los cuatro niveles no corresponden a planos reales ni al número final de pisos.',
  'HA entre los FortiGate, LAG de DAC y distribución de 3 AP por piso son supuestos de diseño para explicar el BOM.',
  'DAC, transceptores OM4, cableado Cat6A, inyectores GPI-145, racks, PDU y UPS no están en el BOM: son suministros por implementar.',
  'PoE 802.3at directo solo en el piso 2. Pisos 1 y 3 requieren inyector GPI-145 por AP o switch PoE adicional.',
  'El BOM es la versión v1.0 vigente de 12 meses. Las variantes parciales de otros proveedores no se muestran aquí.'
];
