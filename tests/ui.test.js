import test from "node:test";
import assert from "node:assert/strict";
import { initUI } from "../src/ui.js";

let focused = null;

function fakeElement() {
  const listeners = {};
  return {
    children: [],
    attrs: {},
    textContent: "",
    title: "",
    disabled: false,
    classList: { toggle() {} },
    set innerHTML(_) { this.children = []; },
    appendChild(child) { this.children.push(child); },
    setAttribute(name, value) { this.attrs[name] = value; },
    addEventListener(type, fn) { listeners[type] = fn; },
    fire(type, event) { listeners[type](event); },
    focus() { focused = this; },
  };
}

function setup({ vsBot = false } = {}) {
  focused = null;
  globalThis.document = { createElement: fakeElement };
  const ids = ["status", "board", "pool", "reset-btn", "mode-toggle"];
  const els = Object.fromEntries(ids.map((id) => [`#${id}`, fakeElement()]));
  initUI({ querySelector: (selector) => els[selector] });
  if (vsBot) els["#mode-toggle"].fire("change", { target: { checked: true } });
  return {
    status: els["#status"],
    board: els["#board"],
    pool: els["#pool"],
    reset: els["#reset-btn"],
    pick: (id) => els["#pool"].children[id].fire("click"),
    place: (idx) => els["#board"].children[idx].fire("click"),
  };
}

test("foco acompanha a jogada e nao muda na carga inicial", () => {
  const ui = setup();
  assert.equal(focused, null);
  ui.pick(0);
  assert.equal(focused, ui.board.children[0]);
  ui.place(0);
  assert.equal(focused, ui.pool.children[1]);
});

test("foco vai para reiniciar quando a partida termina", () => {
  const ui = setup();
  [1, 3, 5, 7].forEach((id, idx) => { ui.pick(id); ui.place(idx); });
  assert.match(ui.status.textContent, /venceu!$/);
  assert.equal(focused, ui.reset);
});

test("casas e pecas tem nome acessivel", () => {
  const ui = setup();
  assert.equal(ui.board.children[6].attrs["aria-label"], "linha 2, coluna 3: vazia");
  assert.equal(ui.pool.children[0].attrs["aria-label"], "Escura, Baixa, Quadrada, Maciço");
  ui.pick(0);
  assert.equal(ui.pool.children[0].attrs["aria-pressed"], "true");
  assert.equal(ui.pool.children[1].attrs["aria-pressed"], "false");
  ui.place(6);
  assert.equal(
    ui.board.children[6].attrs["aria-label"],
    "linha 2, coluna 3: Escura, Baixa, Quadrada, Maciço"
  );
});

test("status informa a jogada do bot e a peca entregue", () => {
  const ui = setup({ vsBot: true });
  ui.pick(0);
  assert.match(
    ui.status.textContent,
    /^O bot posicionou Escura, Baixa, Quadrada, Maciço na linha \d, coluna \d\. Jogador 1: posicione a peça .+\.$/
  );
  assert.equal(focused.disabled, false);
  assert.ok(ui.board.children.includes(focused));
});
