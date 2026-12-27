import { checkWin, getUsedPieceIds } from "./game.js";

export function choosePieceForOpponent(state) {
  const used = getUsedPieceIds(state.board);
  const available = state.pieces.filter((p) => !used.has(p.id));
  if (available.length === 0) return null;

  const emptyCells = state.board
    .map((v, idx) => (v === null ? idx : -1))
    .filter((idx) => idx !== -1);

  // Evita entregar uma peça que dê vitória imediata ao oponente na próxima jogada
  const safePieces = available.filter((piece) => {
    const givesImmediateWin = emptyCells.some((idx) => {
      const nextBoard = [...state.board];
      nextBoard[idx] = piece.id;
      return checkWin(nextBoard, state.pieces);
    });
    return !givesImmediateWin;
  });

  const pool = safePieces.length > 0 ? safePieces : available;
  return pool[Math.floor(Math.random() * pool.length)].id;
}

export function chooseCellForPiece(state, pieceId) {
  const emptyCells = state.board
    .map((v, idx) => (v === null ? idx : -1))
    .filter((idx) => idx !== -1);
  if (emptyCells.length === 0) return null;

  // Prioriza casa que vence imediatamente
  for (const idx of emptyCells) {
    const nextBoard = [...state.board];
    nextBoard[idx] = pieceId;
    if (checkWin(nextBoard, state.pieces)) return idx;
  }

  return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}