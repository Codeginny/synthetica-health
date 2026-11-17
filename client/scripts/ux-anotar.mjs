// Capturas anotadas del caso UX/UI: un recorte con zoom de una sola zona de la pantalla real,
// agrandado, con etiquetas grandes numeradas en una columna a la derecha (celestes = algo que
// funciona, ámbar = algo para mejorar) y una flecha curva hacia cada punto.
// Uso: versión anterior en ANTES_URL y versión nueva en BASE_URL (modo demo),
// `node scripts/ux-anotar.mjs <carpeta-salida> [nombre]`.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const NUEVA = process.env.BASE_URL ?? 'http://localhost:3020';
const ANTES = process.env.ANTES_URL ?? 'http://localhost:3021';
const OUT = process.argv[2] ?? '../ux-caso/capturas/anotadas';
const SOLO = process.argv[3];
mkdirSync(OUT, { recursive: true });

// A 1100 px de ancho el tablero sigue en 4 columnas, pero cada tarjeta es más angosta:
// los recortes quedan chicos y se pueden agrandar sin perder nitidez.
const ESCRITORIO = { width: 1100, height: 900 };
const MOBILE = { width: 390, height: 700 };
const FAB = 'button:has-text("Asistente analítico")';
const TABLA = 'table:has(th:text-is("Paciente"))';
const card = (metrica) => ({ s: `article:has([data-testid="metric-${metrica}"])` });

async function login(page, base) {
  await page.goto(`${base}/login`);
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await page.waitForURL(/dashboard/);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);
}

