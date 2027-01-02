import test from "node:test";
import assert from "node:assert/strict";
import { createPieces } from "../src/game.js";
import { pieceSvg } from "../src/pieces.js";

test("cada peca tem uma imagem diferente", () => {
  const images = createPieces().map(pieceSvg);
  assert.equal(new Set(images).size, 16);
  images.forEach((svg) => assert.doesNotMatch(svg, /undefined|NaN/));
});

test("imagem reflete cor e topo da peca", () => {
  for (const piece of createPieces()) {
    const svg = pieceSvg(piece);
    assert.equal(svg.includes("piece-light"), piece.color === "Clara");
    assert.equal(svg.includes("piece-hole"), piece.top === "Oco");
  }
});
