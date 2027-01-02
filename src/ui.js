import { createInitialState, getUsedPieceIds, placePiece, selectPiece } from "./game.js";
import { playBotTurn } from "./ai.js";

function formatPiece(piece) {
  return `${piece.color[0]}${piece.height[0]}${piece.shape[0]}${piece.top[0]}`;
}

function describePiece(piece) {
  return `${piece.color}, ${piece.height}, ${piece.shape}, ${piece.top}`;
}

function describeCell(idx) {
  return `linha ${Math.floor(idx / 4) + 1}, coluna ${(idx % 4) + 1}`;
}

export function initUI(root) {
  let state = createInitialState();
  let vsBot = false;

  const statusEl = root.querySelector("#status");
  const boardEl = root.querySelector("#board");
  const poolEl = root.querySelector("#pool");
  const resetBtn = root.querySelector("#reset-btn");
  const modeToggle = root.querySelector("#mode-toggle");

  function play(nextState) {
    state = nextState;
    let botMove = "";
    if (vsBot) {
      const before = state;
      state = playBotTurn(state);
      const cell = state.board.findIndex((id, idx) => id !== before.board[idx]);
      if (cell !== -1) {
        const piece = state.pieces.find((p) => p.id === state.board[cell]);
        botMove = `O bot posicionou ${describePiece(piece)} na ${describeCell(cell)}. `;
      }
    }
    render(botMove);
    focusNextControl();
  }

  // render() recria os botões, então o foco precisa ir para um controle da próxima jogada
  function focusNextControl() {
    const next = {
      place: () => [...boardEl.children].find((btn) => !btn.disabled),
      pick: () => [...poolEl.children].find((btn) => !btn.disabled),
      over: () => resetBtn,
    }[state.phase]();
    next.focus();
  }

  function render(botMove = "") {
    const byId = new Map(state.pieces.map((p) => [p.id, p]));
    const used = getUsedPieceIds(state.board);

    let status;
    if (state.winner) {
      status = `Jogador ${state.winner} venceu!`;
    } else if (state.isDraw) {
      status = "Empate!";
    } else if (state.phase === "pick") {
      status = `Jogador ${state.currentPlayer}: escolha uma peça para o oponente.`;
    } else {
      const piece = describePiece(byId.get(state.selectedPieceId));
      status = `Jogador ${state.currentPlayer}: posicione a peça ${piece}.`;
    }
    statusEl.textContent = botMove + status;

    boardEl.innerHTML = "";
    state.board.forEach((pieceId, idx) => {
      const btn = document.createElement("button");
      btn.className = "cell";
      btn.disabled = state.phase !== "place" || pieceId !== null;
      if (pieceId !== null) {
        const piece = byId.get(pieceId);
        btn.textContent = formatPiece(piece);
        btn.title = describePiece(piece);
      } else {
        btn.textContent = "·";
      }
      btn.setAttribute("aria-label", `${describeCell(idx)}: ${btn.title || "vazia"}`);
      btn.addEventListener("click", () => play(placePiece(state, idx)));
      boardEl.appendChild(btn);
    });

    poolEl.innerHTML = "";
    state.pieces.forEach((piece) => {
      const btn = document.createElement("button");
      btn.className = "piece";
      btn.textContent = formatPiece(piece);
      btn.title = describePiece(piece);
      btn.setAttribute("aria-label", btn.title);
      btn.disabled = state.phase !== "pick" || used.has(piece.id);
      const selected = state.selectedPieceId === piece.id;
      btn.classList.toggle("selected", selected);
      btn.setAttribute("aria-pressed", String(selected));
      btn.addEventListener("click", () => play(selectPiece(state, piece.id)));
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