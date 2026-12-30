import type { Player } from "./player-form";

export default function SinglePlayerCard({ player, onClick, winner = false }: { player: Player; onClick: () => void; winner?: boolean }) {
  return (
    <button type="button" onClick={onClick} className={`cursor-pointer mb-2 grid w-full grid-cols-[1fr_auto] gap-x-[10px] gap-y-1 rounded-[10px] border-2 p-[10px] text-left min-[700px]:mb-[14px] min-[700px]:p-4 ${winner ? "border-[#b92d1c] bg-[#ffd94a]" : player.round?.bust ? "border-[#7d878a] bg-[#b9c0c2]" : player.round?.frozen ? "border-[#3aa9e0] bg-[#b9e8ff]" : player.round ? "border-[#e0a800] bg-[#fff27a]" : "border-[#e2cf9c] bg-[#fff4d6]"}`}>
      <span>{winner ? "🏆 " : ""}{player.name}</span>
      <b className="font-display text-2xl font-normal text-[#b92d1c] min-[700px]:text-[2.4rem]">
        {player.score}
      </b>
      <small className="text-[#3f6066]">{player.round ? `${player.round.bust ? "✗ Sballato" : player.round.frozen ? "❄ Freeze" : "✓ Turno finito"}: ${player.round.points}` : "Tocca per segnare il turno"}</small>
      <span className="col-span-full h-[6px] overflow-hidden rounded-[3px] bg-[#e2cf9c]"><span className="block h-full bg-[#e8622c]" style={{ width: `${Math.min(100, player.score / 2)}%` }} /></span>
    </button>
  );
}
