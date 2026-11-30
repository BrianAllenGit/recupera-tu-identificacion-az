// Runs inside the Playwright Docker image (see docs/DEFINITION-OF-DONE.md). Playwright and axe are mounted read-only from /work.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('/work/node_modules/playwright');
const axeSrc = fs.readFileSync('/work/paper-out/axe.min.js', 'utf8');
const SITE = '/site', OUT = '/out';
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(SITE, path.normalize(p));
  if (!f.startsWith(SITE) || !fs.existsSync(f)) { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
(async () => {
  await new Promise(r => server.listen(8080, r));
  const browser = await chromium.launch();
  const base = 'http://127.0.0.1:8080/';
  let fail = 0; const report = [];
  const log = s => { console.log(s); report.push(s); };
  for (const lang of ['es', 'en']) {
    const url = base + (lang === 'en' ? '?lang=en' : '');
    for (const [w, h] of [[390, 844], [1280, 800]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage(); const errs = [];
      page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
      page.on('pageerror', e => errs.push(String(e)));
      page.on('request', r => { if (!r.url().startsWith(base)) errs.push('EXTERNAL REQUEST ' + r.url()); });
      await page.goto(url, { waitUntil: 'load' });
      await page.evaluate(axeSrc);
      const res = await page.evaluate(async () => await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } }));
      log(`axe ${lang} ${w}px: ${res.violations.length} violations, ${res.passes.length} rules passed, ${res.incomplete.length} incomplete, errors: ${errs.length}`);
      for (const v of res.violations) { fail++; log(`  VIOLATION ${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0].html.slice(0, 160)}`); }
      for (const v of res.incomplete) log(`  incomplete ${v.id}: ${v.nodes.length} node(s) ${v.nodes[0].html.slice(0, 100)}`);
      for (const e of errs) { fail++; log('  ERROR ' + e); }
      await page.screenshot({ path: `${OUT}/${lang}-${w}.png` });
      await page.screenshot({ path: `${OUT}/${lang}-${w}-full.png`, fullPage: true });
      await ctx.close();
    }
    for (const w of [320, 390, 768]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 800 } });
      const page = await ctx.newPage(); await page.goto(url, { waitUntil: 'load' });
      const r = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth; const bad = [];
        for (const el of document.querySelectorAll('body *')) {
          const b = el.getBoundingClientRect();
          if (b.width && (b.right > vw + 0.5 || b.left < -0.5) && !el.closest('.skip')) bad.push(el.tagName + '.' + el.className + ' right=' + Math.round(b.right));
        }
        const small = [...document.querySelectorAll('button,.btn')].filter(e => e.offsetParent && e.getBoundingClientRect().height < 44).length;
        return { vw, sw: document.documentElement.scrollWidth, bad: bad.slice(0, 5), nbad: bad.length, small };
      });
      const ok = r.sw <= r.vw && r.nbad === 0 && r.small === 0; if (!ok) fail++;
      log(`overflow ${lang} ${w}px: scrollWidth ${r.sw} vs ${r.vw}, past edge: ${r.nbad}, small tap targets: ${r.small} ${ok ? 'OK' : 'FAIL ' + r.bad.join(' | ')}`);
      await ctx.close();
    }
  }
  { // language toggle
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const page = await ctx.newPage();
    await page.goto(base); await page.click('#lang-en');
    const a = await page.evaluate(() => [document.documentElement.lang, location.search, document.title, getComputedStyle(document.querySelector('.wrap.es')).display]);
    await page.click('#lang-es');
    const b = await page.evaluate(() => [document.documentElement.lang, location.search]);
    const ok = a.join('|') === 'en|?lang=en|No ID in Arizona: which paper first, costs and free help|none' && b.join('|') === 'es|'; if (!ok) fail++;
    log(`language toggle: ${ok ? 'OK' : 'FAIL'} ${JSON.stringify(a)} ${JSON.stringify(b)}`);
    await ctx.close();
  }
  { // no JS
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false }); const page = await ctx.newPage();
    await page.goto(base); const vis = await page.locator('.wrap.en').isVisible(); if (!vis) fail++;
    log(`no JavaScript: English block visible = ${vis}`); await ctx.close();
  }
  { // og image and icons
    const ctx = await browser.newContext({ viewport: { width: 1200, height: 630 } }); const page = await ctx.newPage();
    await page.goto(base + 'tools/og.html'); await page.screenshot({ path: `${OUT}/og-image.png` });
    const svg = fs.readFileSync(SITE + '/favicon.svg', 'utf8');
    for (const [n, px] of [['favicon-32.png', 32], ['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
      const p = await ctx.newPage(); await p.setViewportSize({ width: px, height: px });
      await p.setContent(`<html><body style="margin:0;background:#1e3a8a">${svg.replace('<svg ', `<svg width="${px}" height="${px}" style="display:block" `)}</body></html>`);
      await p.screenshot({ path: `${OUT}/${n}` }); await p.close();
    }
    await ctx.close();
  }
  log(fail ? `RESULT: FAIL (${fail})` : 'RESULT: PASS');
  fs.writeFileSync(`${OUT}/audit-report.txt`, report.join('\n') + '\n');
  await browser.close(); server.close(); process.exit(fail ? 1 : 0);
})();
