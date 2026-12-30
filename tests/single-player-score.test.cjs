/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
require("./register-tsx.cjs");
const SinglePlayerScore =
  require("../app/components/single-player-score.tsx").default;

test("la selezione calcola numeri, modificatori e bonus Flip 7", () => {
  const originalUseState = React.useState;
  const states = [[], [], false, false, false, false];
  let hook = 0;
  const render = () => {
    hook = 0;
    return SinglePlayerScore({
      player: { name: "Anna", score: 99 },
      onSave() {},
    });
  };
  React.useState = () => {
    const index = hook++;
    return [
      states[index],
      (update) => {
        states[index] =
          typeof update === "function" ? update(states[index]) : update;
      },
    ];
  };
  try {
    let view = render();
    let children = view.props.children;
    assert.match(renderToStaticMarkup(view), /0 carte numero su 7/);
    for (let n = 0; n < 7; n++) {
      view = render();
      view.props.children[3].props.children[0][n].props.onClick();
    }
    view = render();
    children = view.props.children;
    assert.equal(children[3].props.children[0][7].props.disabled, true);
    children[3].props.children[1][0].props.onClick();
    render().props.children[3].props.children[2].props.children[1].props.onClick();
    view = render();
    const html = renderToStaticMarkup(view);
    assert.match(html, /Anna/);
    assert.match(html, /Flip 7! \+15 inclusi/);
    assert.match(html, /aria-label="Punti del turno"[^>]*>59<\/div>/);
    view.props.children[3].props.children[0][0].props.onClick();
    view = render();
    assert.match(renderToStaticMarkup(view), /6 carte numero su 7/);
    assert.equal(
      view.props.children[3].props.children[0][7].props.disabled,
      false,
    );
  } finally {
    React.useState = originalUseState;
  }
});

test("Freeze conserva i punti, Sballato li azzera e Annulla pulisce la selezione", () => {
  const originalUseState = React.useState;
  const states = [[], [], false, false, false, false];
  let hook = 0;
  let saved;
  const render = () => {
    hook = 0;
    return SinglePlayerScore({
      player: { name: "Anna", score: 0 },
      onSave: (value) => {
        saved = value;
      },
    });
  };
  React.useState = () => {
    const index = hook++;
    return [
      states[index],
      (update) => {
        states[index] =
          typeof update === "function" ? update(states[index]) : update;
      },
    ];
  };
  try {
    render().props.children[3].props.children[0][5].props.onClick();
    render().props.children[3].props.children[1][0].props.onClick();
    render().props.children[4].props.children[0].props.onClick();
    let view = render();
    assert.match(renderToStaticMarkup(view), /Congelato: punti al sicuro/);
    assert.match(renderToStaticMarkup(view), /Freeze!<\/strong>/);
    assert.match(
      renderToStaticMarkup(view),
      /aria-label="Punti del turno"[^>]*>7<\/div>/,
    );
    assert.equal(
      view.props.children[3].props.children[0][1].props.disabled,
      true,
    );
    assert.equal(view.props.children[4].props.children[1].props.disabled, true);
    view.props.children[4].props.children[2].props.onClick();
    assert.equal(saved.points, 7);
    assert.equal(saved.frozen, true);
    view.props.children[4].props.children[0].props.onClick();
    render().props.children[4].props.children[1].props.onClick();
    view = render();
    assert.match(
      renderToStaticMarkup(view),
      /aria-label="Punti del turno"[^>]*>0<\/div>/,
    );
    assert.match(renderToStaticMarkup(view), /Sballato/);
    view.props.children[4].props.children[2].props.onClick();
    assert.equal(saved.points, 0);
    assert.equal(saved.bust, true);
    view.props.children[4].props.children[3].props.onClick();
    view = render();
    assert.deepEqual(states, [[], [], false, false, false, false]);
    assert.match(renderToStaticMarkup(view), /0 carte numero su 7/);
    assert.equal(
      view.props.children[3].props.children[0][5].props["aria-pressed"],
      false,
    );
  } finally {
    React.useState = originalUseState;
  }
});

test("riaprire un turno ripristina le carte e il risultato salvati", () => {
  const player = {
    name: "Anna",
    score: 9,
    round: {
      numbers: [5],
      modifiers: [4],
      doubled: false,
      frozen: true,
      bust: false,
      points: 9,
    },
  };
  const html = renderToStaticMarkup(
    React.createElement(SinglePlayerScore, { player, onSave() {} }),
  );
  assert.match(html, /aria-label="Punti del turno"[^>]*>9<\/div>/);
  assert.match(html, /Congelato: punti al sicuro/);
  assert.match(html, /aria-pressed="true"[^>]*disabled[^>]*>\+4<\/button>/);
});

