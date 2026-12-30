/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
require("./register-tsx.cjs");
const PlayerForm = require("../app/components/player-form.tsx").default;

test("la form consente di inserire un giocatore nello stato iniziale", () => {
  const html = renderToStaticMarkup(React.createElement(PlayerForm));
  assert.match(html, /<form\b/);
  assert.match(html, /id="player-name"/);
  assert.doesNotMatch(
    html,
    /<input\b[^>]*\sname=/,
    "il browser non deve inviare il nome se JavaScript è disattivato",
  );
  assert.match(html, /maxLength="20"/);
  assert.match(html, /aria-label="Nome giocatore"/);
  assert.match(html, />Aggiungi<\/button>/);
  assert.match(html, /aria-hidden="true"[^>]*data-testid="PersonAddIcon"/);
  assert.doesNotMatch(html, /\sdisabled(?:=|[\s>])/);
  assert.doesNotMatch(html, /Nuova partita/);
});

test("aggiungere un nome mostra il giocatore e il pulsante Nuova partita", () => {
  const originalUseState = React.useState;
  const originalInput = global.HTMLInputElement;
  let players = [];
  try {
    global.HTMLInputElement = class {
      constructor(value) {
        this.value = value;
      }
    };
    React.useState = (initial) =>
      Array.isArray(initial)
        ? [
            players,
            (update) => {
              players = update(players);
            },
          ]
        : [initial, () => {}];
    const view = PlayerForm();
    const form = view.props.children.find(
      (child) => child && child.type === "form",
    );
    const input = new global.HTMLInputElement("  Anna  ");
    let prevented = false;
    form.props.onSubmit({
      preventDefault() {
        prevented = true;
      },
      currentTarget: {
        elements: {
          namedItem(name) {
            assert.equal(name, "player-name");
            return input;
          },
        },
      },
    });
    assert.equal(prevented, true);
    assert.deepEqual(players, [{ id: 1, name: "Anna", score: 0 }]);
    assert.equal(input.value, "");
    const viewWithPlayer = PlayerForm();
    React.useState = originalUseState;
    const html = renderToStaticMarkup(viewWithPlayer);
    assert.match(html, /Anna/);
    assert.match(html, /Nuova partita/);
    assert.match(html, /aria-hidden="true"[^>]*data-testid="RestartAltIcon"/);
  } finally {
    React.useState = originalUseState;
    global.HTMLInputElement = originalInput;
  }
});

test("un nome vuoto non aggiunge un giocatore", () => {
  const originalUseState = React.useState;
  const originalInput = global.HTMLInputElement;
  let players = [];
  try {
    global.HTMLInputElement = class {
      constructor(value) {
        this.value = value;
      }
    };
    React.useState = (initial) =>
      Array.isArray(initial)
        ? [
            players,
            (update) => {
              players = update(players);
            },
          ]
        : [initial, () => {}];
    const form = PlayerForm().props.children.find(
      (child) => child && child.type === "form",
    );
    const input = new global.HTMLInputElement("   ");
    form.props.onSubmit({
      preventDefault() {},
      currentTarget: {
        elements: {
          namedItem() {
            return input;
          },
        },
      },
    });
    assert.deepEqual(players, []);
    assert.doesNotMatch(renderToStaticMarkup(PlayerForm()), /Nuova partita/);
  } finally {
    React.useState = originalUseState;
    global.HTMLInputElement = originalInput;
  }
});

for (const action of ["reset", "clear", "cancel"]) {
  test(`il menu nuova partita gestisce ${action}`, () => {
    const originalUseState = React.useState;
    const initialPlayers = [
      { id: 1, name: "Anna", score: 42 },
      { id: 2, name: "Luca", score: 17 },
    ];
    const states = [initialPlayers, false, null, 1];
    let hook = 0;
    const render = () => {
      hook = 0;
      return PlayerForm();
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
      let menu = view.props.children.find(
        (child) => child && child.type === "div",
      );
      assert.equal(menu.props.children.props.children[1], "Nuova partita");
      menu.props.children.props.onClick();
      view = render();
      menu = view.props.children.find((child) => child && child.type === "div");
      const buttons = menu.props.children.props.children;
      assert.deepEqual(
        buttons.map((button) => button.type.name),
        ["ResetScoresButton", "ClearPlayersButton", "CancelButton"],
      );
      buttons[{ reset: 0, clear: 1, cancel: 2 }[action]].props.onClick();
      assert.equal(states[1], false);
      if (action === "reset")
        assert.deepEqual(
          states[0],
          initialPlayers.map((player) => ({ ...player, score: 0 })),
        );
      if (action === "clear") assert.deepEqual(states[0], []);
      if (action === "cancel") assert.deepEqual(states[0], initialPlayers);
      const finalView = render();
      React.useState = originalUseState;
      const html = renderToStaticMarkup(finalView);
      if (action === "clear")
        assert.match(html, /Aggiungi i giocatori per iniziare/);
      else {
        assert.match(html, /Nuova partita/);
        assert.match(html, action === "reset" ? />0<\/b>/ : />42<\/b>/);
      }
    } finally {
      React.useState = originalUseState;
    }
  });
}

