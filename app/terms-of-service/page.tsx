import type { Metadata } from "next";
import InfoPage from "../components/info-page";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service | Flip7 Calculator",
  description:
    "Condizioni d’uso e trattamento dei dati di gioco in Flip7 Calculator.",
};

export default function TermsOfService() {
  return (
    <InfoPage title="Terms of Service">
      <section>
        <h2 className="mb-1 text-xl font-semibold">Quali dati inserire</h2>
        <p>
          Per giocare bastano un soprannome per ogni giocatore e le carte del
          turno. L’app non richiede dati sensibili. Evita di inserirli nel campo
          del nome e scegli un soprannome che non ti identifichi.
        </p>
      </section>
      <section>
        <h2 className="mb-1 text-xl font-semibold">
          Dove restano i dati della partita
        </h2>
        <p>
          Nomi, carte e punteggi restano{" "}
          <strong>solo nella memoria del browser</strong> sul tuo dispositivo.
          L’app li usa per calcolare i punti e mostrare lo storico dei turni. Se
          ricarichi la pagina o chiudi la scheda, perdi la partita.
        </p>
      </section>
      <section>
        <h2 className="mb-1 text-xl font-semibold">Cosa riceve il server</h2>
        <p>
          Flip7 Calculator è ospitata su{" "}
          <Link href="https://vercel.com/">Vercel</Link>. Il server fornisce le
          pagine e le risorse dell’app. Non riceve, elabora o conserva i dati
          che inserisci durante la partita.
        </p>
        <p className="mt-3">
          Per visualizzare le pagine, il browser invia richieste tecniche al
          server e a Google Fonts per caricare i caratteri. Queste richieste
          includono l’indirizzo IP, senza i dati della partita.
        </p>
      </section>
    </InfoPage>
  );
}
