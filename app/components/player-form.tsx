"use client";

import { useState } from "react";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SinglePlayerCard from "./single-player-card";
import SinglePlayerScore from "./single-player-score";
import ResetScoresButton from "./reset-scores-button";
import ClearPlayersButton from "./clear-players-button";
import CancelButton from "./cancel-button";
import WinnerAnimation from "./winner-animation";

export interface RoundScore {
  numbers: number[];
  modifiers: number[];
  doubled: boolean;
  frozen: boolean;
  bust: boolean;
  points: number;
}

export interface Player {
  name: string;
  score: number;
  round?: RoundScore;
  history?: (number | null)[];
}

export default function PlayerForm() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [roundNumber, setRoundNumber] = useState(1);
  const [dismissedWinner, setDismissedWinner] = useState<string | null>(null);
  const roundComplete = players.length > 0 && players.every((player) => player.round !== undefined);
  const highestScore = Math.max(0, ...players.map((player) => player.score));
  const leaders = players.filter((player) => player.score === highestScore);
  const winner = roundComplete && highestScore >= 200 && leaders.length === 1 ? leaders[0] : null;

  const winnerKey = winner ? `${roundNumber}:${players.indexOf(winner)}` : null;

  function addPlayer(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem("name");
    if (!(input instanceof HTMLInputElement)) return;
    const name = input.value.trim();
    if (!name) return;
    setPlayers((current) => [...current, { name, score: 0, ...(roundNumber > 1 ? { history: Array<number | null>(roundNumber - 1).fill(null) } : {}) }]);
    input.value = "";
  }

  if (selected !== null) {
    return (
      <SinglePlayerScore
        player={players[selected]}
        onBack={() => setSelected(null)}
        onSave={(round) => {
          setPlayers((current) =>
            current.map((player, index) =>
              index === selected
                ? {
                    ...player,
                    score:
                      player.score - (player.round?.points ?? 0) + round.points,
                    round,
                  }
                : player,
            ),
          );
          setSelected(null);
        }}
      />
    );
  }

  return (
    <>
      {winner && winnerKey !== dismissedWinner && <WinnerAnimation name={winner.name} points={winner.score} onClose={() => setDismissedWinner(winnerKey)} />}
      <h1 className="holo col-span-full mt-1 mb-3 text-center font-display text-[2rem] leading-normal min-[700px]:text-[2.8rem]">
        Flip7 Calculator
      </h1>
      <h2 className="col-span-full my-[0.83em] text-[1.1rem] font-semibold">
        {winner ? `🏆 Vince ${winner.name}!` : `Turno ${roundNumber}, si vince a 200`}
      </h2>
      {players.length === 0 ? (
        <p className="col-span-full my-4">Aggiungi i giocatori per iniziare.</p>
      ) : (
        players.map((player, index) => (
          <SinglePlayerCard
            key={index}
            player={player}
            winner={player === winner}
            onClick={() => setSelected(index)}
          />
        ))
      )}
      {roundComplete && !winner && (
        <div className="col-span-full my-[10px] grid">
          <button type="button" onClick={() => {
            setPlayers((current) => current.map(({ round, ...player }) => ({
              ...player, history: [...(player.history ?? []), round!.points],
            })));
            setRoundNumber((current) => current + 1);
          }} className="cursor-pointer rounded-[10px] border-2 border-[#b92d1c] bg-[#b92d1c] p-[10px] text-[#fff4d6] min-[700px]:p-4">Prossimo turno</button>
        </div>
      )}
      <form className="col-span-full my-[10px] flex gap-2" onSubmit={addPlayer}>
        <input
          className="min-w-0 flex-1 rounded-[10px] border-2 border-[#e2cf9c] bg-[#fff4d6] p-[10px] min-[700px]:p-4"
          name="name"
          disabled={!!winner}
          placeholder="Nome giocatore"
          maxLength={20}
          aria-label="Nome giocatore"
        />
        <button disabled={!!winner} className="cursor-pointer rounded-[10px] border-2 border-[#e2cf9c] bg-[#fff4d6] p-[10px] disabled:opacity-40 min-[700px]:p-4">
          <PersonAddIcon fontSize="small" className="mr-1 align-middle" aria-hidden="true" />Aggiungi
        </button>
      </form>
      {players.length > 0 && (
        <div className="col-span-full my-[10px] flex gap-2">
          {confirming ? (
            <>
              <ResetScoresButton
                onClick={() => {
                  setPlayers((current) =>
                    current.map(({ name }) => ({ name, score: 0 })),
                  );
                  setDismissedWinner(null);
                  setRoundNumber(1);
                  setConfirming(false);
                }}
              />
              <ClearPlayersButton
                onClick={() => {
                  setPlayers([]);
                  setDismissedWinner(null);
                  setRoundNumber(1);
                  setConfirming(false);
                }}
              />
              <CancelButton onClick={() => setConfirming(false)} />
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="flex-1 cursor-pointer rounded-[10px] border-2 border-[#e2cf9c] bg-[#fff4d6] p-[10px] min-[700px]:p-4"
            >
              <RestartAltIcon fontSize="small" className="mr-1 align-middle" aria-hidden="true" />Nuova partita
            </button>
          )}
        </div>
      )}
    </>
  );
}
