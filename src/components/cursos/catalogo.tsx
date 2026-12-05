"use client";
import { useMemo, useRef, useLayoutEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Briefcase, ChevronDown, Plus, Search } from "lucide-react";
import { ABAS, CARREIRAS, COR_CARREIRA, DISCIPLINAS_CARREIRA, PREPARATORIOS, type Aba, type Carreira } from "@/lib/data/catalogo";
import { cn } from "@/lib/utils";
import { BrasaoOrgao } from "./brasao";

/** Catálogo de preparatórios: busca, carreira, abas com marcador deslizante e grade de órgãos. */
export function Catalogo({ cursosPorDisciplina = {} }: { cursosPorDisciplina?: Record<string, number> }) {
  const params = useSearchParams();
  const [busca, setBusca] = useState(params.get("busca") ?? "");
  const [carreira, setCarreira] = useState<Carreira | "todas">("todas");
  const [aba, setAba] = useState<Aba>("procurados");
  const abasRef = useRef<HTMLDivElement>(null);
  const [marcador, setMarcador] = useState({ left: 0, width: 0 });

  useLayoutEffect(() => {
    const el = abasRef.current?.querySelector<HTMLElement>(`[data-aba="${aba}"]`);
    if (el) setMarcador({ left: el.offsetLeft, width: el.offsetWidth });
  }, [aba]);

  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return PREPARATORIOS.filter((p) => (q ? `${p.nome} ${p.sigla}`.toLowerCase().includes(q) : p.abas.includes(aba)) && (carreira === "todas" || p.carreira === carreira));
  }, [busca, carreira, aba]);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 md:grid-cols-[1fr_280px]">
        <label className="relative">
          <span className="sr-only">Buscar cursos</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-texto-suave" />
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar cursos, órgãos ou cargos…"
            className="h-12 w-full rounded-xl border border-borda bg-superficie pl-11 pr-4 text-sm shadow-[0_1px_0_rgb(var(--borda))] transition placeholder:text-texto-suave/80 focus:border-veritas-ouro focus:outline-none focus:ring-4 focus:ring-veritas-ouro/15" />
        </label>
        <label className="relative">
          <span className="sr-only">Carreira</span>
          <span className="pointer-events-none absolute inset-y-1 left-1 grid w-10 place-items-center rounded-lg bg-veritas-tinta text-veritas-ouro"><Briefcase className="h-4 w-4" /></span>
          <select value={carreira} onChange={(e) => setCarreira(e.target.value as Carreira | "todas")}
            className="h-12 w-full appearance-none rounded-xl border border-borda bg-superficie pl-14 pr-10 text-sm shadow-[0_1px_0_rgb(var(--borda))] focus:border-veritas-ouro focus:outline-none focus:ring-4 focus:ring-veritas-ouro/15">
            {CARREIRAS.map((c) => <option key={c.v} value={c.v}>{c.t}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-texto-suave" />
        </label>
      </div>

      {/* Abas */}
      <div ref={abasRef} className="relative flex overflow-x-auto rounded-xl border border-borda bg-superficie p-1 shadow-[0_1px_0_rgb(var(--borda))]" role="tablist">
        <span className="absolute inset-y-1 rounded-lg bg-veritas-tinta transition-all duration-500 ease-premium dark:bg-superficie-alta" style={{ left: marcador.left, width: marcador.width }} aria-hidden />
        {ABAS.map((a) => (
          <button key={a.v} data-aba={a.v} role="tab" aria-selected={aba === a.v} onClick={() => { setAba(a.v); setBusca(""); }}
            className={cn("relative z-10 flex-1 whitespace-nowrap rounded-lg px-4 py-2.5 text-[0.8125rem] font-semibold transition-colors duration-300", aba === a.v && !busca ? "text-white dark:text-texto" : "text-texto-suave hover:text-texto")}>
            {a.t}
          </button>
        ))}
      </div>

      <p className="text-xs text-texto-suave">{busca ? `${lista.length} resultado(s) para “${busca}”` : `${lista.length} preparatórios`}</p>

      <div key={`${aba}-${carreira}-${busca}`} className="escalonado grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
        {lista.map((p) => (
          <Link key={p.id} href={`/cursos/concurso/${p.id}`} className="cartao-premium group flex flex-col items-center rounded-2xl border border-borda p-5 text-center">
            <BrasaoOrgao sigla={p.sigla} cor={COR_CARREIRA[p.carreira]} className="h-20 w-auto transition-transform duration-500 ease-premium group-hover:-translate-y-1 group-hover:scale-105" />
            <h3 className="mt-4 line-clamp-2 min-h-[2.5rem] text-[0.8125rem] font-semibold leading-snug">{p.nome}</h3>
            <p className="mt-1 text-xs text-texto-suave">{DISCIPLINAS_CARREIRA[p.carreira].reduce((n, d) => n + (cursosPorDisciplina[d] ?? 0), 0)} cursos{p.banca ? ` · ${p.banca}` : ""}{p.vagas ? ` · ${p.vagas.toLocaleString("pt-BR")} vagas` : ""}</p>
            <span className="mt-4 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-borda text-[0.8125rem] font-semibold transition-colors duration-300 group-hover:border-veritas-tinta group-hover:bg-veritas-tinta group-hover:text-white dark:group-hover:bg-veritas-ouro dark:group-hover:text-veritas-tinta">
              Acessar cursos <Plus className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-90" />
            </span>
          </Link>
        ))}
        {lista.length === 0 && <p className="col-span-full rounded-xl border border-dashed border-borda-forte py-12 text-center text-sm text-texto-suave">Nenhum preparatório encontrado. Tente outra busca ou carreira.</p>}
      </div>
    </div>
  );
}
