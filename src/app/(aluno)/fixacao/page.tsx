import type { Metadata } from "next";
import Link from "next/link";
import { BrainCircuit, PartyPopper } from "lucide-react";
import { QUESTOES, publica } from "@/conteudo";
import { getProgresso } from "@/lib/progresso";
import { CabecalhoPagina } from "@/components/ui/card";
import { QuestaoCartao } from "@/components/estudo/questao";
import { botaoClasses } from "@/components/ui/button";

export const metadata: Metadata = { title: "Revisão" };
export const dynamic = "force-dynamic";

/** Revisão dos erros: toda questão errada volta aqui até ser acertada (no banco, com repetição espaçada). */
export default async function FixacaoPage() {
  const prog = await getProgresso();
  const erradas = QUESTOES.filter((q) => prog.respostas[q.id] && !prog.respostas[q.id].c);
  const vencidas = QUESTOES.filter((q) => prog.revisar.includes(q.id) && !erradas.includes(q));
  const fila = [...erradas, ...vencidas];
  const resolvidas = Object.keys(prog.respostas).length;
  return (
    <div className="escalonado space-y-6">
      <CabecalhoPagina sobretitulo="Ciclo Veritas · Revisar" titulo="Revisão" descricao="Erros e acertos sem certeza voltam aqui. A cada acerto seguro, a questão some e volta mais tarde: 1, 3, 7, 21 e 60 dias. Acerto no chute não avança o intervalo."
        acoes={<div className="flex items-center gap-2 rounded-xl border border-borda bg-superficie px-4 py-2.5"><BrainCircuit className="h-5 w-5 text-revisar" /><span className="num text-xl font-semibold">{fila.length}</span><span className="text-[0.75rem] text-texto-suave">para revisar</span></div>} />
      {fila.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-borda-forte p-10 text-center">
          <PartyPopper className="mx-auto h-8 w-8 text-veritas-ouro" />
          <p className="mt-3 font-semibold">{resolvidas ? "Nenhum erro pendente. Excelente!" : "Ainda não há o que revisar"}</p>
          <p className="mt-1 text-sm text-texto-suave">{resolvidas ? "Continue resolvendo questões: o que você errar aparece aqui." : "Resolva questões no banco ou nas aulas; os erros entram automaticamente na fixação."}</p>
          <Link href="/questoes?s=nao" className={botaoClasses("primaria", "mt-4")}>Resolver questões</Link>
        </div>
      ) : (
        <div className="space-y-5">{fila.map((q, i) => <QuestaoCartao key={q.id} q={publica(q)} numero={i + 1} origem="revisao" confianca="obrigatoria" anterior={prog.respostas[q.id]} />)}</div>
      )}
    </div>
  );
}
