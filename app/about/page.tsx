import type { Metadata } from "next";
import InfoPage from "../components/info-page";
import Link from "next/link";
export const metadata: Metadata = {
  title: "About | Flip7 Calculator",
  description:
    "Scopri Flip7 Calculator, il segnapunti fan-made e open source per Flip 7.",
};

export default function About() {
  return (
    <InfoPage title="About">
      <p>
        Flip7 Calculator è un segnapunti <strong>fan-made e open source</strong>
        , creato da{" "}
        <Link href="https://github.com/mrguigigi/">Luigi Cuofano</Link> e{" "}
        <Link href="https://www.francescovicidomini.dev/">
          Francesco Vicidomini
        </Link>
        .
      </p>
      <p>
        È un progetto indipendente, senza affiliazioni con l’editore del gioco.
      </p>
      <p>
        Aggiungi i giocatori e seleziona le carte di ciascuno a fine turno.
        L’app calcola i punti, applica i bonus e tiene traccia dei risultati
        fino alla vittoria.
      </p>
      <p>Il codice sorgente è disponibile con licenza MIT.</p>
      <p>
        Puoi consultarlo su{" "}
        <a
          href="https://github.com/mrguigigi/flip7"
          className="font-semibold text-[#b92d1c] underline underline-offset-4"
        >
          GitHub
        </a>
        .
      </p>
    </InfoPage>
  );
}
