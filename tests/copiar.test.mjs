// Prueba del plan B de copiar: portapapeles bloqueado (iframe) -> execCommand -> selección.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../app.js';

const copiar = globalThis.copiarConPlanB;

test('clipboard funciona: no usa el plan B', async () => {
  const llamadas = [];
  const r = await copiar('hola', {
    clipboard: { writeText: async (t) => { llamadas.push(t); } },
    execCopiar: () => { llamadas.push('exec'); return true; },
    seleccionar: () => llamadas.push('sel')
  });
  assert.equal(r, 'copiado');
  assert.deepEqual(llamadas, ['hola']);
});

test('clipboard rechaza (iframe): usa execCommand', async () => {
  const llamadas = [];
  const r = await copiar('hola', {
    clipboard: { writeText: () => Promise.reject(new Error('NotAllowedError')) },
    execCopiar: (t) => { llamadas.push('exec:' + t); return true; },
    seleccionar: () => llamadas.push('sel')
  });
  assert.equal(r, 'copiado');
  assert.deepEqual(llamadas, ['exec:hola']);
});

test('clipboard rechaza y execCommand devuelve false: selecciona el texto', async () => {
  const llamadas = [];
  const r = await copiar('hola', {
    clipboard: { writeText: () => Promise.reject(new Error('NotAllowedError')) },
    execCopiar: () => { llamadas.push('exec'); return false; },
    seleccionar: () => llamadas.push('sel')
  });
  assert.equal(r, 'seleccionado');
  assert.deepEqual(llamadas, ['exec', 'sel']);
});

test('sin clipboard y execCommand lanza: selecciona el texto', async () => {
  const llamadas = [];
  const r = await copiar('hola', {
    clipboard: undefined,
    execCopiar: () => { throw new Error('bloqueado'); },
    seleccionar: () => llamadas.push('sel')
  });
  assert.equal(r, 'seleccionado');
  assert.deepEqual(llamadas, ['sel']);
});

test('writeText lanza de forma síncrona: usa el plan B', async () => {
  const r = await copiar('hola', {
    clipboard: { writeText: () => { throw new Error('boom'); } },
    execCopiar: () => true,
    seleccionar: () => {}
  });
  assert.equal(r, 'copiado');
});
