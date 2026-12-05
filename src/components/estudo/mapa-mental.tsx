"use client";
import { useState } from "react";
import { ChevronRight, Maximize2, Minimize2 } from "lucide-react";
import type { NoMapa } from "@/conteudo";
import { cn } from "@/lib/utils";

const CORES = ["var(--disc-direito-constitucional)", "var(--disc-portugues)", "var(--disc-direito-administrativo)", "var(--disc-raciocinio-logico)", "var(--disc-informatica)", "var(--disc-direito-penal)"];

function Ramo({ no, cor, aberto, nivel }: { no: NoMapa; cor: string; aberto: boolean; nivel: number }) {
  const [abrir, setAbrir] = useState(aberto);
  const filhos = no.f.length > 0;
  return (
    <li className="relative">
      <button
        type="button"
        onClick={() => filhos && setAbrir((v) => !v)}
        aria-expanded={filhos ? abrir : undefined}
        className={cn("group flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[0.875rem] leading-snug transition", filhos ? "cursor-pointer hover:bg-superficie-alta" : "cursor-default")}
      >
        <span className="h-2 w-2 shrink-0 rounded-full ring-2 ring-superficie" style={{ background: nivel === 0 ? cor : `color-mix(in srgb, ${cor} 55%, transparent)` }} aria-hidden />
        <span className={cn(nivel === 0 && "font-medium")}>{no.t}</span>
        {filhos && <ChevronRight className={cn("ml-auto h-3.5 w-3.5 shrink-0 text-texto-suave transition-transform", abrir && "rotate-90")} />}
      </button>
      {filhos && abrir && (
        <ul className="ml-[0.8rem] border-l pl-3 animate-sobe-fade" style={{ borderColor: `color-mix(in srgb, ${cor} 35%, transparent)` }}>
          {no.f.map((f, i) => <Ramo key={i} no={f} cor={cor} aberto={aberto} nivel={nivel + 1} />)}
        </ul>
      )}
    </li>
  );
}

/** Mapa mental interativo: tema central e ramos recolhíveis, cada um com sua cor. */
export function MapaMental({ raiz }: { raiz: NoMapa }) {
  const [tudo, setTudo] = useState(true);
  const [chave, setChave] = useState(0);
  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button type="button" onClick={() => { setTudo((v) => !v); setChave((k) => k + 1); }} className="inline-flex items-center gap-1.5 rounded-lg border border-borda px-3 py-1.5 text-[0.8125rem] font-medium hover:bg-superficie-alta">
          {tudo ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />} {tudo ? "Recolher tudo" : "Expandir tudo"}
        </button>
      </div>
      <div className="relative">
        <div className="mx-auto mb-6 w-fit rounded-2xl bg-veritas-tinta px-6 py-3 text-center font-titulo text-xl font-semibold text-white shadow-[0_8px_24px_-12px_rgba(14,27,46,.6)] dark:bg-superficie-alta dark:text-texto">
          {raiz.t}
        </div>
        <div key={chave} className="escalonado grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {raiz.f.map((r, i) => {
            const cor = CORES[i % CORES.length];
            return (
              <section key={i} className="rounded-2xl border border-borda bg-superficie p-3" style={{ boxShadow: `inset 0 3px 0 ${cor}` }}>
                <h3 className="px-2 pb-1 pt-1 text-[0.9375rem] font-semibold">{r.t}</h3>
                {r.f.length > 0 && <ul>{r.f.map((f, j) => <Ramo key={j} no={f} cor={cor} aberto={tudo} nivel={0} />)}</ul>}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
