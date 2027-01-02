# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Jogo de tabuleiro Quatro (Quarto) em HTML, CSS e JavaScript puro (ES Modules). Não há dependências, build nem linter: o navegador carrega os arquivos de `src/` diretamente.

## Comandos

```bash
npm start                                              # servidor estático (npx serve), http://localhost:3000
npm test                                               # todos os testes (node --test)
node --test tests/game.test.js                         # um arquivo
node --test --test-name-pattern="detecta vitoria"      # um teste pelo nome
```

O CI (`.github/workflows/test.yml`) roda `npm test` no Node 22.

## Arquitetura

- `src/game.js`: regras puras, sem DOM. `selectPiece` e `placePiece` recebem o estado e devolvem um novo; uma jogada inválida devolve **o mesmo objeto de estado**, sem lançar erro. As fases são `pick` → `place` → `pick`… até `over`.
- `src/ai.js`: bot, também sem DOM. `playBotTurn` joga o turno inteiro (posiciona e escolhe a próxima peça). As escolhas simulam jogadas com `checkWin` e só olham uma jogada à frente, com sorteio entre as opções restantes.
- `src/ui.js`: único dono do estado mutável. Cada jogada passa por `play()`: troca `state`, roda `playBotTurn` no modo vs Bot, chama `render()` (que recria tabuleiro e peças do zero) e devolve o foco a um controle da próxima jogada.
- `src/pieces.js`: gera o SVG de cada peça a partir dos atributos. Só define formas e classes; as cores (edição clássica em madeira) ficam em `styles.css`, e o contorno `--piece-line` mantém o contraste nos dois temas.
- `src/theme.js`: interruptor do modo escuro, independente do jogo.

**Peças:** o `id` (0–15) codifica os quatro atributos em bits (cor, altura, forma, topo). O tabuleiro é um array de 16 posições com ids de peças ou `null`; como o id 0 é válido, compare com `null` em vez de testar se o valor é falsy.

**Turnos:** `currentPlayer` muda em `selectPiece`, não em `placePiece`: um jogador escolhe a peça, o oponente a posiciona e depois escolhe a próxima. O vencedor é quem posicionou. No modo vs Bot, o bot é o jogador 2 (`BOT_PLAYER`).

**Tema:** o script inline em `index.html` define `data-theme` no `<html>` antes da primeira pintura, para evitar flash. Ele repete a chave `quatro-theme`, que também está em `THEME_KEY` (`src/theme.js`): altere as duas juntas. As cores ficam em variáveis CSS, com valores para `:root` e `:root[data-theme="dark"]` em `styles.css`. O interruptor é desenhado com `background`, que `forced-colors` substitui; por isso, nesse modo, o CSS restaura o checkbox nativo.

## Testes

Os testes rodam sem DOM. `initTheme` recebe `root` e `storage` por parâmetro para permitir objetos falsos; `tests/ui.test.js` usa um DOM falso mínimo, e o CSS não tem cobertura.

## Convenções

Interface, comentários, nomes de testes e mensagens de commit são em português; os commits usam prefixos como `feat:`.
