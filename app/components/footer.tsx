import Link from "next/link";

export default function Footer() {
  return (
    <footer className="sticky bottom-0 z-[5] flex flex-wrap items-center justify-center gap-x-6 gap-y-1 bg-[#123c47] p-[10px] pb-[calc(10px+env(safe-area-inset-bottom,0px))] text-center text-sm text-[#fff4d6] sm:text-base">
      <p>
        <Link href="https://github.com/mrguigigi/flip7">Flip7 Calculator</Link>{" "}
        © 2026 <Link href="https://github.com/mrguigigi">Luigi Cuofano</Link>,{" "}
        <Link href="https://www.francescovicidomini.dev/">
          Francesco Vicidomini
        </Link>
      </p>
      <nav aria-label="Informazioni" className="flex gap-4 underline underline-offset-4">
        <Link href="/about">About</Link>
        <Link href="/terms-of-service">Terms of Service</Link>
      </nav>
    </footer>
  );
}
