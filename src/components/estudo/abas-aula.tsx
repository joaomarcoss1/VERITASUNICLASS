"use client";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { FileText, ListChecks, Network, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const ABAS = [
  { id: "video", t: "Videoaula", i: PlayCircle },
  { id: "apostila", t: "Apostila (PDF)", i: FileText },
  { id: "mapa", t: "Mapa mental", i: Network },
  { id: "exercicios", t: "Exercícios", i: ListChecks },
] as const;
type Id = (typeof ABAS)[number]["id"];

export function AbasAula({ paineis, inicial = "video", qtdExercicios, rotuloAula }: { paineis: Record<Id, ReactNode>; inicial?: Id; qtdExercicios: number; rotuloAula?: string }) {
  const [aba, setAba] = useState<Id>(inicial);
  const ref = useRef<HTMLDivElement>(null);
  const [m, setM] = useState({ left: 0, width: 0 });
  useLayoutEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>(`[data-aba="${aba}"]`);
    if (el) setM({ left: el.offsetLeft, width: el.offsetWidth });
  }, [aba]);
  return (
    <div>
      <div ref={ref} role="tablist" className="relative flex overflow-x-auto border-b border-borda">
        <span className="absolute bottom-0 h-0.5 rounded-full bg-veritas-ouro transition-all duration-500 ease-premium" style={{ left: m.left, width: m.width }} aria-hidden />
        {ABAS.map(({ id, t, i: I }) => (
          <button key={id} data-aba={id} role="tab" aria-selected={aba === id} aria-controls={`painel-${id}`} onClick={() => setAba(id)}
            className={cn("inline-flex shrink-0 items-center gap-2 whitespace-nowrap px-4 py-3 text-sm font-semibold transition-colors", aba === id ? "text-texto" : "text-texto-suave hover:text-texto")}>
            <I className="h-4 w-4" /> {id === "video" && rotuloAula ? rotuloAula : t}
            {id === "exercicios" && <span className="num rounded-full bg-superficie-alta px-1.5 text-[0.6875rem]">{qtdExercicios}</span>}
          </button>
        ))}
      </div>
      {ABAS.map(({ id }) => (
        <div key={id} id={`painel-${id}`} role="tabpanel" hidden={aba !== id} className="pt-6 animate-sobe-fade">{paineis[id]}</div>
      ))}
    </div>
  );
}
