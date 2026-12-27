import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { NestFactory } = require('@nestjs/core');
const { AppModule } = require('../dist/app.module.js');

let app;
let base;
before(async () => {
  app = await NestFactory.create(AppModule, { logger: false });
  await app.listen(0, '127.0.0.1');
  base = `http://127.0.0.1:${app.getHttpServer().address().port}`;
});
after(() => app.close());

const get = async (path) => {
  const res = await fetch(base + path);
  return { status: res.status, body: await res.text() };
};

for (const path of ['/', '/print-view']) {
  for (const [lang, text] of [
    ['it', 'ISTRUZIONE E FORMAZIONE'],
    ['en', 'EDUCATION AND TRAINING'],
  ]) {
    test(`${path} in ${lang}, senza chiavi non tradotte`, async () => {
      const { status, body } = await get(`${path}?lang=${lang}`);
      assert.equal(status, 200);
      assert.ok(body.includes(text));
      assert.doesNotMatch(body, />(it|en)\.[a-zA-Z_0-9]+(\.[a-z]+)*</);
    });
  }
}

test('print-view non riflette lang nella pagina', async () => {
  const { body } = await get('/print-view?lang=%22%3E%3Cscript%3Ex');
  assert.ok(!body.includes('"><script>x'));
});

test('file statici', async () => {
  for (const p of [
    '/css',
    '/customJS',
    '/jQuery',
    '/bootstrapJS',
    '/bootstrapCSS',
    '/image',
    '/marta',
    '/privacy.html',
  ])
    assert.equal((await get(p)).status, 200, p);
});

test('la generazione dei PDF non è raggiungibile via HTTP', async () => {
  // Le rotte sconosciute ricevono public/index.html, che è vuoto.
  for (const p of ['/internal/generate-pdf', '/download-pdf'])
    assert.equal((await get(p)).body, '', p);
});
