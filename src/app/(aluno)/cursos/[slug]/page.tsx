import { CERTIFICADOS_ATIVOS } from "@/lib/recursos";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Circle, Clock3, FileText, ListChecks, Network, PlayCircle } from "lucide-react";
import { QUESTOES, aulasDoCurso, cursoPorSlug, questoesDoCurso } from "@/conteudo";
import { DOMINIO_MINIMO, dominioDoModulo } from "@/lib/metodo";
import { cn } from "@/lib/utils";
import { getProgresso } from "@/lib/progresso";
import { Anel } from "@/components/ui/progress";
import { BotaoCertificado } from "@/components/estudo/acoes";
import { corCurso } from "@/components/estudo/curso-cartao";
import { botaoClasses } from "@/components/ui/button";
import { nomeDisciplina } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return params.then(({ slug }) => ({ title: cursoPorSlug(slug)?.titulo ?? "Curso" }));
}

export default async function CursoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = cursoPorSlug(slug);
  if (!c) notFound();
  const prog = await getProgresso();
  const aulas = aulasDoCurso(c);
  const feitas = aulas.filter((a) => prog.aulas.includes(a.id)).length;
  const prox = aulas.findIndex((a) => !prog.aulas.includes(a.id));
  const cert = prog.certificados.find((x) => x.curso === c.slug);
  const cor = corCurso(c);
  let n = 0;

  return (
    <div className="escalonado space-y-6">
      <Link href="/cursos" className="inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-texto-suave hover:text-texto"><ArrowLeft className="h-4 w-4" /> Meus cursos</Link>

      <header className="cartao-premium relative overflow-hidden rounded-2xl border border-borda p-6 sm:p-8">
        <span className="absolute inset-x-0 top-0 h-1" style={{ background: cor }} aria-hidden />
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="min-w-0 max-w-2xl">
            <p className="sobrelinha">{nomeDisciplina(aulas[0].disciplina)} · Curso Veritas</p>
            <h1 className="titulo-institucional mt-1.5 text-[1.75rem] leading-tight sm:text-[2rem]">{c.titulo}</h1>
            <p className="mt-2 text-sm text-texto-suave">{c.descricao}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-[0.8125rem] text-texto-suave">
              <span className="inline-flex items-center gap-1.5"><Clock3 className="h-4 w-4" />{c.horas} horas</span>
              <span className="inline-flex items-center gap-1.5"><PlayCircle className="h-4 w-4" />{aulas.length} aulas</span>
              <span className="inline-flex items-center gap-1.5"><ListChecks className="h-4 w-4" />{questoesDoCurso(c).length} exercícios comentados</span>
            </div>
            <div className="mt-5 flex flex-wrap items-start gap-3">
              <Link href={`/cursos/${c.slug}/aula/${prox >= 0 ? prox + 1 : 1}`} className={botaoClasses("primaria")}>
                <PlayCircle className="h-4 w-4" /> {feitas === 0 ? "Começar a 1ª aula" : prox >= 0 ? `Continuar na aula ${prox + 1}` : "Revisar desde o início"}
              </Link>
              {CERTIFICADOS_ATIVOS && <BotaoCertificado slug={c.slug} liberado={feitas === aulas.length} codigo={cert?.codigo} />}
            </div>
          </div>
          <Anel valor={feitas / aulas.length} tamanho={128} cor={cor} rotulo={`${feitas} de ${aulas.length} aulas concluídas`}>
            <span className="num text-2xl font-semibold">{Math.round((100 * feitas) / aulas.length)}%</span>
            <span className="text-[0.6875rem] text-texto-suave">{feitas}/{aulas.length} aulas</span>
          </Anel>
        </div>
      </header>

      <div className="space-y-5">
        {c.modulos.map((m, mi) => {
          const chaves = new Set(m.aulas.map((a) => `${a.disciplina}|${a.assunto}`));
          const dom = dominioDoModulo(QUESTOES.filter((q) => chaves.has(`${q.disciplina}|${q.assunto}`)), prog.respostas);
          return (
          <section key={m.id} className="cartao-premium overflow-hidden rounded-2xl border border-borda">
            <h2 className="flex flex-wrap items-center gap-3 border-b border-borda bg-superficie-alta/50 px-5 py-3 text-[0.9375rem] font-semibold">
              <span className="num grid h-6 w-6 place-items-center rounded-full bg-primaria text-[0.6875rem] text-primaria-texto">{mi + 1}</span> <span className="min-w-0 flex-1">{m.titulo}</span>
              <span title={`Domínio do módulo: acerto nas questões dos assuntos deste módulo. Meta: ${Math.round(DOMINIO_MINIMO * 100)}%.`}
                className={cn("rounded-full px-2.5 py-0.5 text-[0.75rem] font-semibold", dom.status === "dominado" ? "bg-acerto/10 text-acerto" : dom.status === "revisar" ? "bg-revisar/10 text-revisar" : "bg-superficie-alta text-texto-suave")}>
                {dom.status === "dominado" ? `Dominado · ${Math.round(dom.taxa * 100)}%` : dom.status === "revisar" ? `Revise antes de avançar · ${Math.round(dom.taxa * 100)}%` : `Domínio: responda ${Math.max(1, Math.min(4, dom.total) - dom.respondidas)} questão(ões)`}
              </span>
            </h2>
            <ol>
              {m.aulas.map((a) => {
                n += 1;
                const ok = prog.aulas.includes(a.id);
                return (
                  <li key={a.id} className="border-b border-borda last:border-0">
                    <Link href={`/cursos/${c.slug}/aula/${n}`} className="group flex items-center gap-4 px-5 py-3.5 transition hover:bg-superficie-alta/60">
                      {ok ? <CheckCircle2 className="h-5 w-5 shrink-0 text-acerto" /> : <Circle className="h-5 w-5 shrink-0 text-borda-forte" />}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium"><span className="num text-texto-suave">Aula {n} · </span>{a.titulo}</p>
                        <p className="mt-0.5 flex flex-wrap gap-3 text-[0.75rem] text-texto-suave">
                          <span className="inline-flex items-center gap-1"><PlayCircle className="h-3.5 w-3.5" />{a.min} min</span>
                          <span className="inline-flex items-center gap-1"><FileText className="h-3.5 w-3.5" />Apostila</span>
                          <span className="inline-flex items-center gap-1"><Network className="h-3.5 w-3.5" />Mapa mental</span>
                        </p>
                      </div>
                      <span className="text-[0.8125rem] font-semibold text-info opacity-0 transition group-hover:opacity-100">{ok ? "Revisar" : "Assistir"} →</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
          );
        })}
      </div>
    </div>
  );
}
