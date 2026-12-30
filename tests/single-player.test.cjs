/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
require('./register-tsx.cjs');
const SinglePlayer = require('../app/components/single-player-card.tsx').default;

test('mostra il nome e il punteggio del giocatore', () => {
  const html = renderToStaticMarkup(React.createElement(SinglePlayer, { player: { name: 'Anna', score: 42 }, onClick() {}  }));
  assert.match(html, /Anna/);
  assert.match(html, />42<\/b>/);
});

test('la scheda mostra lo stato del turno anche quando il risultato è zero', () => {
  const round = { numbers: [], modifiers: [], doubled: false, frozen: false, bust: true, points: 0 };
  const html = renderToStaticMarkup(React.createElement(SinglePlayer, { player: { name: 'Anna', score: 50, round }, onClick() {} }));
  assert.match(html, /Sballato: 0/);
  assert.match(html, /width:25%/);
});
