import test from "node:test";
import assert from "node:assert/strict";
import { checkWin, createInitialState, placePiece, selectPiece } from "../src/game.js";

test("nao permite selecionar peca ja usada", () => {
  let state = createInitialState();
  state = selectPiece(state, 0);
  state = placePiece(state, 0); // agora peca 0 esta no tabuleiro
  const before = state.selectedPieceId;
  state = selectPiece(state, 0);
  assert.equal(state.selectedPieceId, before);
});

test("detecta vitoria por linha com atributo compartilhado", () => {
  const state = createInitialState();
  // ids 1, 3, 5, 7 compartilham color === "Clara" (bit 0 = 1)
  const board = [1, 3, 5, 7, ...Array(12).fill(null)];
  assert.equal(checkWin(board, state.pieces), true);
});

test("linha completa sem atributo comum nao vence", () => {
  const state = createInitialState();
  // 4 pecas escolhidas sem todos os 4 bits iguais (ex.: 0, 5, 10, 15)
  const board = [0, 5, 10, 15, ...Array(12).fill(null)];
  assert.equal(checkWin(board, state.pieces), false);
});

test("oponente posiciona a peca escolhida e depois escolhe a proxima", () => {
  let state = createInitialState();
  state = selectPiece(state, 0);
  assert.equal(state.currentPlayer, 2);
  state = placePiece(state, 0);
  assert.equal(state.currentPlayer, 2);
  assert.equal(state.phase, "pick");
  state = selectPiece(state, 1);
  assert.equal(state.currentPlayer, 1);
});

test("vence quem posiciona a peca, nao quem a escolheu", () => {
  let state = {
    ...createInitialState(),
    board: [1, 3, 5, ...Array(13).fill(null)],
  };
  state = selectPiece(state, 7); // jogador 1 escolhe
  state = placePiece(state, 3); // jogador 2 posiciona
  assert.equal(state.phase, "over");
  assert.equal(state.winner, 2);
});
