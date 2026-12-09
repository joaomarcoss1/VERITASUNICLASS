import type { Metadata } from "next";
import Link from "next/link";
import { Gauge } from "lucide-react";
import { publica } from "@/conteudo";
import { getProgresso } from "@/lib/progresso";
import { getAlvo } from "@/lib/data/alvo";
import { diagnosticoDoAluno } from "@/lib/data/ciclo";
import { nomeDisciplina } from "@/lib/catalog";
import { CabecalhoPagina } from "@/components/ui/card";
import { Barra } from "@/components/ui/progress";
import { QuestaoCartao } from "@/components/estudo/questao";
import { botaoClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Diagnóstico" };
export const dynamic = "force-dynamic";

/** Etapa "Diagnosticar": mede o ponto de partida nas disciplinas do objetivo. */
export default async function DiagnosticoPage() {
  const [prog, alvo] = await Promise.all([getProgresso(), getAlvo()]);
  const diag = diagnosticoDoAluno(alvo.pesos, prog);
  const ordenado = [...diag.porDisciplina].sort((a, b) => a.acertos / Math.max(1, a.respondidas) - b.acertos / Math.max(1, b.respondidas));
  const prioridade = ordenado.filter((d) => d.respondidas && d.acertos / d.respondidas < 0.6).slice(0, 3);

  return (
    <div className="escalonado space-y-6">
      <CabecalhoPagina
        sobretitulo="Ciclo Veritas · Diagnosticar"
        titulo="Diagnóstico inicial"
        descricao={`${diag.total} questões de dificuldade média nas disciplinas de ${alvo.titulo}. Não é prova: o resultado só serve para montar o seu plano. Se não souber, marque "Chutei".`}
        acoes={
          <div className="flex items-center gap-3 rounded-xl border border-borda bg-superficie px-4 py-2.5">
            <Gauge className="h-5 w-5 text-info" />
            <span className="num text-xl font-semibold">{diag.respondidas}/{diag.total}</span>
            <span className="text-[0.75rem] text-texto-suave">respondidas</span>
          </div>
        }
      />

      {diag.respondidas > 0 && (
        <section className="cartao-premium rounded-2xl border border-borda p-5 sm:p-6" aria-labelledby="res-diag">
          <h2 id="res-diag" className="text-[1.0625rem] font-semibold">{diag.concluido ? "Seu ponto de partida" : "Resultado parcial"}</h2>
          <ul className="mt-4 grid gap-x-8 gap-y-3 md:grid-cols-2">
            {diag.porDisciplina.map((d) => {
              const taxa = d.respondidas ? d.acertos / d.respondidas : 0;
              return (
                <li key={d.disciplina} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
                  <span className="truncate text-sm font-medium">{nomeDisciplina(d.disciplina)}</span>
                  <span className={cn("num text-sm font-semibold", d.respondidas === 0 ? "text-texto-suave" : taxa >= 0.7 ? "text-acerto" : taxa >= 0.4 ? "text-texto" : "text-erro")}>
                    {d.respondidas ? `${d.acertos}/${d.respondidas}` : "—"}
                  </span>
                  <Barra valor={taxa} rotulo={`Acerto em ${nomeDisciplina(d.disciplina)}`} className="col-span-2 h-1.5" cor={`var(--disc-${d.disciplina})`} />
                </li>
              );
            })}
          </ul>
          {diag.concluido && (
            <div className="mt-5 border-t border-borda pt-4 text-sm">
              {prioridade.length ? (
                <p>Comece por <strong>{prioridade.map((d) => nomeDisciplina(d.disciplina)).join(", ")}</strong>: o bloco do dia vai priorizar esses assuntos e o plano semanal dá mais tempo a quem tem mais peso e menos domínio.</p>
              ) : (
                <p>Bom ponto de partida em todas as disciplinas. O bloco do dia vai equilibrar a prática pelo peso de cada uma.</p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/praticar" className={botaoClasses("primaria")}>Fazer o bloco do dia</Link>
                <Link href="/rotina" className={botaoClasses("secundaria")}>Ver o plano semanal</Link>
              </div>
            </div>
          )}
        </section>
      )}

      {diag.total === 0 ? (
        <p className="rounded-2xl border border-dashed border-borda-forte p-10 text-center text-sm text-texto-suave">Ainda não há questões para as disciplinas do seu objetivo.</p>
      ) : (
        <div className="space-y-5">
          {diag.questoes.map((q, i) => <QuestaoCartao key={q.id} q={publica(q)} numero={i + 1} origem="diagnostico" confianca="obrigatoria" anterior={prog.respostas[q.id]} />)}
        </div>
      )}
    </div>
  );
}
