import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ClipboardList, ListChecks } from "lucide-react";
import { CURSOS, QUESTOES, aulasDoCurso } from "@/conteudo";
import { COR_CARREIRA, DISCIPLINAS_CARREIRA, preparatorioPorId } from "@/lib/data/catalogo";
import { nomeDisciplina } from "@/lib/catalog";
import { getProgresso } from "@/lib/progresso";
import { BrasaoOrgao } from "@/components/cursos/brasao";
import { CursoCartao } from "@/components/estudo/curso-cartao";
import { botaoClasses } from "@/components/ui/button";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  return { title: preparatorioPorId((await params).id)?.nome ?? "Preparatório" };
}

export default async function ConcursoPage({ params }: { params: Promise<{ id: string }> }) {
  const p = preparatorioPorId((await params).id);
  if (!p) notFound();
  const prog = await getProgresso();
  const disc = DISCIPLINAS_CARREIRA[p.carreira];
  const cursos = CURSOS.filter((c) => aulasDoCurso(c).some((a) => disc.includes(a.disciplina)));
  const cebraspe = p.banca === "Cebraspe";
  const simulado = `/simulados/realizar?d=${disc.join(",")}&n=20&r=${cebraspe ? "cebraspe" : "sem_penalidade"}&t=40&titulo=${encodeURIComponent(`Simulado ${p.sigla}`)}`;

  return (
    <div className="escalonado space-y-6">
      <Link href="/cursos" className="inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-texto-suave hover:text-texto"><ArrowLeft className="h-4 w-4" /> Catálogo</Link>
      <header className="cartao-premium flex flex-wrap items-center gap-6 rounded-2xl border border-borda p-6 sm:p-8">
        <BrasaoOrgao sigla={p.sigla} cor={COR_CARREIRA[p.carreira]} className="h-24 w-auto" />
        <div className="min-w-0 flex-1">
          <p className="sobrelinha">Preparatório{p.banca ? ` · banca ${p.banca}` : ""}{p.vagas ? ` · ${p.vagas.toLocaleString("pt-BR")} vagas` : ""}</p>
          <h1 className="titulo-institucional mt-1.5 text-[1.625rem] leading-tight sm:text-[1.875rem]">{p.nome}</h1>
          <p className="mt-2 text-sm text-texto-suave">Trilha com as disciplinas da base comum do edital: aulas, apostilas, questões comentadas e simulados.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={simulado} className={botaoClasses("primaria")}><ClipboardList className="h-4 w-4" /> Fazer simulado {p.sigla}</Link>
            <Link href={`/questoes${cebraspe ? "?b=Cebraspe" : ""}`} className={botaoClasses("secundaria")}><ListChecks className="h-4 w-4" /> Resolver questões</Link>
          </div>
        </div>
      </header>

      <section>
        <h2 className="mb-3 text-[0.9375rem] font-semibold">Disciplinas do edital</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {disc.map((d) => {
            const qs = QUESTOES.filter((q) => q.disciplina === d);
            const feitas = qs.filter((q) => prog.respostas[q.id]);
            const certas = feitas.filter((q) => prog.respostas[q.id].c).length;
            return (
              <Link key={d} href={`/questoes?d=${d}`} className="cartao-premium group flex items-center gap-3 rounded-xl border border-borda p-4">
                <span className="h-10 w-1.5 rounded-full" style={{ background: `var(--disc-${d})` }} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{nomeDisciplina(d)}</p>
                  <p className="text-[0.75rem] text-texto-suave">{feitas.length}/{qs.length} questões · {feitas.length ? Math.round((100 * certas) / feitas.length) : 0}% de acerto</p>
                </div>
                <span className="text-[0.8125rem] font-semibold text-info opacity-0 transition group-hover:opacity-100">Treinar →</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-[0.9375rem] font-semibold">Cursos da trilha</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{cursos.map((c) => <CursoCartao key={c.slug} c={c} feitas={prog.aulas} />)}</div>
      </section>
    </div>
  );
}
