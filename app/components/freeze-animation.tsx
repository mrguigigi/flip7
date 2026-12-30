export default function FreezeAnimation({
  name,
  onComplete,
}: {
  name: string;
  onComplete: () => void;
}) {
  return (
    <div
      role="status"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onComplete();
      }}
      className="freeze-effect pointer-events-none fixed inset-0 z-20 grid place-items-center overflow-hidden bg-[rgba(120,200,240,0.85)]"
    >
      {Array.from({ length: 30 }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="freeze-flake absolute -top-10 text-[2rem] text-white"
          style={{
            left: `${(index * 37) % 100}%`,
            animationDelay: `${(index % 6) * 0.08}s`,
          }}
        >
          ❄
        </span>
      ))}
      <div className="effect-pop relative text-center text-[#fff4d6]">
        <strong className="block font-display text-[4rem] [text-shadow:4px_4px_0_#123c47]">
          Freeze!
        </strong>
        <p className="text-[1.6rem]">{name}</p>
      </div>
    </div>
  );
}