test("la griglia dispone carte e azioni nell’ordine richiesto", () => {
  const html = renderToStaticMarkup(
    React.createElement(SinglePlayerScore, {
      player: { name: "Anna", score: 0 },
      onSave() {},
    }),
  );
  const labels = [
    "Carta numero 12",
    ">+2</button>",
    ">+4</button>",
    ">+6</button>",
    ">+8</button>",
    ">+10</button>",
    ">×2</button>",
    "Freeze</button>",
    ">Sballato</button>",
    ">Segna punti</button>",
    ">Annulla</button>",
  ];
  let position = -1;
  for (const label of labels) {
    const next = html.indexOf(label, position + 1);
    assert.ok(next > position, `${label} non è nella posizione prevista`);
    position = next;
  }
  assert.match(html, /grid-cols-5/);
  assert.match(html, /col-span-2[^"]*">×2<\/button>/);
  assert.match(html, /grid-cols-6/);
  assert.match(html, /col-span-3 block w-full[^>]*>[\s\S]*?<\/svg>Annulla/);
  for (const icon of [
    "AcUnitIcon",
    "WarningAmberIcon",
    "CheckCircleIcon",
    "CancelIcon",
    "ArrowBackIcon",
  ])
    assert.match(
      html,
      new RegExp(`aria-hidden="true"[^>]*data-testid="${icon}"`),
    );
});

test("lo storico mantiene i numeri dei turni anche per un giocatore aggiunto dopo", () => {
  const player = {
    name: "Anna",
    score: 7,
    history: [null, 4],
    round: {
      numbers: [3],
      modifiers: [],
      doubled: false,
      frozen: false,
      bust: false,
      points: 3,
    },
  };
  const html = renderToStaticMarkup(
    React.createElement(SinglePlayerScore, { player, onSave() {} }),
  );
  assert.doesNotMatch(html, />Turno 1<\/td>/);
  assert.match(html, />Turno 2<\/td>/);
  assert.match(html, />Turno 3<\/td>/);
  assert.match(html, />7<\/td>/);
});

test("Indietro non salva le modifiche della selezione corrente", () => {
  const originalUseState = React.useState;
  const states = [[], [], false, false, false, false];
  let hook = 0;
  let back = false;
  let saved = false;
  const render = () => {
    hook = 0;
    return SinglePlayerScore({
      player: { name: "Anna", score: 10 },
      onBack: () => {
        back = true;
      },
      onSave: () => {
        saved = true;
      },
    });
  };
  React.useState = () => {
    const index = hook++;
    return [
      states[index],
      (update) => {
        states[index] =
          typeof update === "function" ? update(states[index]) : update;
      },
    ];
  };
  try {
    render().props.children[3].props.children[0][5].props.onClick();
    render().props.children[4].props.children[4].props.onClick();
    assert.equal(back, true);
    assert.equal(saved, false);
  } finally {
    React.useState = originalUseState;
  }
});

test("Annulla durante Freeze chiude anche l’animazione", () => {
  const originalUseState = React.useState;
  const states = [[], [], false, false, false, false];
  let hook = 0;
  const render = () => {
    hook = 0;
    return SinglePlayerScore({
      player: { name: "Anna", score: 0 },
      onSave() {},
      onBack() {},
    });
  };
  React.useState = () => {
    const index = hook++;
    return [
      states[index],
      (update) => {
        states[index] =
          typeof update === "function" ? update(states[index]) : update;
      },
    ];
  };
  try {
    render().props.children[4].props.children[0].props.onClick();
    assert.match(renderToStaticMarkup(render()), /Freeze!<\/strong>/);
    render().props.children[4].props.children[3].props.onClick();
    const html = renderToStaticMarkup(render());
    assert.doesNotMatch(html, /Freeze!<\/strong>/);
    assert.match(html, /0 carte numero su 7/);
  } finally {
    React.useState = originalUseState;
  }
});

test("il moltiplicatore non raddoppia i bonus e le carte si possono deselezionare", () => {
  const originalUseState = React.useState;
  const states = [[], [], false, false, false, false];
  let hook = 0;
  const render = () => {
    hook = 0;
    return SinglePlayerScore({
      player: { name: "Anna", score: 0 },
      onSave() {},
      onBack() {},
    });
  };
  React.useState = () => {
    const index = hook++;
    return [
      states[index],
      (update) => {
        states[index] =
          typeof update === "function" ? update(states[index]) : update;
      },
    ];
  };
  try {
    render().props.children[3].props.children[1][1].props.onClick();
    render().props.children[3].props.children[2].props.children[1].props.onClick();
    assert.match(
      renderToStaticMarkup(render()),
      /aria-label="Punti del turno"[^>]*>4<\/div>/,
    );
    render().props.children[3].props.children[0][3].props.onClick();
    assert.match(
      renderToStaticMarkup(render()),
      /aria-label="Punti del turno"[^>]*>10<\/div>/,
    );
    render().props.children[3].props.children[1][1].props.onClick();
    render().props.children[3].props.children[2].props.children[1].props.onClick();
    assert.match(
      renderToStaticMarkup(render()),
      /aria-label="Punti del turno"[^>]*>3<\/div>/,
    );
  } finally {
    React.useState = originalUseState;
  }
});
