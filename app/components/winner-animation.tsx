const colors = [
  "#19bcd6",
  "#f4695c",
  "#ffe135",
  "#e0218a",
  "#f39a1e",
  "#fff4d6",
];

export default function WinnerAnimation({
  name,
  points,
  onClose,
}: {
  name: string;
  points: number;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-30 grid place-items-center overflow-hidden bg-[rgba(9,45,52,0.85)] p-5">
      {Array.from({ length: 70 }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="winner-confetti absolute -top-5 h-4 w-[10px]"
          style={{
            left: `${(index * 37) % 100}%`,
            backgroundColor: colors[index % colors.length],
            animationDelay: `-${(index % 30) / 10}s`,
            animationDuration: `${2 + (index % 20) / 10}s`,
          }}
        />
      ))}
      <div
        role="status"
        className="effect-pop relative max-w-full rounded-3xl border-[6px] border-[#f7bd2b] bg-[#fff4d6] px-8 py-6 text-center text-[#123c47]"
      >
        <span aria-hidden="true" className="text-[5rem]">
          🏆
        </span>
        <p className="my-1 text-[1.4rem]">Vince</p>
        <strong className="holo block font-display text-5xl font-normal [overflow-wrap:anywhere]">
          {name}
        </strong>
        <p className="my-1 text-[1.4rem]">{points} punti</p>
        <button
          type="button"
          onClick={onClose}
          className="mt-3 cursor-pointer rounded-[10px] border-2 border-[#e2cf9c] bg-[#fff4d6] p-[10px] min-[700px]:p-4"
        >
          Vedi la classifica
        </button>
      </div>
    </div>
  );
}
