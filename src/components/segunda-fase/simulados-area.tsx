"use client";

import { useState } from "react";
import type { Simulado2F } from "@/conteudo/segunda-fase";
import { PecaSimulada } from "./peca-simulada";

/** Escolha entre as peças simuladas da área; cada uma guarda o próprio rascunho. */
export function SimuladosArea({ area, simulados }: { area: string; simulados: Simulado2F[] }) {
  const [atual, setAtual] = useState(0);
  return (
    <div className="space-y-3">
      <div role="tablist" aria-label="Peças simuladas" className="flex flex-wrap gap-2 text-[0.8125rem]">
        {simulados.map((s, i) => (
          <button
            key={s.titulo}
            type="button"
            role="tab"
            aria-selected={i === atual}
            onClick={() => setAtual(i)}
            className={`rounded-full border px-3 py-1 text-left transition ${i === atual ? "border-info bg-info/10 font-medium text-texto" : "border-borda text-texto-suave hover:border-borda-forte hover:text-texto"}`}
          >
            {i + 1}. {s.titulo}
          </button>
        ))}
      </div>
      <PecaSimulada key={atual} area={area} indice={atual} simulado={simulados[atual]} />
    </div>
  );
}