test("selezionare la scheda apre il punteggio e salva il turno", () => {
  const originalUseState = React.useState;
  const states = [[{ id: 1, name: "Anna", score: 0 }], false, null, 1];
  let hook = 0;
  const render = () => {
    hook = 0;
    return PlayerForm();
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
    const cards = render().props.children.find(Array.isArray);
    cards[0].props.onClick();
    const score = render();
    assert.equal(score.type.name, "SinglePlayerScore");
    assert.equal(score.props.player.name, "Anna");
    score.props.onSave({
      numbers: [5],
      modifiers: [],
      doubled: false,
      frozen: false,
      bust: false,
      points: 5,
    });
    assert.equal(states[0][0].score, 5);
    assert.equal(states[2], null);
    render().props.children.find(Array.isArray)[0].props.onClick();
    render().props.onSave({
      numbers: [3],
      modifiers: [],
      doubled: false,
      frozen: false,
      bust: false,
      points: 3,
    });
    assert.equal(states[0][0].score, 3);
  } finally {
    React.useState = originalUseState;
  }
});

test("i turni avanzano solo dopo tutti i risultati e un pareggio oltre 200 prosegue", () => {
  const originalUseState = React.useState;
  const states = [
    [
      { id: 1, name: "Anna", score: 190 },
      { id: 2, name: "Luca", score: 190 },
    ],
    false,
    null,
    1,
  ];
  let hook = 0;
  const render = () => {
    hook = 0;
    return PlayerForm();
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
  const save = (index, points) => {
    render().props.children.find(Array.isArray)[index].props.onClick();
    render().props.onSave({
      numbers: [],
      modifiers: [],
      doubled: false,
      frozen: false,
      bust: false,
      points,
    });
  };
  const html = () => {
    const view = render();
    React.useState = originalUseState;
    const result = renderToStaticMarkup(view);
    React.useState = fakeUseState;
    return result;
  };
  const fakeUseState = React.useState;
  try {
    save(0, 10);
    assert.doesNotMatch(html(), /Prossimo turno|Vince/);
    save(1, 10);
    assert.match(html(), /Prossimo turno/);
    assert.doesNotMatch(html(), /Vince/);
    const next = render().props.children.find(
      (child) =>
        child &&
        child.type === "div" &&
        child.props.children?.props.children === "Prossimo turno",
    );
    next.props.children.props.onClick();
    assert.equal(states[3], 2);
    assert.deepEqual(
      states[0].map((player) => player.score),
      [200, 200],
    );
    assert.deepEqual(
      states[0].map((player) => player.history),
      [[10], [10]],
    );
    assert.ok(states[0].every((player) => !player.round));
    assert.match(html(), /Turno 2/);
    save(0, 5);
    assert.doesNotMatch(html(), /Vince/);
    save(1, 0);
    assert.match(html(), /Vince Anna/);
    assert.doesNotMatch(html(), /Prossimo turno/);
    const card = render().props.children.find(Array.isArray)[1];
    card.props.onClick();
    render().props.onSave({
      numbers: [],
      modifiers: [],
      doubled: false,
      frozen: false,
      bust: false,
      points: 6,
    });
    assert.match(html(), /Vince Luca/);
  } finally {
    React.useState = originalUseState;
  }
});

test("un giocatore aggiunto dopo il primo turno conserva la numerazione dello storico", () => {
  const originalUseState = React.useState;
  const originalInput = global.HTMLInputElement;
  const states = [
    [{ id: 1, name: "Anna", score: 12, history: [12] }],
    false,
    null,
    2,
  ];
  let hook = 0;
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
    global.HTMLInputElement = class {
      constructor(value) {
        this.value = value;
      }
    };
    hook = 0;
    const form = PlayerForm().props.children.find(
      (child) => child && child.type === "form",
    );
    const input = new global.HTMLInputElement("Luca");
    form.props.onSubmit({
      preventDefault() {},
      currentTarget: {
        elements: {
          namedItem() {
            return input;
          },
        },
      },
    });
    assert.deepEqual(states[0][1], {
      id: 2,
      name: "Luca",
      score: 0,
      history: [null],
    });
  } finally {
    React.useState = originalUseState;
    global.HTMLInputElement = originalInput;
  }
});

