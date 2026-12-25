import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const server = createServer(async (req, res) => {
  try {
    const name = new URL(req.url, 'http://localhost').pathname;
    const file = resolve('dist', '.' + (name === '/' ? '/index.html' : name));
    if (!file.startsWith(resolve('dist') + '/')) throw Error();
    res.setHeader('Content-Type', ({ '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' })[extname(file)] || 'text/plain');
    res.end(await readFile(file));
  } catch {
    res.statusCode = 404; res.end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
const url = 'http://127.0.0.1:' + server.address().port;
try {
  browser = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  const context = await browser.newContext();
  await context.route('**/*', route => route.request().url().startsWith(url) ? route.continue() : route.abort());
  const page = await context.newPage();
  page.on('dialog', d => d.accept());
  await page.goto(url);
  const pass = page.getByRole('textbox', { name: 'Passagem', exact: true });
  const observation = page.locator('textarea').nth(2);
  await pass.fill('Referência sintética 1');
  await observation.fill('NOTA_PRIVADA_1');
  const second = await context.newPage();
  await second.goto(url);
  await page.evaluate(() => {
    window.releaseLock = null;
    navigator.locks.request('hermeneutica-v1', () => new Promise(resolve => { window.releaseLock = resolve; }));
  });
  await page.waitForFunction(() => !!window.releaseLock);
  await page.getByRole('button', { name: 'Salvar estudo' }).click();
  assert.equal(await page.evaluate(() => localStorage.getItem('hermeneutica-v1')), null, 'must not write while lock held');
  await page.evaluate(() => window.releaseLock());
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('hermeneutica-v1') || '[]').length === 1);
  const original = await page.evaluate(() => localStorage.getItem('hermeneutica-v1'));
  await second.getByRole('textbox', { name: 'Passagem', exact: true }).fill('Referência sintética 2');
  await second.locator('textarea').nth(2).fill('NOTA_PRIVADA_2');
  await second.getByRole('button', { name: 'Salvar estudo' }).click();
  await second.getByRole('alert').filter({ hasText: 'mudaram em outra aba' }).waitFor();
  assert.equal(await second.evaluate(() => localStorage.getItem('hermeneutica-v1')), original);
  await page.reload();
  await page.getByRole('button', { name: /Referência sintética 1/ }).click();
  assert.equal(await observation.inputValue(), 'NOTA_PRIVADA_1');
  const getDownload = async name => {
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name }).click()]);
    return readFile(await file.path(), 'utf8');
  };
  assert.equal(await getDownload('Exportar só referências exibidas'), 'Referência sintética 1\n');
  assert.match(await getDownload('Exportar Markdown'), /NOTA_PRIVADA_1/);
  const backup = await getDownload('Exportar backup JSON');
  assert.equal(backup, original);
  const input = page.getByLabel('Restaurar backup JSON');
  await input.setInputFiles({name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('[{}]')});
  await page.getByRole('alert').filter({ hasText: 'Backup inválido' }).waitFor();
  assert.equal(await page.evaluate(() => localStorage.getItem('hermeneutica-v1')), original);
  const backup2 = JSON.stringify([{...JSON.parse(backup)[0], passage:'Referência restaurada'}]);
  await input.setInputFiles({name:'backup.json', mimeType:'application/json', buffer:Buffer.from(backup2)});
  await page.waitForFunction(raw => localStorage.getItem('hermeneutica-v1') === raw, backup2);
  await page.reload();
  await page.getByRole('button', {name:/Referência restaurada/}).click();
  assert.equal(await observation.inputValue(), 'NOTA_PRIVADA_1');
  for (const width of [320,390,768,1440]) {
    await page.setViewportSize({width,height:800});
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'overflow '+width);
  }
  const times = [];
  for (let i=0;i<5;i++) {
    const start=performance.now();
    await page.reload();
    await page.getByRole('button',{name:/Referência restaurada/}).waitFor();
    times.push(performance.now()-start);
  }
  console.log('Browser E2E OK; reload median 5:',times.sort((a,b)=>a-b)[2].toFixed(2),'ms; four viewports');
  const noLocks = await browser.newContext();
  await noLocks.addInitScript(() => Object.defineProperty(navigator, 'locks', {value: undefined}));
  const unsupported = await noLocks.newPage();
  await unsupported.goto(url);
  await unsupported.getByRole('textbox', {name:'Passagem',exact:true}).fill('Sem bloqueio');
  await unsupported.locator('textarea').nth(2).fill('Nota sintética');
  await unsupported.getByRole('button',{name:'Salvar estudo'}).click();
  await unsupported.getByRole('alert').filter({hasText:'Web Locks'}).waitFor();
  assert.equal(await unsupported.evaluate(() => localStorage.getItem('hermeneutica-v1')), null);
  await noLocks.close();
  const examples = await browser.newContext();
  const example = await examples.newPage();
  await example.goto(url);
  await example.locator('summary').first().click();
  await example.getByRole('button',{name:'Usar exemplo'}).click();
  await example.getByRole('button',{name:'Carregar na ficha'}).click();
  assert.equal(await example.getByRole('textbox',{name:'Passagem',exact:true}).inputValue(),'João 15:1–8');
  await example.locator('textarea').last().fill('');
  await example.getByRole('button',{name:'Salvar estudo'}).click();
  await example.waitForFunction(() => JSON.parse(localStorage.getItem('hermeneutica-v1')||'[]').length===1);
  await example.getByRole('checkbox',{name:'Só fichas sem hipótese ou aplicação'}).check();
  await example.getByRole('searchbox').fill('joao');
  await example.getByLabel('Filtrar gênero literário').selectOption('Evangelho');
  await example.getByRole('button',{name:/João 15:1–8 · Evangelho/}).waitFor();
  await example.getByRole('searchbox').fill('inexistente');
  assert.equal(await example.getByRole('button',{name:'Exportar só referências exibidas'}).isDisabled(),true);
  await examples.close();
  await context.close();
} finally {
  await browser?.close();
  server.close();
}
