// Desenho das peças em SVG; as cores vêm das classes piece-light e piece-dark (styles.css)
const BASE_Y = 62;
const BODY_HEIGHT = { Alta: 44, Baixa: 20 };

// Cada forma devolve os caminhos das faces a partir da altura do topo e da base (centro em x = 24)
const SHAPES = {
  Redonda: {
    side: (top, base) => `M9 ${top}V${base}A15 6 0 0 0 39 ${base}V${top}A15 6 0 0 1 9 ${top}Z`,
    shade: (top, base) => `M24 ${top + 6}V${base + 6}A15 6 0 0 0 39 ${base}V${top}A15 6 0 0 1 24 ${top + 6}Z`,
    top: (top) => `M9 ${top}A15 6 0 0 1 39 ${top}A15 6 0 0 1 9 ${top}Z`,
    groove: (y) => `M9 ${y}A15 6 0 0 0 39 ${y}`,
  },
  Quadrada: {
    side: (top, base) => `M6 ${top}V${base}L24 ${base + 8}L42 ${base}V${top}L24 ${top + 8}Z`,
    shade: (top, base) => `M24 ${top + 8}V${base + 8}L42 ${base}V${top}Z`,
    top: (top) => `M6 ${top}L24 ${top - 8}L42 ${top}L24 ${top + 8}Z`,
    groove: (y) => `M6 ${y}L24 ${y + 8}L42 ${y}`,
  },
};

export function pieceSvg(piece) {
  const shape = SHAPES[piece.shape];
  const top = BASE_Y - BODY_HEIGHT[piece.height];
  const color = piece.color === "Clara" ? "piece-light" : "piece-dark";
  const hole = piece.top === "Oco"
    ? `<ellipse class="piece-hole" cx="24" cy="${top}" rx="8.5" ry="3.6"/>`
    : "";

  return `<svg class="piece-image ${color}" viewBox="0 0 48 72" aria-hidden="true" focusable="false">`
    + `<path class="piece-side" d="${shape.side(top, BASE_Y)}"/>`
    + `<path class="piece-shade" d="${shape.shade(top, BASE_Y)}"/>`
    + `<path class="piece-groove" d="${shape.groove((top + BASE_Y) / 2)}"/>`
    + `<path class="piece-top" d="${shape.top(top)}"/>`
    + hole
    + `</svg>`;
}
