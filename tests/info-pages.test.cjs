/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
require("./register-tsx.cjs");
const Footer = require("../app/components/footer.tsx").default;
const InfoPage = require("../app/components/info-page.tsx").default;
const About = require("../app/about/page.tsx").default;
const TermsOfService = require("../app/terms-of-service/page.tsx").default;

test("il footer collega le pagine informative e mantiene i crediti", () => {
  const html = renderToStaticMarkup(React.createElement(Footer));
  assert.match(html, /href="\/about">About<\/a>/);
  assert.match(html, /href="\/terms-of-service">Terms of Service<\/a>/);
  assert.match(html, /Luigi Cuofano/);
  assert.match(html, /Francesco Vicidomini/);
});

test("la pagina informativa mostra titolo, contenuto e ritorno al segnapunti", () => {
  const html = renderToStaticMarkup(
    React.createElement(InfoPage, { title: "Titolo" }, "Contenuto"),
  );
  assert.match(html, /<h1[^>]*>Titolo<\/h1>/);
  assert.match(html, /Contenuto/);
  assert.match(html, /href="\/".*Torna al segnapunti/);
});

test("About presenta il progetto fan-made e open source con i link agli autori e al codice", () => {
  const html = renderToStaticMarkup(React.createElement(About));
  assert.match(html, /<h1[^>]*>About<\/h1>/);
  assert.match(html, /<strong>fan-made e open source<\/strong>/);
  assert.match(
    html,
    /<a href="https:\/\/github\.com\/mrguigigi\/">Luigi Cuofano<\/a>/,
  );
  assert.match(
    html,
    /<a href="https:\/\/www\.francescovicidomini\.dev\/">Francesco Vicidomini<\/a>/,
  );
  assert.match(html, /licenza MIT/);
  assert.match(html, /href="https:\/\/github.com\/mrguigigi\/flip7"/);
});

test("Terms of Service distingue i dati della partita dalle richieste tecniche", () => {
  const html = renderToStaticMarkup(React.createElement(TermsOfService));
  assert.match(html, /<h1[^>]*>Terms of Service<\/h1>/);
  assert.match(html, /non richiede dati sensibili/);
  assert.match(html, /solo nella memoria del browser/);
  assert.match(html, /ospitata su <a href="https:\/\/vercel\.com\/">Vercel<\/a>/);
  assert.match(html, /Non riceve, elabora o conserva i dati/);
  assert.match(html, /Google Fonts/);
});
