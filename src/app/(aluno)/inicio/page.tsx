import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { CheckCheck, Clock3, Flame, Plus, Target } from "lucide-react";
import { getPainel } from "@/lib/data/painel";
import { nivelPorXp } from "@/lib/services/habit";
import { botaoClasses } from "@/components/ui/button";
import { Contador } from "@/components/ui/progress";
import { BoasVindas } from "@/components/painel/boas-vindas";
import { FaixaFoco } from "@/components/painel/faixa-foco";
import { MissaoDoDia } from "@/components/painel/missao";
import { RevisoesCard } from "@/components/painel/revisoes";
import { InsightsCard } from "@/components/painel/insights";
import { AtividadesRecentes } from "@/components/painel/estudo/atividades-recentes";
import { ProgressoEdital } from "@/components/painel/caderno/progresso-edital";
import { FraseDoDia } from "@/components/painel/caderno/frase-do-dia";
import { ContagemRegressiva } from "@/components/painel/caderno/contagem-regressiva";
import { Indicador } from "@/components/painel/caderno/indicador";
import { MetasSemana } from "@/components/painel/caderno/metas-semana";
import { EstudoSemanal } from "@/components/painel/caderno/estudo-semanal";
import { EstudosDoDia } from "@/components/painel/caderno/estudos-do-dia";
import { formatDuracao } from "@/lib/utils";
import { CURSOS, aulasDoCurso } from "@/conteudo";
import { getProgresso } from "@/lib/progresso";
import { getEstadoCiclo } from "@/lib/data/ciclo";
import { CicloHoje } from "@/components/painel/ciclo-hoje";

export const metadata: Metadata = { title: "Início" };
export const dynamic = "force-dynamic";

function saudacao() {
  const h = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hour12: false, timeZone: "America/Sao_Paulo" }).format(new Date()));
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

export default async function InicioPage() {
  const painel = await getPainel();
  if ("precisaOnboarding" in painel) redirect("/onboarding");
  const { dia: ciclo } = await getEstadoCiclo();
  const nivel = nivelPorXp(painel.aluno.xpTotal);
  // "Continuar de onde parou": próxima aula real do curso em andamento
  const prog = await getProgresso();
  for (const c of CURSOS) {
    const aulas = aulasDoCurso(c);
    const feitas = aulas.filter((a) => prog.aulas.includes(a.id)).length;
    const i = aulas.findIndex((a) => !prog.aulas.includes(a.id));
    if (feitas > 0 && i >= 0) {
      painel.continuar = { tipo: "aula", titulo: `Aula ${i + 1} · ${aulas[i].titulo}`, subtitulo: c.titulo, progresso: feitas / aulas.length, href: `/cursos/${c.slug}/aula/${i + 1}` };
      break;
    }
  }
  if (painel.continuar?.href === "/cursos") painel.continuar = { ...painel.continuar, href: "/cursos/constitucional-tribunais" };
  const data = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Sao_Paulo" }).format(new Date());
  const hoje = painel.estudo[painel.estudo.length - 1];
  const semana = painel.estudo.slice(-7);
  const qSemana = semana.reduce((s, d) => s + (d.questoes ?? 0), 0);
  const aSemana = semana.reduce((s, d) => s + (d.acertos ?? 0), 0);
  const acertoSemana = qSemana ? Math.round((100 * aSemana) / qSemana) : painel.desempenho.acertoGeral;

  return (
    <div className="escalonado space-y-6">
      <Suspense><BoasVindas /></Suspense>

      {/* Cabeçalho */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-texto-suave">{data.charAt(0).toUpperCase() + data.slice(1)}</p>
          <h1 className="mt-1 text-[1.875rem] font-semibold leading-tight tracking-[-0.025em] sm:text-[2.25rem]">
            {saudacao()}, <span className="font-titulo text-[1.15em] font-semibold italic text-destaque-texto">{painel.aluno.primeiroNome}</span>.
          </h1>
          <p className="mt-1.5 text-sm text-texto-suave">Grau <strong className="font-semibold text-texto">{nivel.nome}</strong>{nivel.proximo && <> · <span className="num">{nivel.faltam.toLocaleString("pt-BR")}</span> XP para {nivel.proximo}</>}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/rotina" className={botaoClasses("secundaria", "rounded-full")}><Plus className="h-4 w-4" /> Adicionar estudo</Link>
        </div>
      </div>

      <CicloHoje {...ciclo} />

      {/* Indicadores */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Indicador tom="tinta" icone={<Clock3 />} valor={formatDuracao(hoje?.minutos ?? 0)} rotulo="Estudo hoje" detalhe={`Meta diária: ${formatDuracao(painel.metaDiariaMinutos)}`} />
        <Indicador tom="salvia" icone={<CheckCheck />} valor={<Contador valor={hoje?.questoes ?? 0} />} rotulo="Questões hoje" detalhe={`${hoje?.acertos ?? 0} acertos`} />
        <Indicador tom="ouro" icone={<Target />} valor={<Contador valor={acertoSemana} sufixo="%" />} rotulo="Acerto na semana" detalhe={`${qSemana} questões resolvidas`} />
        <Indicador tom="vinho" icone={<Flame />} valor={<><Contador valor={painel.streak.atual} /> <span className="text-base font-medium text-texto-suave">dias</span></>} rotulo="Sequência de estudo" detalhe={painel.streak.emRisco ? "Em risco: estude hoje" : `Recorde: ${painel.streak.recorde} dias`} />
      </div>

      {/* Edital + frase */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.75fr_1fr]">
        <ProgressoEdital topicos={painel.edital} titulo={painel.objetivo ? `${painel.objetivo.titulo.split("—")[0].trim()} · ${painel.objetivo.banca}` : undefined} />
        <div className="grid gap-6">
          <ContagemRegressiva objetivo={painel.objetivo} />
          <FraseDoDia />
        </div>
      </div>

      <FaixaFoco continuar={painel.continuar} sugestao={painel.missao.find((m) => !m.feito && m.disciplinaId)?.disciplinaId ?? null} />

      {/* Semana */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        <EstudoSemanal estudo={painel.estudo} />
        <div className="grid gap-6">
          <MetasSemana minutos={painel.semana.minutos} metaMinutos={painel.semana.metaMinutos} questoes={qSemana} metaQuestoes={painel.metaSemanalQuestoes} />
          <RevisoesCard revisoes={painel.revisoesPendentes} simulado={painel.proximoSimulado} />
        </div>
      </div>

      {/* Hoje */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1.6fr_1fr]">
        <MissaoDoDia itens={painel.missao} />
        <EstudosDoDia estudo={painel.estudo} />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
        <AtividadesRecentes atividades={painel.atividades} />
        <InsightsCard noticias={painel.insights} />
      </div>
    </div>
  );
}
