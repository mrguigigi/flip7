/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
require("./register-tsx.cjs");
const Home = require("../app/page.tsx").default;

test("la home mostra lo stato iniziale della partita", () => {
  const html = renderToStaticMarkup(React.createElement(Home));
  assert.match(html, /Flip7 Calculator/);
  assert.match(html, /Turno 1, si vince a 200/);
  assert.match(html, /Aggiungi i giocatori per iniziare/);
  assert.match(html, /aria-label="Nome giocatore"/);
});
