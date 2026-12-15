import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
const server = createServer((req, res) => {
  const name = req.url === '/' ? 'index.html' : req.url.slice(1);
  if (!['index.html', 'app.js', 'app.css'].includes(name))
    return res.writeHead(404).end();
  res.setHeader(
    'Content-Type',
    name.endsWith('js')
      ? 'text/javascript'
      : name.endsWith('css')
        ? 'text/css'
        : 'text/html',
  );
  res.end(readFileSync('docs/' + name));
});
server.listen(0, '127.0.0.1');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({
    viewport: { width: 1240, height: 900 },
  });
  const url = process.env.LIVE || 'http://127.0.0.1:' + server.address().port;
  page.setDefaultTimeout(4000);
  page.on('pageerror', (e) => console.error(e));
  const click = (name) =>
    page.getByRole('button', { name, exact: true }).click();
  await page.goto(url);
  await page.locator('canvas').waitFor();
  if (process.env.CAPTURE)
    await page.screenshot({ path: '../waynote.png', fullPage: true });
  for (const name of ['Dunes', 'Alpine', 'Coast']) await click(name);
  await page.setViewportSize({ width: 854, height: 854 });
  await page.waitForTimeout(400);
  const card = page.locator('canvas');
  const original = await card.boundingBox();
  const connect = await page
    .getByRole('button', { name: 'Connect your AI' })
    .boundingBox();
  const select = await page.locator('select').boundingBox();
  assert.equal(connect.width, 140);
  assert.equal(connect.height, select.height);
  assert.equal(connect.y, select.y);
  const style = page.getByLabel('Writing style');
  for (const tone of ['Poetic', 'Conversational']) {
    await style.selectOption(tone);
    if (process.env.CAPTURE) await page.locator('.ai > .actions').screenshot({ path: '../'+tone+'.png' });
  }
  if (process.env.CAPTURE) await page.screenshot({ path: '../square.png' });
  await card.click();
  await page.waitForTimeout(210);
  assert((await card.boundingBox()).y < original.y - 6);
  await page.waitForTimeout(430);
  assert.equal((await card.boundingBox()).y, original.y);
  await click('Zoom in');
  await page.waitForTimeout(85);
  const halfway = await card.boundingBox();
  assert(
    halfway.width > original.width && halfway.width < original.width * 1.1,
  );
  for (let i = 0; i < 4; i++) await click('Zoom in');
  await page.waitForTimeout(400);
  const large = await card.boundingBox();
  assert(
    Math.abs(large.x + large.width / 2 - original.x - original.width / 2) < 2,
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await card.press('Enter');
  assert.equal(await card.evaluate((el) => el.getAnimations().length), 0);
  await click('Zoom out');
  await click('Reset zoom');
  await click('Preview');
  await click('Close preview ×');
  const dl = page.waitForEvent('download');
  await click('Download PNG');
  const file = await dl;
  const png = readFileSync(await file.path());
  assert.equal(png.readUInt32BE(16), 1280);
  assert.equal(png.readUInt32BE(20), 960);
  if (process.env.CAPTURE) await file.saveAs('../card.png');
  assert.equal(file.suggestedFilename(), 'Waynote-Coast.png');
  for (const width of [820, 390, 320]) {
    await page.setViewportSize({ width, height: 850 });
    await page.waitForTimeout(200);
    if (width === 390 && process.env.CAPTURE)
      await page.screenshot({ path: '../waymobile.png', fullPage: true });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await page.setViewportSize({width:854,height:854});
  await click('Connect your AI');
  await page.getByText('How it works', { exact: true }).first().waitFor();
  for (const label of [/^Use your ChatGPT/, /^Add AI Wallet/, /^Add to Chrome$/, /^How it works$/]) {
    const target = page.getByText(label).first();
    assert.match(await target.evaluate(el => getComputedStyle(el).fontFamily), /^Manrope/);
  }
  if (process.env.CAPTURE) {
    await page.waitForTimeout(350);
    await page.screenshot({path:'../modal.png'});
  }
  await page.addInitScript(() => {
    window.aiwallet = {
      isAIWallet: true,
      host: 'extension',
      onLink: () => () => {},
      request: async (method, params, emit) => {
        if (method === 'status')
          return {
            connected: true,
            providerName: 'Test AI',
            model: 'test-model',
          };
        if (method === 'chat') {
          window.payload = JSON.stringify(params);
          const text = 'The ferry left without us.';
          emit?.({
            kind: 'start',
            providerName: 'Test AI',
            model: 'test-model',
          });
          emit?.({ kind: 'text', delta: text });
          return {
            message: { role: 'assistant', content: text },
            model: 'test-model',
            finishReason: 'stop',
          };
        }
        return {};
      },
    };
  });
  await page.reload();
  await page.locator('textarea').fill('Missed the ferry.');
  await click('Rewrite');
  await page.waitForTimeout(450);
  console.log(await page.locator('.ai').innerText());
  await click('Use this note');
  assert.equal(
    await page.locator('textarea').inputValue(),
    'The ferry left without us.',
  );
  assert(!(await page.evaluate(() => window.payload)).includes('Cinque Terre'));
  await click('Undo rewrite');
  assert.equal(
    await page.locator('textarea').inputValue(),
    'Missed the ferry.',
  );
  console.log('PASS');
} finally {
  await browser.close();
  server.close();
}
