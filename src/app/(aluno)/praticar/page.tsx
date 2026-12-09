import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Shuffle } from "lucide-react";
import { publica } from "@/conteudo";
import { getProgresso } from "@/lib/progresso";
import { getAlvo } from "@/lib/data/alvo";
import { blocoDoDia, inicioDoDia } from "@/lib/data/ciclo";
import { nomeDisciplina } from "@/lib/catalog";
import { CabecalhoPagina } from "@/components/ui/card";
import { Barra } from "@/components/ui/progress";
import { QuestaoCartao } from "@/components/estudo/questao";
import { botaoClasses } from "@/components/ui/button";

export const metadata: Metadata = { title: "Bloco do dia" };
export const dynamic = "force-dynamic";

/** Etapa "Praticar" do Ciclo Veritas: 10 questões intercaladas, com confiança antes da resposta. */
export default async function PraticarPage({ searchParams }: { searchParams: Promise<{ extra?: string }> }) {
  const sp = await searchParams;
  const extra = Math.min(20, Math.max(0, Number(sp.extra) || 0));
  const [prog, alvo] = await Promise.all([getProgresso(), getAlvo()]);
  const bloco = blocoDoDia(alvo.pesos, prog, extra);
  const ini = inicioDoDia();
  const feitas = bloco.filter((q) => (prog.respostas[q.id]?.t ?? 0) >= ini);
  const acertos = feitas.filter((q) => prog.respostas[q.id]?.c).length;
  const completo = bloco.length > 0 && feitas.length === bloco.length;
  const disciplinas = [...new Set(bloco.map((q) => q.disciplina))];

  return (
    <div className="escalonado space-y-6">
      <CabecalhoPagina
        sobretitulo="Ciclo Veritas · Praticar"
        titulo={extra ? "Bloco extra" : "Bloco do dia"}
        descricao="Assuntos misturados de propósito: primeiro os que você mais erra, depois os já vistos e alguns novos. Marque a confiança antes de responder."
        acoes={
          <div className="min-w-[13rem] rounded-xl border border-borda bg-superficie px-4 py-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[0.75rem] text-texto-suave">Respondidas</span>
              <span className="num text-lg font-semibold">{feitas.length}/{bloco.length}</span>
            </div>
            <Barra valor={bloco.length ? feitas.length / bloco.length : 0} rotulo="Progresso do bloco" className="mt-2 h-1.5" />
            {feitas.length > 0 && <p className="mt-1.5 text-[0.75rem] text-texto-suave"><span className="num font-semibold text-texto">{acertos}</span> acertos até agora</p>}
          </div>
        }
      />

      {disciplinas.length > 0 && (
        <p className="text-[0.8125rem] text-texto-suave">Disciplinas neste bloco: {disciplinas.map((d) => nomeDisciplina(d, true)).join(", ")}.</p>
      )}

      {completo && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-acerto/30 bg-acerto/[.06] p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-acerto" />
            <div>
              <p className="font-semibold">Bloco concluído: {acertos} de {bloco.length} acertos.</p>
              <p className="mt-0.5 text-sm text-texto-suave">Os erros e os acertos sem certeza já entraram na sua revisão. Pare aqui ou faça mais um bloco.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/fixacao" className={botaoClasses("secundaria")}>Ver revisões</Link>
            <Link href={`/praticar?extra=${extra + 1}`} className={botaoClasses("primaria")}><Shuffle className="h-4 w-4" /> Mais um bloco</Link>
          </div>
        </div>
      )}

      {bloco.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-borda-forte p-10 text-center">
          <p className="font-semibold">Você já respondeu todas as questões das suas disciplinas.</p>
          <p className="mt-1 text-sm text-texto-suave">Concentre-se na revisão e nos simulados.</p>
          <Link href="/fixacao" className={botaoClasses("primaria", "mt-4")}>Ir para a revisão</Link>
        </div>
      ) : (
        <div className="space-y-5">
          {bloco.map((q, i) => <QuestaoCartao key={q.id} q={publica(q)} numero={i + 1} confianca="obrigatoria" anterior={(prog.respostas[q.id]?.t ?? 0) >= ini ? prog.respostas[q.id] : undefined} />)}
        </div>
      )}
    </div>
  );
}
