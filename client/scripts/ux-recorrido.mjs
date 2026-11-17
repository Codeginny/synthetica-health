// Recorrido del caso UX: capturas crudas de página completa (escritorio claro/oscuro y mobile).
// Uso: con `next dev` en modo demo en BASE_URL, `node scripts/ux-recorrido.mjs <carpeta-salida>`.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://localhost:3020';
const OUT = process.argv[2] ?? '../ux-caso/capturas/crudas';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();

async function login(page) {
  await page.goto(`${BASE}/login`);
  await page.waitForLoadState('networkidle');
  await page.getByLabel('Email').fill('demo@synthetica.health');
  await page.getByLabel('Contraseña').fill('demo1234');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await page.waitForURL(/dashboard/);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);
}

for (const [nombre, viewport, colorScheme] of [
  ['escritorio-claro', { width: 1440, height: 900 }, 'light'],
  ['escritorio-oscuro', { width: 1440, height: 900 }, 'dark'],
  ['mobile-claro', { width: 390, height: 844 }, 'light'],
]) {
  const page = await browser.newPage({ viewport, colorScheme });
  await page.goto(BASE);
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: join(OUT, `${nombre}-inicio.png`), fullPage: true });
  await page.goto(`${BASE}/login`);
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: join(OUT, `${nombre}-login.png`), fullPage: true });
  await login(page);
  await page.screenshot({ path: join(OUT, `${nombre}-dashboard.png`), fullPage: true });
  await page.getByRole('button', { name: /Asistente analítico/ }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: join(OUT, `${nombre}-asistente.png`) });
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /Importar/ }).first().click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: join(OUT, `${nombre}-importar.png`) });
  await page.goto(`${BASE}/no-existe`);
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: join(OUT, `${nombre}-404.png`) });
  await page.close();
  console.log('ok', nombre);
}
await browser.close();
