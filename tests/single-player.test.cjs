/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
require("./register-tsx.cjs");
const SinglePlayer =
  require("../app/components/single-player-card.tsx").default;

test("mostra il nome e il punteggio del giocatore", () => {
  const html = renderToStaticMarkup(
    React.createElement(SinglePlayer, {
      player: { name: "Anna", score: 42 },
      onClick() {},
    }),
  );
  assert.match(html, /Anna/);
  assert.match(html, />42<\/b>/);
});

test("la scheda mostra lo stato del turno anche quando il risultato è zero", () => {
  const round = {
    numbers: [],
    modifiers: [],
    doubled: false,
    frozen: false,
    bust: true,
    points: 0,
  };
  const html = renderToStaticMarkup(
    React.createElement(SinglePlayer, {
      player: { name: "Anna", score: 50, round },
      onClick() {},
    }),
  );
  assert.match(html, /Sballato: 0/);
  assert.match(html, /width:25%/);
});

function renderCard(t) {
  let draft = null;
  t.mock.method(React, "useState", () => [
    draft,
    (value) => {
      draft = value;
    },
  ]);
  const props = {
    player: { id: 1, name: "Anna", score: 42 },
    onClick: t.mock.fn(),
    onRename: t.mock.fn(),
    onRemove: t.mock.fn(),
  };
  const header = () => SinglePlayer(props).props.children[0];
  const control = (label) =>
    header().props.children.find(
      (child) => child.props["aria-label"] === label,
    );
  return { ...props, header, control };
}

test("matita e croce sono pulsanti separati dal punteggio", (t) => {
  const { header, control, onClick, onRemove } = renderCard(t);
  const html = renderToStaticMarkup(header());
  assert.match(
    html,
    /aria-label="Modifica nome di Anna"[^>]*>.*data-testid="EditIcon"/,
  );
  assert.match(
    html,
    /aria-label="Rimuovi Anna"[^>]*>.*data-testid="CloseIcon"/,
  );
  control("Rimuovi Anna").props.onClick();
  assert.equal(onRemove.mock.callCount(), 1);
  assert.equal(onClick.mock.callCount(), 0);
  header().props.children[0].props.onClick();
  assert.equal(onClick.mock.callCount(), 1);
});

test("la matita apre il nome corrente e salva solo un nome valido senza spazi esterni", (t) => {
  const { header, control, onClick, onRename, onRemove } = renderCard(t);
  control("Modifica nome di Anna").props.onClick();
  const input = control("Nuovo nome di Anna");
  assert.equal(input.props.value, "Anna");
  assert.equal(input.props.maxLength, 20);
  input.props.onChange({ target: { value: "   " } });
  assert.equal(control("Salva nome").props.disabled, true);
  header().props.onSubmit({ preventDefault() {} });
  assert.equal(onRename.mock.callCount(), 0);
  input.props.onChange({ target: { value: "  Sara  " } });
  header().props.onSubmit({ preventDefault() {} });
  assert.deepEqual(onRename.mock.calls[0].arguments, ["Sara"]);
  assert.ok(control("Modifica nome di Anna"));
  assert.equal(onClick.mock.callCount(), 0);
  assert.equal(onRemove.mock.callCount(), 0);
});

test("Annulla ed Escape scartano la modifica senza rimuovere il giocatore", (t) => {
  const { header, control, onRename, onRemove } = renderCard(t);
  control("Modifica nome di Anna").props.onClick();
  control("Nuovo nome di Anna").props.onChange({ target: { value: "Sara" } });
  control("Annulla modifica").props.onClick();
  control("Modifica nome di Anna").props.onClick();
  assert.equal(control("Nuovo nome di Anna").props.value, "Anna");
  header().props.onKeyDown({ key: "Escape" });
  assert.ok(control("Modifica nome di Anna"));
  assert.equal(onRename.mock.callCount(), 0);
  assert.equal(onRemove.mock.callCount(), 0);
});
