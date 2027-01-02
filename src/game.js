export const ATTR_KEYS = ["color", "height", "shape", "top"];

export const LINES = [
  [0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15],
  [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15],
  [0, 5, 10, 15], [3, 6, 9, 12]
];

export function createPieces() {
  return Array.from({ length: 16 }, (_, id) => ({
    id,
    color: (id & 1) ? "Clara" : "Escura",
    height: (id & 2) ? "Alta" : "Baixa",
    shape: (id & 4) ? "Redonda" : "Quadrada",
    top: (id & 8) ? "Oco" : "Maciço",
  }));
}

export function createInitialState() {
  return {
    pieces: createPieces(),
    board: Array(16).fill(null),
    currentPlayer: 1,
    phase: "pick", // "pick" | "place" | "over"
    selectedPieceId: null,
    winner: null,
    isDraw: false,
  };
}

export function getUsedPieceIds(board) {
  return new Set(board.filter((id) => id !== null));
}

export function checkWin(board, pieces = createPieces()) {
  const byId = new Map(pieces.map((p) => [p.id, p]));
  return LINES.some((line) => {
    const linePieces = line.map((idx) => byId.get(board[idx]));
    if (linePieces.some((p) => !p)) return false;
    return ATTR_KEYS.some((key) =>
      linePieces.every((p) => p[key] === linePieces[0][key])
    );
  });
}

export function selectPiece(state, pieceId) {
  if (state.phase !== "pick") return state;
  const used = getUsedPieceIds(state.board);
  if (used.has(pieceId)) return state;
  if (!state.pieces.some((p) => p.id === pieceId)) return state;

  return {
    ...state,
    selectedPieceId: pieceId,
    // Quem posiciona a peça é o oponente de quem a escolheu
    currentPlayer: state.currentPlayer === 1 ? 2 : 1,
    phase: "place",
  };
}

export function placePiece(state, cellIndex) {
  if (state.phase !== "place") return state;
  if (state.selectedPieceId === null) return state;
  if (cellIndex < 0 || cellIndex > 15 || state.board[cellIndex] !== null) return state;

  const board = [...state.board];
  board[cellIndex] = state.selectedPieceId;

  if (checkWin(board, state.pieces)) {
    return {
      ...state,
      board,
      selectedPieceId: null,
      phase: "over",
      winner: state.currentPlayer,
    };
  }

  if (board.every((id) => id !== null)) {
    return {
      ...state,
      board,
      selectedPieceId: null,
      phase: "over",
      isDraw: true,
    };
  }

  return {
    ...state,
    board,
    selectedPieceId: null,
    phase: "pick",
  };
}