// zona: elementos que tiene que abarcar el recorte (+ margen); `ancho` lo limita desde la izquierda.
// notas: s = selector CSS | t = texto (parcial salvo `exacto`); n = índice (-1 = último);
// en = punto de la flecha (derecha por defecto, 'arriba', 'abajo' o 'centro'); alerta = para mejorar (ámbar).
const CAPTURAS = [
  {
    nombre: 'z01-portada', base: NUEVA, ruta: '/', viewport: MOBILE,
    zona: [{ s: 'h1' }, { t: 'Fuente:' }, { s: 'main a[href="/login"]' }], margen: 16, extraAbajo: 14,
    notas: [
      { s: 'h1', label: 'Arranca hablando de tiempo y de dinero, que es lo que le importa a una clínica' },
      { t: 'Fuente:', label: 'El dato tiene fuente: si voy a pedir que confíen en mis números, empiezo por los míos' },
      { s: 'main a[href="/login"]', en: 'abajo', label: 'Un solo botón fuerte: no hago elegir entre cinco caminos' },
    ],
  },
  {
    nombre: 'z02-login', base: NUEVA, ruta: '/login',
    zona: [{ s: 'main form' }, { t: '¿Qué es Synthetica' }], margen: 28, extraArriba: 130,
    notas: [
      { t: 'Modo demo', label: 'Los datos de prueba están a la vista: nadie tiene que adivinarlos' },
      { s: 'button[type=submit]', label: 'Ya viene todo completo: probar cuesta un clic' },
      { t: '¿Qué es Synthetica', label: 'Si llegaste por un link suelto, podés volver a ver qué es' },
    ],
  },
  {
    nombre: 'z03-numeros-antes', base: ANTES, login: true, viewport: MOBILE, ocultar: [FAB],
    zona: [card('Ausentismo'), card('Ingresos estimados')], margen: 16,
    notas: [
      { s: '[data-testid="metric-Ausentismo"]', label: '«12.3%» con punto…', alerta: true },
      { s: '[data-testid="metric-Ingresos estimados"]', label: '…y «$9,9 M» con coma, en la misma pantalla', alerta: true },
      { t: 'perdidos por faltas', label: 'El dinero perdido, que es lo primero que quiere ver la dirección, quedó en letra chica', alerta: true },
    ],
  },
  {
    nombre: 'z04-especialidad-antes', base: ANTES, login: true,
    zona: [{ t: 'Cancelaciones por especialidad', exacto: true }, { s: 'figure[role=img]', n: 1 }], margen: 24, extraAbajo: 40,
    notas: [
      { s: 'figure[role=img]', n: 1, en: 'arriba', label: 'Las barras de turnos son tan altas que las cancelaciones casi no se ven', alerta: true },
      { t: 'Cancelados', exacto: true, n: 1, en: 'abajo', label: 'Acá «Cancelados» es violeta; en el gráfico de al lado era rosa', alerta: true },
      { s: FAB, label: 'Y el botón del asistente se monta sobre la leyenda', alerta: true },
    ],
  },
  {
    nombre: 'z05-recomendacion', base: NUEVA, login: true, ocultar: [FAB],
    zona: [{ s: '[data-testid="insight-franja"]' }], margen: 16,
    notas: [
      { s: '[data-testid="insight-franja"] span.rounded-control', label: 'La cifra clave salta a la vista, aunque no leas el resto' },
      { s: '[data-testid="insight-franja"] p', label: 'Habla de vos y dice qué hacer, no sólo qué pasó' },
      { s: '[data-testid="insight-franja"] summary', en: 'abajo', label: 'Y si no te convence, te muestra la cuenta' },
    ],
  },
  {
    nombre: 'z06-mapa-calor', base: NUEVA, login: true, ocultar: [FAB],
    zona: [{ t: '% de faltas por día y franja' }, { s: 'table:has(caption)' }], margen: 20,
    notas: [
      { t: '23,3%', exacto: true, n: -1, en: 'abajo', label: 'Los lunes, a la mañana y a la tarde, son lo peor de la semana, y se ve enseguida' },
      { t: '9,3%', exacto: true, n: -1, label: 'Cada celda dice su número: el color ayuda, pero no hay que adivinar' },
    ],
  },
  {
    nombre: 'z07-tabla-antes', base: ANTES, login: true, ocultar: [FAB],
    zona: [{ t: '200 resultados' }, { s: `${TABLA} tbody tr`, n: 1 }], margen: 20, extraArriba: 30, ancho: 330,
    notas: [{ t: '200 resultados', label: 'Dice 200, la tabla muestra 15… y en el período había 350 turnos', alerta: true }],
  },
  {
    nombre: 'z08-asistente-antes', base: ANTES, login: true, clip: { x: 716, y: 0, width: 384, height: 360 },
    accion: (page) => page.locator(FAB).click(),
    notas: [
      { t: 'Pregunta en lenguaje natural', label: 'Acá se me coló el «tú»: «Pregunta», «Muéstrame». El resto del producto habla de vos', alerta: true },
      { t: '¿Cuál es la especialidad con más cancelaciones', label: 'Preguntas listas para tocar: no hace falta saber qué preguntar' },
    ],
  },
  {
    nombre: 'z09-importar', base: NUEVA, login: true, viewport: { width: 390, height: 1500 },
    accion: (page) => page.getByRole('button', { name: /Importar/ }).first().click(),
    zona: [{ t: 'Probá Synthetica con tus datos' }, { t: 'precio', exacto: true }, { t: 'Descargar plantilla' }, { t: '¿Obligatoria?' }], margen: 18,
    notas: [
      { t: 'Se procesa en tu navegador', label: 'Tu archivo no sale de tu computadora, y te lo digo de entrada' },
      { t: 'Descargar plantilla', label: 'Bajás la plantilla y no hay forma de equivocarte' },
      { t: '¿Obligatoria?', label: 'Antes de pedirte nada, te muestra qué columnas necesita y cuáles son obligatorias' },
    ],
  },
  {
    nombre: 'z10-mobile-antes', base: ANTES, login: true, viewport: { width: 390, height: 844 }, clip: { x: 0, y: 190, width: 390, height: 654 },
    notas: [
      { t: 'Estás viendo', label: 'El aviso se parte en columnas raras', alerta: true },
      { s: 'form[role=search]', label: 'Los filtros ocupan toda la pantalla: no se ve ni un número', alerta: true },
      { s: FAB, label: 'Y cuando por fin aparece el primer número, el botón del asistente lo tapa', alerta: true },
    ],
  },
  {
    nombre: 'z11-mobile-tabla-antes', base: ANTES, login: true, viewport: MOBILE, ocultar: [FAB],
    zona: [{ t: '200 resultados' }, { s: `${TABLA} tbody tr`, n: 2 }], margen: 16, extraArriba: 30, ancho: 390,
    notas: [
      { s: `${TABLA} tbody td`, n: 3, label: 'Las fechas se parten en dos líneas y el profesional queda cortado: hay que deslizar de costado', alerta: true },
    ],
  },
  {
    nombre: 'z12-numeros-despues', base: NUEVA, login: true, viewport: MOBILE, ocultar: [FAB],
    zona: [card('Ausentismo'), card('Facturación perdida')], margen: 16,
    notas: [
      { s: '[data-testid="metric-Ausentismo"]', label: '«12,3%»: ahora con coma, igual que los montos en pesos' },
      { s: card('Facturación perdida').s, en: 'abajo', label: 'El dinero perdido ahora tiene su propia tarjeta, con letra grande' },
    ],
  },
  {
    nombre: 'z13-orden-despues', base: NUEVA, login: true, ocultar: [FAB],
    zona: [card('Turnos'), { t: 'Recomendaciones de negocio', exacto: true }], margen: 16, extraAbajo: 30, ancho: 340,
    notas: [
      { t: 'completados ·', label: 'Debajo del total, cuántos se atendieron y cuántos faltan' },
      { t: 'Recomendaciones de negocio', exacto: true, label: 'Y justo abajo, qué hacer. Antes había que pasar dos gráficos para llegar' },
    ],
  },
  {
    nombre: 'z14-especialidad-despues', base: NUEVA, login: true, ocultar: [FAB],
    zona: [{ t: 'Cancelaciones por especialidad', exacto: true }, { s: 'figure[role=img]', n: 1 }], margen: 24,
    notas: [
      { s: '.recharts-label-list text', n: 0, label: 'Ahora compara porcentajes: la especialidad que más falla queda arriba' },
      { s: '.recharts-reference-line', en: 'centro', label: 'La línea punteada es el promedio de la clínica: lo que está a la derecha, preocupa' },
      { s: '.recharts-bar-rectangle', n: 2, en: 'abajo', label: 'Rosa, el mismo color de «Cancelado» en todo el producto' },
    ],
  },
  {
    nombre: 'z15-mobile-despues', base: NUEVA, login: true, viewport: { width: 390, height: 844 }, clip: { x: 0, y: 190, width: 390, height: 654 },
    notas: [
      { t: 'Estás viendo', label: 'El aviso, en un solo párrafo' },
      { t: 'Filtros', exacto: true, label: 'Filtros plegados, con un resumen de lo que está activo' },
      { s: '[data-testid="metric-Ausentismo"]', label: 'Los cuatro números entran sin hacer scroll' },
      { s: FAB, label: 'El asistente queda como un ícono, a mano del pulgar' },
    ],
  },
  {
    nombre: 'z16-mobile-tabla-despues', base: NUEVA, login: true, viewport: MOBILE, ocultar: [FAB],
    zona: [{ t: 'más recientes de' }, { s: 'ul[aria-label="Turnos"] li', n: 2 }], margen: 16, extraArriba: 30,
    notas: [
      { t: 'más recientes de', en: 'abajo', label: 'Te dice cuántos ves y de cuántos' },
      { s: 'ul[aria-label="Turnos"] li', n: 0, label: 'Cada turno es una tarjeta: quién, cuándo, con quién y cómo está' },
    ],
  },
  {
    nombre: 'z17-404-antes', base: ANTES, ruta: '/no-existe',
    zona: [{ t: 'Página no encontrada' }, { t: 'Volver al dashboard' }], margen: 40,
    notas: [{ t: 'Página no encontrada', label: 'Un título y un link: no dice qué pasó ni qué hacer', alerta: true }],
  },
  {
    nombre: 'z18-404-despues', base: NUEVA, ruta: '/no-existe',
    zona: [{ s: 'main section' }], margen: 20,
    notas: [
      { s: 'h1', label: 'Dice qué pasó, sin tecnicismos' },
      { t: 'no se perdieron', label: 'Y tranquiliza: no se perdió nada' },
      { t: '¿Qué es Synthetica?', label: 'Dos salidas: seguir trabajando o ver qué es el producto' },
    ],
  },
  {
    nombre: 'z19-oscuro', base: NUEVA, login: true, viewport: MOBILE, colorScheme: 'dark', ocultar: [FAB],
    zona: [card('Ausentismo'), card('Facturación perdida')], margen: 16,
    notas: [{ s: '[data-testid="metric-Ingresos estimados"]', label: 'En modo oscuro se lee igual de bien: mismos colores y buen contraste' }],
  },
];

