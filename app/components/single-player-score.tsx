import { useState } from "react";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import FreezeAnimation from "./freeze-animation";
import type { Player, RoundScore } from "./player-form";

const colors = [
  "#c2187e",
  "#857a62",
  "#6b7d00",
  "#d12a6a",
  "#007c80",
  "#1e7a3c",
  "#73306f",
  "#c65f3c",
  "#4a8b1f",
  "#d86500",
  "#c4241c",
  "#1f559e",
  "#6b4a35",
];
const bonuses = [2, 4, 6, 8, 10];

export default function SinglePlayerScore({
  player,
  onSave,
  onBack,
}: {
  player: Player;
  onSave: (round: RoundScore) => void;
  onBack: () => void;
}) {
  const [numbers, setNumbers] = useState<number[]>(player.round?.numbers ?? []);
  const [modifiers, setModifiers] = useState<number[]>(
    player.round?.modifiers ?? [],
  );
  const [doubled, setDoubled] = useState(player.round?.doubled ?? false);
  const [frozen, setFrozen] = useState(player.round?.frozen ?? false);
  const [bust, setBust] = useState(player.round?.bust ?? false);
  const [showFreeze, setShowFreeze] = useState(false);
  const total = bust
    ? 0
    : numbers.reduce((sum, number) => sum + number, 0) * (doubled ? 2 : 1) +
      modifiers.reduce((sum, modifier) => sum + modifier, 0) +
      (numbers.length === 7 ? 15 : 0);
  const toggle = (values: number[], value: number) =>
    values.includes(value)
      ? values.filter((item) => item !== value)
      : [...values, value];
  const bonusClass =
    "cursor-pointer rounded-[10px] border-2 border-[#f39a1e] bg-[#f39a1e] p-[10px] font-display text-[#3a2100] aria-pressed:shadow-[0_0_0_4px_#123c47] disabled:cursor-not-allowed disabled:opacity-40 min-[700px]:min-h-[88px] min-[700px]:p-4 min-[700px]:text-[1.9rem]";

  return (
    <>
      <h1 className="col-span-full mt-1 mb-3 text-center font-display text-[2rem] font-normal text-[#b92d1c] [text-shadow:3px_3px_0_#fff4d6] min-[700px]:text-[2.8rem]">
        {player.name}
      </h1>
      <div
        aria-label="Punti del turno"
        className="col-span-full text-center font-display text-5xl text-[#b92d1c] min-[700px]:text-[5rem]"
      >
        {total}
      </div>
      <p className="col-span-full my-4 text-center">
        {bust
          ? "Sballato"
          : frozen
            ? "Congelato: punti al sicuro"
            : numbers.length === 7
              ? "Flip 7! +15 inclusi"
              : `${numbers.length} carte numero su 7`}
      </p>
      <div
        aria-label="Carte"
        className="col-span-full grid grid-cols-5 gap-[6px] min-[700px]:gap-3"
      >
        {colors.map((color, number) => {
          const selected = numbers.includes(number);
          return (
            <button
              key={number}
              type="button"
              aria-label={`Carta numero ${number}`}
              aria-pressed={selected}
              disabled={bust || frozen || (!selected && numbers.length === 7)}
              onClick={() => setNumbers((current) => toggle(current, number))}
              style={{
                borderColor: number === 0 ? "#1d2f8f" : color,
                color: selected && number !== 0 ? "white" : color,
                backgroundColor: selected
                  ? number === 0
                    ? "#ffe89a"
                    : color
                  : "#fff4d6",
              }}
              className="cursor-pointer rounded-[10px] border-[3px] p-[10px] font-display aria-pressed:shadow-[0_0_0_3px_#123c47] disabled:opacity-40 min-[700px]:min-h-[88px] min-[700px]:p-4 min-[700px]:text-[1.9rem]"
            >
              {number === 0 ? <span className="rainbow-zero">0</span> : number}
            </button>
          );
        })}
        {bonuses.slice(0, 2).map((bonus) => (
          <button
            key={bonus}
            type="button"
            aria-pressed={modifiers.includes(bonus)}
            disabled={bust || frozen}
            onClick={() => setModifiers((current) => toggle(current, bonus))}
            className={bonusClass}
          >
            +{bonus}
          </button>
        ))}
        <div className="col-span-full grid grid-cols-5 gap-[6px] min-[700px]:gap-3">
          {bonuses.slice(2).map((bonus) => (
            <button
              key={bonus}
              type="button"
              aria-pressed={modifiers.includes(bonus)}
              disabled={bust || frozen}
              onClick={() => setModifiers((current) => toggle(current, bonus))}
              className={bonusClass}
            >
              +{bonus}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={doubled}
            disabled={bust || frozen}
            onClick={() => setDoubled((current) => !current)}
            className={`${bonusClass} col-span-2`}
          >
            ×2
          </button>
        </div>
      </div>
      <div className="col-span-full my-[10px] grid grid-cols-6 gap-2">
        <button
          type="button"
          aria-pressed={frozen}
          disabled={bust}
          onClick={() => {
            setFrozen((current) => !current);
            setShowFreeze(!frozen);
          }}
          className="col-span-2 min-w-0 cursor-pointer rounded-[10px] border-2 border-[#e2cf9c] bg-[#fff4d6] p-[10px] aria-pressed:bg-[#f7bd2b] aria-pressed:border-[#f7bd2b] disabled:opacity-40 min-[700px]:p-4"
        >
          <AcUnitIcon
            fontSize="small"
            className="mr-1 align-middle"
            aria-hidden="true"
          />
          Freeze
        </button>
        <button
          type="button"
          aria-pressed={bust}
          disabled={frozen}
          onClick={() => setBust((current) => !current)}
          className="col-span-2 min-w-0 cursor-pointer rounded-[10px] border-2 border-[#e2cf9c] bg-[#fff4d6] p-[10px] aria-pressed:bg-[#f7bd2b] aria-pressed:border-[#f7bd2b] disabled:opacity-40 min-[700px]:p-4"
        >
          <WarningAmberIcon
            fontSize="small"
            className="mr-1 align-middle"
            aria-hidden="true"
          />
          Sballato
        </button>
        <button
          type="button"
          onClick={() =>
            onSave({ numbers, modifiers, doubled, frozen, bust, points: total })
          }
          className="col-span-2 min-w-0 cursor-pointer rounded-[10px] border-2 border-[#b92d1c] bg-[#b92d1c] p-[10px] text-[#fff4d6] min-[700px]:p-4"
        >
          <CheckCircleIcon
            fontSize="small"
            className="mr-1 align-middle"
            aria-hidden="true"
          />
          Segna punti
        </button>
        <button
          type="button"
          onClick={() => {
            setNumbers([]);
            setModifiers([]);
            setDoubled(false);
            setFrozen(false);
            setBust(false);
            setShowFreeze(false);
          }}
          className="col-span-3 block w-full cursor-pointer rounded-[10px] border-2 border-[#e2cf9c] bg-[#fff4d6] p-[10px] min-[700px]:p-4"
        >
          <CancelIcon
            fontSize="small"
            className="mr-1 align-middle"
            aria-hidden="true"
          />
          Annulla
        </button>
        <button
          type="button"
          onClick={onBack}
          className="col-span-3 block w-full cursor-pointer rounded-[10px] border-2 border-[#e2cf9c] bg-[#fff4d6] p-[10px] min-[700px]:p-4"
        >
          <ArrowBackIcon
            fontSize="small"
            className="mr-1 align-middle"
            aria-hidden="true"
          />
          Indietro
        </button>
      </div>
      {showFreeze && (
        <FreezeAnimation
          name={player.name}
          onComplete={() => setShowFreeze(false)}
        />
      )}
      <h2 className="col-span-full mt-5 mb-3 text-[1.1rem] font-semibold">
        Storico
      </h2>
      {player.history?.length || player.round ? (
        <table className="col-span-full w-full border-collapse rounded-[10px] bg-[#fff4d6] text-right">
          <thead>
            <tr>
              <th className="p-2 text-left">Turno</th>
              <th className="p-2">Punti</th>
              <th className="p-2">Totale</th>
            </tr>
          </thead>
          <tbody>
            {[
              ...(player.history ?? []),
              ...(player.round ? [player.round.points] : []),
            ].map((points, index, history) =>
              points === null ? null : (
                <tr key={index} className="border-t border-[#e2cf9c]">
                  <td className="p-2 text-left">Turno {index + 1}</td>
                  <td className="p-2">+{points}</td>
                  <td className="p-2">
                    {history
                      .slice(0, index + 1)
                      .reduce<number>((sum, value) => sum + (value ?? 0), 0)}
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      ) : (
        <p className="col-span-full my-4">Ancora nessun turno segnato.</p>
      )}
    </>
  );
}
