import Link from "next/link";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

export default function InfoPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 p-4 sm:p-8">
      <Link href="/" className="mb-4 inline-flex items-center gap-2 font-semibold hover:underline">
        <ArrowBackIcon fontSize="small" aria-hidden="true" />
        Torna al segnapunti
      </Link>
      <article className="space-y-5 rounded-[10px] border-2 border-[#e2cf9c] bg-[#fff4d6] p-5 leading-relaxed sm:p-8 sm:text-lg">
        <h1 className="font-display text-2xl text-[#b92d1c] sm:text-4xl">{title}</h1>
        {children}
      </article>
    </main>
  );
}
