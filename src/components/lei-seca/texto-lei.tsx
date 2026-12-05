import { Fragment, type ReactNode } from "react";
import type { ItemLei } from "@/conteudo/leis";
import { cn } from "@/lib/utils";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Destaca o termo buscado (sem acento, sem diferenciar maiúsculas). */
export function destacar(texto: string, termo?: string): ReactNode {
  if (!termo) return texto;
  const alvo = norm(termo);
  const base = norm(texto);
  const out: ReactNode[] = [];
  let i = 0;
  for (let j = base.indexOf(alvo); j >= 0 && alvo; j = base.indexOf(alvo, j + alvo.length)) {
    out.push(<Fragment key={`t${i}`}>{texto.slice(i, j)}</Fragment>, <mark key={`m${j}`} className="rounded bg-veritas-ouro/30 px-0.5 text-texto">{texto.slice(j, j + alvo.length)}</mark>);
    i = j + alvo.length;
  }
  out.push(<Fragment key="fim">{texto.slice(i)}</Fragment>);
  return out;
}

const RECUO = ["", "pl-4 sm:pl-6", "pl-8 sm:pl-12", "pl-12 sm:pl-16", "pl-16 sm:pl-20"];

export function ItemTexto({ it, termo }: { it: ItemLei; termo?: string }) {
  if (it.k === "h") {
    const grande = it.t === "titulo" || it.t === "livro" || it.t === "parte";
    return (
      <div className={cn("text-center", grande ? "mb-4 mt-10 first:mt-2" : it.t === "capitulo" ? "mb-3 mt-8" : "mb-2 mt-6")}>
        <p className={cn("font-semibold uppercase tracking-[0.12em] text-destaque-texto", grande ? "text-[0.8125rem]" : "text-[0.75rem]")}>{it.r}</p>
        {it.x && <p className={cn("mt-1 font-titulo font-semibold text-texto", grande ? "text-xl" : it.t === "capitulo" ? "text-lg" : "text-base")}>{it.x}</p>}
        {it.o && <p className="mt-1 text-[0.6875rem] italic text-texto-suave">({it.o})</p>}
      </div>
    );
  }
  if (it.k === "e") return <p className="mb-1 mt-5 text-[0.8125rem] font-semibold italic text-texto-suave">{it.x}</p>;
  const artigo = it.k === "a";
  return (
    <p id={artigo ? it.id : undefined} className={cn("scroll-mt-28 leading-relaxed", artigo ? "mt-4 text-[0.9375rem]" : cn("mt-1.5 text-[0.9375rem]", RECUO[it.n ?? 2]), it.c && "border-l-2 border-borda pl-3 italic text-texto-suave", it.v && "text-texto-suave")}>
      {it.r && <strong className={cn("mr-1.5 font-semibold", artigo ? "text-veritas-tinta dark:text-veritas-ouro" : "text-texto")}>{it.r}</strong>}
      <span className={cn(it.v && "line-through decoration-texto-suave/50")}>{destacar(it.x ?? "", termo)}</span>
      {it.v && !it.x && <span className="italic">(revogado)</span>}
      {it.o && <span className="ml-1.5 text-[0.75rem] italic text-texto-suave">({it.o})</span>}
    </p>
  );
}
