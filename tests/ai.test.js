import test from "node:test";
import assert from "node:assert/strict";
import { playBotTurn } from "../src/ai.js";
import { createInitialState, placePiece, selectPiece } from "../src/game.js";

test("bot posiciona a peca recebida e escolhe a proxima", () => {
  const state = playBotTurn(selectPiece(createInitialState(), 0));
  assert.ok(state.board.includes(0));
  assert.equal(state.phase, "place");
  assert.equal(state.currentPlayer, 1);
  assert.notEqual(state.selectedPieceId, null);
  assert.notEqual(state.selectedPieceId, 0);
});

test("bot vence como jogador 2 e nao escolhe outra peca", () => {
  const state = playBotTurn(
    selectPiece({ ...createInitialState(), board: [1, 3, 5, ...Array(13).fill(null)] }, 7)
  );
  assert.equal(state.phase, "over");
  assert.equal(state.winner, 2);
  assert.equal(state.selectedPieceId, null);
});

test("bot nao joga na vez do jogador 1", () => {
  const state = createInitialState();
  assert.equal(playBotTurn(state), state);
});

test("partida contra o bot sempre chega ao fim", () => {
  for (let game = 0; game < 50; game++) {
    let state = playBotTurn(selectPiece(createInitialState(), game % 16));
    for (let turn = 0; turn < 8 && state.phase !== "over"; turn++) {
      assert.equal(state.currentPlayer, 1);
      assert.equal(state.phase, "place");
      state = placePiece(state, state.board.indexOf(null));
      if (state.phase === "over") break;
      const piece = state.pieces.find((p) => !state.board.includes(p.id));
      state = playBotTurn(selectPiece(state, piece.id));
    }
    assert.equal(state.phase, "over");
  }
});
