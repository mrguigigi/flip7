import { useState } from "react";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import type { Player } from "./player-form";

interface SinglePlayerCardProps {
  player: Player;
  onClick: () => void;
  onRename: (name: string) => void;
  onRemove: () => void;
  winner?: boolean;
}

const iconButton =
  "relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-black/10 active:bg-black/15 disabled:opacity-40";

export default function SinglePlayerCard({
  player,
  onClick,
  onRename,
  onRemove,
  winner = false,
}: SinglePlayerCardProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const status = player.round
    ? `${player.round.bust ? "✗ Sballato" : player.round.frozen ? "❄ Freeze" : "✓ Turno finito"}: ${player.round.points}`
    : "Tocca per segnare il turno";

  return (
    <div
      className={`relative mb-2 grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-[10px] gap-y-1 rounded-[10px] border-2 p-[10px] min-[700px]:mb-[14px] min-[700px]:p-4 ${winner ? "border-[#b92d1c] bg-[#ffd94a]" : player.round?.bust ? "border-[#7d878a] bg-[#b9c0c2]" : player.round?.frozen ? "border-[#3aa9e0] bg-[#b9e8ff]" : player.round ? "border-[#e0a800] bg-[#fff27a]" : "border-[#e2cf9c] bg-[#fff4d6]"}`}
    >
      {draft === null ? (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onClick}
            className="cursor-pointer text-left wrap-anywhere after:absolute after:inset-0 after:rounded-[10px]"
          >
            {winner ? "🏆 " : ""}
            {player.name}
            <span className="sr-only">
              , {player.score} punti. {status}
            </span>
          </button>
          <button
            type="button"
            className={iconButton}
            aria-label={`Modifica nome di ${player.name}`}
            onClick={() => setDraft(player.name)}
          >
            <EditIcon fontSize="small" aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${iconButton} text-[#b92d1c]`}
            aria-label={`Rimuovi ${player.name}`}
            onClick={onRemove}
          >
            <CloseIcon fontSize="small" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <form
          className="flex items-center gap-1"
          onKeyDown={(event) => {
            if (event.key === "Escape") setDraft(null);
          }}
          onSubmit={(event) => {
            event.preventDefault();
            const name = draft.trim();
            if (!name) return;
            onRename(name);
            setDraft(null);
          }}
        >
          <input
            autoFocus
            aria-label={`Nuovo nome di ${player.name}`}
            className="min-w-0 flex-1 rounded-md border border-[#123c47] bg-[#fff4d6] px-2 py-1"
            maxLength={20}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <button
            type="submit"
            className={iconButton}
            aria-label="Salva nome"
            disabled={!draft.trim()}
          >
            <CheckIcon fontSize="small" aria-hidden="true" />
          </button>
          <button
            type="button"
            className={iconButton}
            aria-label="Annulla modifica"
            onClick={() => setDraft(null)}
          >
            <CloseIcon fontSize="small" aria-hidden="true" />
          </button>
        </form>
      )}
      <b className="font-display text-2xl font-normal text-[#b92d1c] min-[700px]:text-[2.4rem]">
        {player.score}
      </b>
      <small className="col-span-full text-[#3f6066]">{status}</small>
      <span className="col-span-full h-[6px] overflow-hidden rounded-[3px] bg-[#e2cf9c]">
        <span
          className="block h-full bg-[#e8622c]"
          style={{ width: `${Math.min(100, player.score / 2)}%` }}
        />
      </span>
    </div>
  );
}
