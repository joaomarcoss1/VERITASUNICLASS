import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { PassoDoDia } from "@/lib/metodo";
import { cn } from "@/lib/utils";

/** Ciclo Veritas do dia: a sequência que o aluno segue, com o que já foi feito. */
export function CicloHoje({ passos, feitos, total }: { passos: PassoDoDia[]; feitos: number; total: number }) {
  const proximo = passos.find((p) => !p.feito);
  return (
    <section className="cartao-premium overflow-hidden rounded-2xl border border-borda" aria-labelledby="ciclo-hoje">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-borda px-5 py-4 sm:px-6">
        <div>
          <p className="sobrelinha">Ciclo Veritas</p>
          <h2 id="ciclo-hoje" className="mt-1 text-[1.25rem] font-semibold leading-tight">
            {feitos === total ? "Ciclo de hoje completo" : proximo ? `Próximo passo: ${proximo.titulo.toLowerCase()}` : "Seu ciclo de hoje"}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="num text-sm font-semibold">{feitos}/{total}</span>
          <div className="flex gap-1" aria-hidden>
            {passos.map((p) => <span key={p.id} className={cn("h-1.5 w-6 rounded-full", p.feito ? "bg-acerto" : "bg-borda-forte/60")} />)}
          </div>
          <Link href="/metodo" className="text-[0.8125rem] font-semibold text-info hover:underline">Como funciona</Link>
        </div>
      </header>
      <ol className={cn("grid gap-px bg-borda sm:grid-cols-2", passos.length >= 5 ? "xl:grid-cols-5" : "xl:grid-cols-4")}>
        {passos.map((p, i) => {
          const atual = p === proximo;
          return (
            <li key={p.id} className={cn("bg-superficie", atual && "bg-[color-mix(in_srgb,rgb(var(--info))_6%,rgb(var(--superficie)))]", i === passos.length - 1 && passos.length % 2 === 1 && "sm:col-span-2 xl:col-span-1")}>
              <Link href={p.href} className="group flex h-full flex-col gap-2 px-5 py-4 transition hover:bg-superficie-alta/60 sm:px-6">
                <span className="flex items-center gap-2.5">
                  <span className={cn("num grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[0.75rem] font-bold", p.feito ? "border-acerto bg-acerto text-white" : atual ? "border-info text-info" : "border-borda-forte text-texto-suave")}>
                    {p.feito ? <Check className="h-3.5 w-3.5" /> : i + 1}
                  </span>
                  <span className="font-semibold">{p.titulo}</span>
                </span>
                <span className="text-[0.8125rem] leading-snug text-texto-suave">{p.detalhe}</span>
                <span className={cn("mt-auto inline-flex items-center gap-1 pt-1 text-[0.8125rem] font-semibold", p.feito ? "text-texto-suave" : "text-info")}>
                  {p.feito ? "Feito" : p.acao} {!p.feito && <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
