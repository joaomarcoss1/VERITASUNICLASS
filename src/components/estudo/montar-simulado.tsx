"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Play } from "lucide-react";
import { DISCIPLINAS } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function MontarSimulado() {
  const router = useRouter();
  const [disc, setDisc] = useState<string[]>(["portugues", "direito-constitucional", "direito-administrativo"]);
  const [n, setN] = useState(10);
  const [regra, setRegra] = useState<"sem_penalidade" | "cebraspe">("sem_penalidade");
  const [tempo, setTempo] = useState(30);
  const alternar = (d: string) => setDisc((s) => (s.includes(d) ? s.filter((x) => x !== d) : [...s, d]));
  const pilula = (on: boolean) => cn("rounded-lg border px-3 py-2 text-[0.8125rem] font-medium transition", on ? "border-primaria bg-primaria text-primaria-texto" : "border-borda hover:bg-superficie-alta");

  return (
    <form className="space-y-5" onSubmit={(e) => {
      e.preventDefault();
      if (!disc.length) return;
      router.push(`/simulados/realizar?d=${disc.join(",")}&n=${n}&r=${regra}&t=${tempo}&titulo=${encodeURIComponent("Simulado personalizado")}`);
    }}>
      <fieldset>
        <legend className="mb-2 text-[0.8125rem] font-semibold">Disciplinas</legend>
        <div className="flex flex-wrap gap-2">
          {DISCIPLINAS.map((d) => {
            const on = disc.includes(d.id);
            return (
              <button key={d.id} type="button" aria-pressed={on} onClick={() => alternar(d.id)}
                className={cn("inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-[0.8125rem] font-medium transition", on ? "border-borda-forte bg-superficie-alta" : "border-borda text-texto-suave hover:text-texto")}>
                <span className={cn("grid h-4 w-4 place-items-center rounded border", on ? "border-transparent text-white" : "border-borda-forte")} style={on ? { background: `var(--disc-${d.id})` } : undefined}>{on && <Check className="h-3 w-3" />}</span>
                {d.nome}
              </button>
            );
          })}
        </div>
        {!disc.length && <p className="mt-2 text-[0.75rem] text-erro">Escolha ao menos uma disciplina.</p>}
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-3">
        <fieldset>
          <legend className="mb-2 text-[0.8125rem] font-semibold">Questões</legend>
          <div className="flex gap-2">{[10, 20, 30].map((v) => <button key={v} type="button" onClick={() => { setN(v); setTempo(v * 3); }} className={pilula(n === v)}>{v}</button>)}</div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-[0.8125rem] font-semibold">Tempo</legend>
          <div className="flex gap-2">{[n * 2, n * 3, n * 4].map((v) => <button key={v} type="button" onClick={() => setTempo(v)} className={pilula(tempo === v)}>{v} min</button>)}</div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-[0.8125rem] font-semibold">Correção</legend>
          <div className="flex gap-2">
            <button type="button" onClick={() => setRegra("sem_penalidade")} className={pilula(regra === "sem_penalidade")}>Comum</button>
            <button type="button" onClick={() => setRegra("cebraspe")} className={pilula(regra === "cebraspe")}>Cebraspe</button>
          </div>
        </fieldset>
      </div>
      <button type="submit" disabled={!disc.length} className="inline-flex h-11 items-center gap-2 rounded-lg bg-primaria px-5 text-[0.9375rem] font-semibold text-primaria-texto transition hover:bg-primaria/90 active:scale-[.98] disabled:opacity-50">
        <Play className="h-4 w-4" /> Iniciar simulado
      </button>
    </form>
  );
}
