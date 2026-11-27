"use client";

import Link from "next/link";
import { useState } from "react";

type Player = "sun" | "moon";
type Square = Player | null;

const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const PLAYERS: Record<Player, { name: string; mark: string }> = {
  sun: { name: "Sunny", mark: "☀" },
  moon: { name: "Luna", mark: "☾" },
};

function findWinningLine(board: Square[]): number[] | null {
  return (
    WINNING_LINES.find(([first, second, third]) => {
      return (
        board[first] !== null &&
        board[first] === board[second] &&
        board[first] === board[third]
      );
    }) ?? null
  );
}

export default function Home() {
  const [board, setBoard] = useState<Square[]>(Array(9).fill(null));
  const [nextPlayer, setNextPlayer] = useState<Player>("sun");
  const [winner, setWinner] = useState<Player | null>(null);
  const [winningLine, setWinningLine] = useState<number[]>([]);
  const [isDraw, setIsDraw] = useState(false);
  const [scores, setScores] = useState<Record<Player, number>>({
    sun: 0,
    moon: 0,
  });
  const [draws, setDraws] = useState(0);

  const isRoundOver = winner !== null || isDraw;
  const completedRounds = scores.sun + scores.moon + draws;
  const status = winner
    ? `${PLAYERS[winner].name} wins this round!`
    : isDraw
      ? "A lovely little draw."
      : `${PLAYERS[nextPlayer].name}'s turn`;

  function playSquare(index: number) {
    if (board[index] !== null || isRoundOver) return;

    const nextBoard = [...board];
    nextBoard[index] = nextPlayer;
    setBoard(nextBoard);

    const line = findWinningLine(nextBoard);
    if (line) {
      setWinner(nextPlayer);
      setWinningLine(line);
      setScores((current) => ({
        ...current,
        [nextPlayer]: current[nextPlayer] + 1,
      }));
      return;
    }

    if (nextBoard.every((square) => square !== null)) {
      setIsDraw(true);
      setDraws((current) => current + 1);
      return;
    }

    setNextPlayer(nextPlayer === "sun" ? "moon" : "sun");
  }

  function startNewRound() {
    setBoard(Array(9).fill(null));
    setNextPlayer("sun");
    setWinner(null);
    setWinningLine([]);
    setIsDraw(false);
  }

  function resetMatch() {
    startNewRound();
    setScores({ sun: 0, moon: 0 });
    setDraws(0);
  }

  return (
    <main className="page-shell">
      <nav className="topbar" aria-label="Main">
        <Link className="brand" href="/" aria-label="Sunny Side Games home">
          <span className="brand-icon" aria-hidden="true">
            ✳
          </span>
          <span>
            <span className="brand-name">sunny side</span>
            <span className="brand-caption">tiny games, good days</span>
          </span>
        </Link>
        <span className="local-badge">
          <span className="local-dot" />
          JUST YOU TWO
        </span>
      </nav>

      <section className="intro" aria-labelledby="page-title">
        <p className="eyebrow">
          <span aria-hidden="true">✷</span> THE CLASSIC, WITH A LITTLE SUNSHINE
        </p>
        <h1 id="page-title">
          A little friendly
          <br />
          <span>rivalry.</span>
        </h1>
        <p className="intro-copy">
          Three in a row takes the round. Winner picks the next snack.
        </p>
      </section>

      <section className="game-card" aria-label="Sunny Side tic-tac-toe">
        <div className="play-area">
          <header className="play-header">
            <div>
              <p className="section-kicker">
                ROUND {String(completedRounds + 1).padStart(2, "0")}
              </p>
              <p className="board-heading">Make your move</p>
            </div>
            <span className="round-count">
              {completedRounds} rounds played
            </span>
          </header>

          <div className="turn-banner" aria-live="polite" aria-atomic="true">
            <span
              className={`turn-mark ${winner ?? (isDraw ? "draw" : nextPlayer)}`}
              aria-hidden="true"
            >
              {winner
                ? PLAYERS[winner].mark
                : isDraw
                  ? "✷"
                  : PLAYERS[nextPlayer].mark}
            </span>
            <span className="turn-copy">
              <span className="turn-label">
                {isRoundOver ? "ROUND COMPLETE" : "UP NEXT"}
              </span>
              <span className="turn-status">{status}</span>
            </span>
            {!isRoundOver && (
              <span className="turn-pulse" aria-hidden="true">
                ●
              </span>
            )}
          </div>

          <div className="board" role="group" aria-label="Tic-tac-toe board">
            {board.map((square, index) => {
              const isWinningSquare = winningLine.includes(index);
              const row = Math.floor(index / 3) + 1;
              const column = (index % 3) + 1;
              const squareDescription = square
                ? `${PLAYERS[square].name}'s ${PLAYERS[square].mark}`
                : "empty";

              return (
                <button
                  className={`square${square ? ` square-${square}` : ` square-next-${nextPlayer}`}${isWinningSquare ? " square-winner" : ""}`}
                  key={index}
                  type="button"
                  aria-label={`Row ${row}, column ${column}: ${squareDescription}`}
                  disabled={square !== null || isRoundOver}
                  onClick={() => playSquare(index)}
                >
                  {square && (
                    <span className="square-mark" aria-hidden="true">
                      {PLAYERS[square].mark}
                    </span>
                  )}
                  {!square && (
                    <span className="square-hover-mark" aria-hidden="true">
                      {PLAYERS[nextPlayer].mark}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <p className="board-hint">
            <span aria-hidden="true">↗</span> Take turns, be nice about it.
          </p>
        </div>

        <aside className="score-panel" aria-label="Match score">
          <div className="score-heading">
            <div>
              <p className="section-kicker">THE SCOREBOARD</p>
              <h2>So far, so fun.</h2>
            </div>
            <span className="score-spark" aria-hidden="true">
              ✳
            </span>
          </div>

          <div className="player-scores">
            {(["sun", "moon"] as const).map((player) => (
              <div
                className={`player-score${!isRoundOver && nextPlayer === player ? " player-active" : ""}`}
                key={player}
              >
                <span className={`player-mark ${player}`} aria-hidden="true">
                  {PLAYERS[player].mark}
                </span>
                <span className="player-details">
                  <span className="player-name">{PLAYERS[player].name}</span>
                  <span className="player-side">
                    {player === "sun" ? "SUNSHINE" : "MOONBEAM"}
                  </span>
                </span>
                <span className="player-points" aria-label={`${scores[player]} wins`}>
                  {scores[player]}
                </span>
              </div>
            ))}
          </div>

          <div className="draw-score">
            <span className="draw-icon" aria-hidden="true">
              ✷
            </span>
            <span>Draws</span>
            <span className="draw-count">{draws}</span>
          </div>

          <div className="score-actions">
            <button
              className="new-round-button"
              type="button"
              onClick={startNewRound}
            >
              <span aria-hidden="true">↻</span>
              New round
            </button>
            <button className="reset-button" type="button" onClick={resetMatch}>
              Reset scores
            </button>
          </div>
          <p className="score-footnote">All in good fun. No rematches disputed.</p>
        </aside>
      </section>

      <footer className="page-footer">
        <span>MADE FOR A LITTLE FRIENDLY COMPETITION</span>
        <span className="footer-decoration" aria-hidden="true">
          ☀ <span>·</span> ☾
        </span>
      </footer>
    </main>
  );
}