function locator(page, nota) {
  const loc = nota.s ? page.locator(nota.s) : page.getByText(nota.t, { exact: Boolean(nota.exacto) });
  return nota.n === -1 ? loc.last() : loc.nth(nota.n ?? 0);
}

async function rect(page, nota) {
  const handle = await locator(page, nota).elementHandle({ timeout: 4000 }).catch(() => null);
  if (!handle) return null;
  return handle.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
  });
}

const ANCHO_IMAGEN = 620;
const ANCHO_ETIQUETA = 360;

async function componer(browser, png, clip, notas, file) {
  const k = Math.min(1.6, ANCHO_IMAGEN / clip.width);
  const pad = 40;
  const imgW = clip.width * k;
  const imgH = clip.height * k;
  const lx = pad + imgW + 70;
  const W = Math.ceil(lx + ANCHO_ETIQUETA + pad);
  const pts = notas.map((n, i) => {
    const cx = n.x - clip.x;
    const cy = n.y - clip.y;
    let tx = cx + n.w + 8;
    let ty = cy + n.h / 2;
    if (n.en === 'arriba') [tx, ty] = [cx + n.w / 2, cy - 8];
    if (n.en === 'abajo') [tx, ty] = [cx + n.w / 2, cy + n.h + 8];
    if (n.en === 'centro') [tx, ty] = [cx + n.w / 2, cy + n.h / 2];
    tx = pad + Math.max(4, Math.min(clip.width - 4, tx)) * k;
    ty = pad + Math.max(4, Math.min(clip.height - 4, ty)) * k;
    return { label: n.label, color: n.alerta ? '#F59E0B' : '#0EA5E9', tx, ty };
  });
  // Numeradas de arriba hacia abajo, en el orden en que se leen.
  pts.sort((a, b) => a.ty - b.ty).forEach((p, i) => (p.i = i + 1));
  console.log(pts.map((p) => `    ${p.i}. ${p.label}`).join('\n'));
  const page = await browser.newPage({ viewport: { width: W, height: 400 }, deviceScaleFactor: 2 });
  await page.setContent(`<!doctype html><html><head><style>
    body{margin:0;width:${W}px;background:linear-gradient(135deg,#F5F3FF,#E0F2FE);font-family:Inter,system-ui,sans-serif;position:relative}
    img{position:absolute;left:${pad}px;top:${pad}px;width:${imgW}px;border-radius:18px;box-shadow:0 20px 50px rgba(76,29,149,.25),0 0 0 1px rgba(14,165,233,.25)}
    .tag{position:absolute;left:${lx}px;width:${ANCHO_ETIQUETA}px;box-sizing:border-box;display:flex;align-items:flex-start;gap:12px;padding:14px 18px;border-radius:20px;color:#fff;font-weight:600;font-size:22px;line-height:1.3;box-shadow:0 8px 20px rgba(15,23,42,.18)}
    .n{flex:none;width:32px;height:32px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:18px;font-weight:800}
    svg{position:absolute;left:0;top:0;overflow:visible}
  </style></head><body>
    <img src="data:image/png;base64,${png.toString('base64')}" />
    ${pts.map((p) => `<div class="tag" style="background:${p.color}"><span class="n" style="color:${p.color}">${p.i}</span><span>${p.label}</span></div>`).join('')}
    <svg id="flechas"></svg>
  </body></html>`);
  // Etiquetas apiladas a la altura de su punto, sin superponerse (con su alto real).
  await page.evaluate(({ pts, pad, imgH, lx }) => {
    const tags = [...document.querySelectorAll('.tag')];
    const orden = pts.map((p, i) => ({ ...p, el: tags[i] })).sort((a, b) => a.ty - b.ty);
    let piso = pad;
    for (const p of orden) {
      const h = p.el.offsetHeight;
      p.top = Math.max(piso, p.ty - h / 2);
      p.el.style.top = `${p.top}px`;
      p.sy = p.top + Math.min(h / 2, 30);
      piso = p.top + h + 16;
    }
    const H = Math.ceil(Math.max(pad * 2 + imgH, piso + pad - 16));
    document.body.style.height = `${H}px`;
    const svg = document.getElementById('flechas');
    svg.setAttribute('width', document.body.offsetWidth);
    svg.setAttribute('height', H);
    svg.innerHTML = orden.map((p) => {
      const sx = lx - 4;
      const mx = (sx + p.tx) / 2;
      return `<path d="M${sx},${p.sy} C${mx},${p.sy} ${mx},${p.ty} ${p.tx},${p.ty}" stroke="${p.color}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="${p.tx}" cy="${p.ty}" r="9" fill="${p.color}" stroke="#fff" stroke-width="3"/>`;
    }).join('');
  }, { pts, pad, imgH, lx });
  const alto = await page.evaluate(() => document.body.offsetHeight);
  await page.setViewportSize({ width: W, height: alto });
  await page.screenshot({ path: file });
  await page.close();
}

