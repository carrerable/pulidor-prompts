// Pruebas v3: quitar marcas ** y __ del resultado, y enlaces para abrir en ChatGPT / Claude.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../app.js';

test('quitarMarcas quita ** y __', () => {
  assert.equal(globalThis.quitarMarcas('**Objetivo:** x __y__'), 'Objetivo: x y');
});

test('quitarMarcas deja igual un texto sin marcas', () => {
  assert.equal(globalThis.quitarMarcas('Hola * mundo _ok_'), 'Hola * mundo _ok_');
});

test('enlacesIA codifica el texto en las dos URLs', () => {
  const e = globalThis.enlacesIA('a b&c');
  assert.equal(e.chatgpt, 'https://chatgpt.com/?q=a%20b%26c');
  assert.equal(e.claude, 'https://claude.ai/new?q=a%20b%26c');
});
