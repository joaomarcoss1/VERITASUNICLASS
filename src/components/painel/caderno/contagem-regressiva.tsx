import { CalendarClock } from "lucide-react";
import type { PainelData } from "@/lib/data/types";
import { Odometro } from "@/components/ui/odometro";

/** Contagem regressiva até a prova, com algarismos em odômetro. */
export function ContagemRegressiva({ objetivo }: { objetivo: PainelData["objetivo"] }) {
  const data = objetivo?.dataProva ? new Date(`${objetivo.dataProva}T12:00:00Z`).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short", year: "numeric" }) : null;
  return (
    <section className="cartao-premium relative flex flex-col justify-between overflow-hidden rounded-2xl border border-borda p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-texto-suave">Sua prova</p>
          <p className="mt-1 truncate text-[0.9375rem] font-semibold">{objetivo ? objetivo.titulo.split("—")[0].trim() : "Defina seu edital"}</p>
          {data && <p className="mt-0.5 text-xs text-texto-suave">{data} · {objetivo?.banca}</p>}
        </div>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-superficie-alta ring-1 ring-borda"><CalendarClock className="h-4 w-4" /></span>
      </div>
      {objetivo?.diasRestantes != null ? (
        <div className="mt-5 flex items-end gap-3">
          <div className="rounded-xl bg-veritas-tinta px-3 py-2 text-[3rem] font-semibold tracking-tight text-white shadow-inner dark:bg-superficie-alta">
            <Odometro valor={objetivo.diasRestantes} digitos={2} />
          </div>
          <p className="pb-2 text-sm leading-tight text-texto-suave">dias<br />para a prova</p>
        </div>
      ) : (
        <p className="mt-5 text-sm text-texto-suave">Escolha o edital-alvo para ativar a contagem.</p>
      )}
    </section>
  );
}