const browser = await chromium.launch();
for (const cap of CAPTURAS) {
  if (SOLO && cap.nombre !== SOLO) continue;
  const page = await browser.newPage({ viewport: cap.viewport ?? ESCRITORIO, deviceScaleFactor: 2, colorScheme: cap.colorScheme ?? 'light' });
  if (cap.login) await login(page, cap.base);
  if (cap.ruta) {
    await page.goto(cap.base + cap.ruta);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(800);
  }
  const tema = page.getByRole('button', { name: 'Modo oscuro' });
  if (cap.colorScheme === 'dark' && (await tema.count()) && (await tema.getAttribute('aria-pressed')) !== 'true') await tema.click();
  if (cap.accion) {
    await cap.accion(page);
    await page.waitForTimeout(900);
  }
  for (const s of cap.ocultar ?? []) await page.locator(s).evaluateAll((els) => els.forEach((el) => (el.style.visibility = 'hidden')));
  // Los gráficos terminan de medirse un rato después de cargar.
  await page.waitForTimeout(1200);
  await page.evaluate(() => scrollTo(0, 0));
  let clip = cap.clip;
  if (cap.zona) {
    const rs = [];
    for (const z of cap.zona) {
      const r = await rect(page, z);
      if (!r) throw new Error(`${cap.nombre}: no encontré la zona ${z.s ?? z.t}`);
      rs.push(r);
    }
    const m = cap.margen ?? 16;
    const x = Math.min(...rs.map((r) => r.x)) - m;
    const y = Math.min(...rs.map((r) => r.y)) - m - (cap.extraArriba ?? 0);
    const x2 = Math.max(...rs.map((r) => r.x + r.w)) + m;
    const y2 = Math.max(...rs.map((r) => r.y + r.h)) + m + (cap.extraAbajo ?? 0);
    clip = { x: Math.max(0, x), y: Math.max(0, y), width: Math.min(cap.ancho ?? Infinity, x2 - x), height: y2 - y };
  }
  clip = { x: Math.round(clip.x), y: Math.round(clip.y), width: Math.round(clip.width), height: Math.round(clip.height) };
  const notas = [];
  for (const n of cap.notas) {
    const r = await rect(page, n);
    if (r) notas.push({ ...n, ...r });
    else console.warn('  sin elemento:', cap.nombre, n.label);
  }
  const png = await page.screenshot({ clip, fullPage: true });
  await componer(browser, png, clip, notas, join(OUT, `${cap.nombre}.png`));
  console.log('ok', cap.nombre, `${notas.length}/${cap.notas.length}`, `${clip.width}×${clip.height}`);
  await page.close();
}
await browser.close();
