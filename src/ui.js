import { createInitialState, getUsedPieceIds, placePiece, selectPiece } from "./game.js";
import { playBotTurn } from "./ai.js";

function formatPiece(piece) {
  return `${piece.color[0]}${piece.height[0]}${piece.shape[0]}${piece.top[0]}`;
}

export function initUI(root) {
  let state = createInitialState();
  let vsBot = false;

  const statusEl = root.querySelector("#status");
  const boardEl = root.querySelector("#board");
  const poolEl = root.querySelector("#pool");
  const resetBtn = root.querySelector("#reset-btn");
  const modeToggle = root.querySelector("#mode-toggle");

  function maybeRunBot() {
    if (!vsBot) return;
    state = playBotTurn(state);
    render();
  }

  function render() {
    const byId = new Map(state.pieces.map((p) => [p.id, p]));
    const used = getUsedPieceIds(state.board);

    if (state.winner) {
      statusEl.textContent = `Jogador ${state.winner} venceu!`;
    } else if (state.isDraw) {
      statusEl.textContent = "Empate!";
    } else if (state.phase === "pick") {
      statusEl.textContent = `Jogador ${state.currentPlayer}: escolha uma peça para o oponente.`;
    } else {
      statusEl.textContent = `Jogador ${state.currentPlayer}: posicione a peça escolhida.`;
    }

    boardEl.innerHTML = "";
    state.board.forEach((pieceId, idx) => {
      const btn = document.createElement("button");
      btn.className = "cell";
      btn.disabled = state.phase !== "place" || pieceId !== null;
      if (pieceId !== null) {
        const p = byId.get(pieceId);
        btn.textContent = formatPiece(p);
        btn.title = `${p.color}, ${p.height}, ${p.shape}, ${p.top}`;
      } else {
        btn.textContent = "·";
      }
      btn.addEventListener("click", () => {
        state = placePiece(state, idx);
        render();
        maybeRunBot();
      });
      boardEl.appendChild(btn);
    });

    poolEl.innerHTML = "";
    state.pieces.forEach((piece) => {
      const btn = document.createElement("button");
      btn.className = "piece";
      btn.textContent = formatPiece(piece);
      btn.title = `${piece.color}, ${piece.height}, ${piece.shape}, ${piece.top}`;
      btn.disabled = state.phase !== "pick" || used.has(piece.id);
      btn.classList.toggle("selected", state.selectedPieceId === piece.id);
      btn.addEventListener("click", () => {
        state = selectPiece(state, piece.id);
        render();
        maybeRunBot();
      });
      poolEl.appendChild(btn);
    });
  }

  resetBtn.addEventListener("click", () => {
    state = createInitialState();
    render();
  });

  modeToggle.addEventListener("change", (e) => {
    vsBot = e.target.checked;
    state = createInitialState();
    render();
  });

  render();
}