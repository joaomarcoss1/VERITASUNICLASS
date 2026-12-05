"use client";
import { useState } from "react";
import { ChevronRight, Quote } from "lucide-react";
import { SimboloVeritas } from "@/components/brand/logo";

const FRASES = [
  { t: "Se você quer chegar onde a maioria não chega, faça o que a maioria não faz.", a: "Provérbio do concurseiro" },
  { t: "A disciplina é a ponte entre metas e realizações.", a: "Jim Rohn" },
  { t: "Não é sobre ter tempo. É sobre fazer tempo.", a: "Anônimo" },
  { t: "O sucesso é a soma de pequenos esforços repetidos dia após dia.", a: "Robert Collier" },
  { t: "Quem conhece os próprios erros já está à frente.", a: "Veritas" },
  { t: "Estude enquanto eles dormem, e um dia viva o que eles sonham.", a: "Anônimo" },
];

/** Frase do dia: muda a cada dia; o aluno pode folhear as próximas. */
export function FraseDoDia() {
  const inicial = Math.floor(Date.now() / 864e5) % FRASES.length;
  const [i, setI] = useState(inicial);
  const f = FRASES[i];
  return (
    <section className="cartao-premium relative flex min-h-[220px] flex-col overflow-hidden rounded-2xl border border-borda bg-veritas-tinta p-6 text-white">
      <SimboloVeritas className="pointer-events-none absolute -bottom-10 -right-8 h-40 w-40 opacity-[.08]" cor="ouro" />
      <div className="flex items-center justify-between">
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-veritas-ouro">Frase do dia</p>
        <Quote className="h-5 w-5 text-veritas-ouro/60" />
      </div>
      <blockquote key={i} className="relative mt-4 flex-1 animate-sobe-fade">
        <p className="font-titulo text-[1.5rem] font-medium italic leading-snug text-white">“{f.t}”</p>
        <footer className="mt-3 text-xs text-slate-300">— {f.a}</footer>
      </blockquote>
      <button onClick={() => setI((x) => (x + 1) % FRASES.length)} className="relative mt-4 inline-flex items-center gap-1 self-start rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-slate-200 transition hover:border-veritas-ouro/60 hover:text-white">
        Outra frase <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </section>
  );
}
