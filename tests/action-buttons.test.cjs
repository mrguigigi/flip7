/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { renderToStaticMarkup } = require("react-dom/server");
require("./register-tsx.cjs");

for (const [file, label, icon] of [
  ["reset-scores-button", "Azzera punti", "RestartAltIcon"],
  ["clear-players-button", "Cancella tutto", "DeleteIcon"],
  ["cancel-button", "Annulla", "CancelIcon"],
]) {
  test(`${label} mostra il pulsante e chiama la sua azione`, () => {
    const Component = require(`../app/components/${file}.tsx`).default;
    let clicked = false;
    const button = Component({
      onClick: () => {
        clicked = true;
      },
    });
    const html = renderToStaticMarkup(button);
    assert.match(html, new RegExp(label));
    assert.match(
      html,
      new RegExp(`aria-hidden="true"[^>]*data-testid="${icon}"`),
    );
    assert.equal(button.props.type, "button");
    button.props.onClick();
    assert.equal(clicked, true);
  });
}
