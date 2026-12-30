/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { renderToStaticMarkup } = require("react-dom/server");
require("./register-tsx.cjs");
const FreezeAnimation =
  require("../app/components/freeze-animation.tsx").default;
const WinnerAnimation =
  require("../app/components/winner-animation.tsx").default;

test("l’effetto Freeze si conclude solo al termine della propria animazione", () => {
  let completed = 0;
  const view = FreezeAnimation({
    name: "Anna",
    onComplete: () => {
      completed++;
    },
  });
  const html = renderToStaticMarkup(view);
  assert.match(html, /Freeze!/);
  assert.match(html, /Anna/);
  assert.equal((html.match(/freeze-flake/g) || []).length, 30);
  const target = {};
  view.props.onAnimationEnd({ target: {}, currentTarget: target });
  assert.equal(completed, 0);
  view.props.onAnimationEnd({ target, currentTarget: target });
  assert.equal(completed, 1);
});

test("la celebrazione mostra il vincitore e permette di vedere la classifica", () => {
  let closed = false;
  const view = WinnerAnimation({
    name: "Anna",
    points: 210,
    onClose: () => {
      closed = true;
    },
  });
  const html = renderToStaticMarkup(view);
  assert.match(html, /Anna/);
  assert.match(html, /210 punti/);
  assert.equal((html.match(/winner-confetti/g) || []).length, 70);
  const button = view.props.children[1].props.children.find(
    (child) => child.type === "button",
  );
  button.props.onClick();
  assert.equal(closed, true);
});
