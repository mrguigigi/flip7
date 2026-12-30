import PlayerForm from "./components/player-form";

export default function Home() {
  return (
    <>
      <main className="mx-auto w-full max-w-[480px] flex-[1_0_auto] p-4 min-[700px]:grid min-[700px]:max-w-[900px] min-[700px]:grid-cols-2 min-[700px]:content-start min-[700px]:gap-x-[14px] min-[700px]:p-6 min-[700px]:text-xl">
        <PlayerForm />
      </main>
      <footer className="sticky bottom-0 z-[5] bg-[#123c47] p-[10px] pb-[calc(10px+env(safe-area-inset-bottom,0px))] text-center text-[#fff4d6]">
        © 2026 Luigi Cuofano
      </footer>
    </>
  );
}