test("la celebrazione appare a vittoria e si chiude mostrando la classifica", () => {
  const originalUseState = React.useState;
  const round = {
    numbers: [],
    modifiers: [],
    doubled: false,
    frozen: false,
    bust: false,
    points: 10,
  };
  const states = [
    [{ id: 1, name: "Anna", score: 210, round }],
    false,
    null,
    2,
    null,
  ];
  let hook = 0;
  const render = () => {
    hook = 0;
    return PlayerForm();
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
    const celebration = render().props.children.find(
      (child) => child && child.type?.name === "WinnerAnimation",
    );
    assert.equal(celebration.props.name, "Anna");
    assert.equal(celebration.props.points, 210);
    celebration.props.onClose();
    assert.equal(
      render().props.children.find(
        (child) => child && child.type?.name === "WinnerAnimation",
      ),
      undefined,
    );
  } finally {
    React.useState = originalUseState;
  }
});

test("Indietro ritorna alla lista mantenendo i punteggi registrati", () => {
  const originalUseState = React.useState;
  const savedRound = {
    numbers: [5],
    modifiers: [],
    doubled: false,
    frozen: false,
    bust: false,
    points: 5,
  };
  const players = [
    { id: 1, name: "Anna", score: 15, round: savedRound, history: [10] },
  ];
  const states = [players, false, 0, 2, null];
  let hook = 0;
  const render = () => {
    hook = 0;
    return PlayerForm();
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
    render().props.onBack();
    assert.equal(states[2], null);
    assert.deepEqual(states[0], players);
    const view = render();
    React.useState = originalUseState;
    assert.match(renderToStaticMarkup(view), /Anna/);
    assert.match(renderToStaticMarkup(view), />15<\/b>/);
  } finally {
    React.useState = originalUseState;
  }
});

test("un turno da zero punti è concluso e permette di passare al successivo", () => {
  const originalUseState = React.useState;
  const states = [
    [
      { id: 1, name: "Anna", score: 0 },
      { id: 2, name: "Luca", score: 0 },
    ],
    false,
    null,
    1,
    null,
  ];
  let hook = 0;
  const render = () => {
    hook = 0;
    return PlayerForm();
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
    for (const index of [0, 1]) {
      render().props.children.find(Array.isArray)[index].props.onClick();
      render().props.onSave({
        numbers: [],
        modifiers: [],
        doubled: false,
        frozen: false,
        bust: true,
        points: 0,
      });
    }
    const next = render().props.children.find(
      (child) =>
        child &&
        child.type === "div" &&
        child.props.children?.props.children === "Prossimo turno",
    );
    assert.ok(next);
    next.props.children.props.onClick();
    assert.deepEqual(
      states[0].map((player) => player.history),
      [[0], [0]],
    );
    assert.equal(states[3], 2);
  } finally {
    React.useState = originalUseState;
  }
});

test("azzerare una partita in corso elimina storico e turno e riparte dal primo", () => {
  const originalUseState = React.useState;
  const round = {
    numbers: [4],
    modifiers: [],
    doubled: false,
    frozen: false,
    bust: false,
    points: 4,
  };
  const states = [
    [
      { id: 1, name: "Anna", score: 20, history: [16], round },
      { id: 2, name: "Luca", score: 8, history: [8] },
    ],
    true,
    null,
    2,
    "1:0",
  ];
  let hook = 0;
  const render = () => {
    hook = 0;
    return PlayerForm();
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
    const menu = render().props.children.find(
      (child) => child && child.type === "div",
    );
    menu.props.children.props.children[0].props.onClick();
    assert.deepEqual(states[0], [
      { id: 1, name: "Anna", score: 0 },
      { id: 2, name: "Luca", score: 0 },
    ]);
    assert.equal(states[3], 1);
    assert.equal(states[4], null);
    assert.equal(states[1], false);
  } finally {
    React.useState = originalUseState;
  }
});

test("modifica e rimuove solo il giocatore scelto anche in caso di omonimia", (t) => {
  const round = {
    numbers: [5],
    modifiers: [],
    doubled: false,
    frozen: false,
    bust: false,
    points: 5,
  };
  const first = { id: 1, name: "Anna", score: 8, history: [8] };
  const second = { id: 2, name: "Anna", score: 15, round, history: [10] };
  const states = [[first, second], true, null, 2, "1:1"];
  let hook;
  t.mock.method(React, "useState", () => {
    const index = hook++;
    return [
      states[index],
      (update) => {
        states[index] =
          typeof update === "function" ? update(states[index]) : update;
      },
    ];
  });
  const render = () => {
    hook = 0;
    return PlayerForm();
  };
  const cards = () => render().props.children.find(Array.isArray);

  cards()[1].props.onRename("Sara");
  const renamed = { ...second, name: "Sara" };
  assert.deepEqual(states[0], [first, renamed]);
  cards()[0].props.onRemove();
  assert.deepEqual(states[0], [renamed]);
  assert.equal(states[3], 2);
  assert.ok(
    render().props.children.some(
      (child) => child?.props?.children?.props?.children === "Prossimo turno",
    ),
  );

  cards()[0].props.onRemove();
  assert.deepEqual(states, [[], false, null, 1, null]);
  assert.match(
    renderToStaticMarkup(render()),
    /Aggiungi i giocatori per iniziare/,
  );
});
