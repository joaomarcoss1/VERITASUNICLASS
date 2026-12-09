import type { Metadata } from "next";
import Link from "next/link";
import { QUESTOES } from "@/conteudo";
import { getEstadoCiclo, inicioDoDia } from "@/lib/data/ciclo";
import { DOMINIO_MINIMO, ETAPAS, EVIDENCIAS, INTERVALOS_REVISAO, TAMANHO_BLOCO, TAMANHO_DIAGNOSTICO, desempenhoPorAssunto, lerCalibracao } from "@/lib/metodo";
import { nomeDisciplina } from "@/lib/catalog";
import { CabecalhoPagina } from "@/components/ui/card";
import { botaoClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Método Veritas" };
export const dynamic = "force-dynamic";

const pct = (x: number) => `${Math.round(x * 100)}%`;

/** O Ciclo Veritas explicado, com a revisão semanal do aluno. */
export default async function MetodoPage() {
  const { prog, ciclo, dia, diasDesdeSimulado } = await getEstadoCiclo();
  const etapaAtual = dia.passos.find((p) => !p.feito)?.etapa ?? null;

  // Revisão da semana
  const seteDias = inicioDoDia() - 6 * 864e5;
  const semana = Object.values(prog.respostas).filter((r) => (r.t ?? 0) >= seteDias);
  const acertosSemana = semana.filter((r) => r.c).length;
  const desemp = desempenhoPorAssunto(QUESTOES, prog.respostas);
  const fracos = [...desemp.entries()].filter(([, d]) => d.n >= 3).map(([k, d]) => ({ k, ...d, taxa: d.c / d.n })).sort((a, b) => a.taxa - b.taxa).slice(0, 3);
  const cal = lerCalibracao(ciclo.calibracao);

  const regras = [
    { n: `${TAMANHO_DIAGNOSTICO}`, t: "questões no diagnóstico inicial, antes de montar o plano" },
    { n: `${TAMANHO_BLOCO}`, t: "questões no bloco do dia, com assuntos misturados" },
    { n: INTERVALOS_REVISAO.join(" · "), t: "dias até cada revisão de uma questão errada ou acertada sem certeza" },
    { n: pct(DOMINIO_MINIMO), t: "de acerto no módulo antes de avançar para o próximo" },
    { n: "1", t: "simulado completo por semana, seguido da análise dos erros" },
  ];

  return (
    <div className="escalonado space-y-8">
      <CabecalhoPagina sobretitulo="Como a Veritas ensina" titulo="Método Veritas" descricao="Um ciclo de seis etapas que se repete todo dia e toda semana. A plataforma organiza cada etapa para você; o seu trabalho é cumprir a sequência." />

      {/* O ciclo */}
      <section className="cartao-premium grid items-center gap-6 rounded-2xl border border-borda p-5 sm:p-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]" aria-labelledby="ciclo-titulo">
        <h2 id="ciclo-titulo" className="sr-only">As seis etapas do ciclo</h2>
        <svg viewBox="0 0 400 400" className="mx-auto w-full max-w-[26rem]" role="img" aria-label="Ciclo de seis etapas: diagnosticar, planejar, aprender, praticar, revisar e medir">
          <circle cx="200" cy="200" r="138" fill="none" stroke="rgb(var(--borda-forte))" strokeWidth="2" strokeDasharray="4 8" />
          {ETAPAS.map((e, i) => {
            const a = (-90 + i * 60) * (Math.PI / 180);
            const x = 200 + 138 * Math.cos(a), y = 200 + 138 * Math.sin(a);
            const atual = e.id === etapaAtual;
            return (
              <g key={e.id}>
                <circle cx={x} cy={y} r={atual ? 44 : 40} fill={atual ? "rgb(var(--info))" : "rgb(var(--superficie))"} stroke={atual ? "rgb(var(--info))" : "rgb(var(--borda-forte))"} strokeWidth="2" />
                <text x={x} y={y - 6} textAnchor="middle" fontSize="15" fontWeight="700" fill={atual ? "#fff" : "rgb(var(--texto-suave))"}>{i + 1}</text>
                <text x={x} y={y + 13} textAnchor="middle" fontSize="12.5" fontWeight="600" fill={atual ? "#fff" : "rgb(var(--texto))"}>{e.titulo}</text>
              </g>
            );
          })}
          <text x="200" y="192" textAnchor="middle" fontSize="13" fill="rgb(var(--texto-suave))">todo dia</text>
          <text x="200" y="216" textAnchor="middle" fontSize="22" fontWeight="700" fill="rgb(var(--texto))">Ciclo Veritas</text>
          {etapaAtual && <text x="200" y="240" textAnchor="middle" fontSize="12" fill="rgb(var(--info))">em azul: seu próximo passo</text>}
        </svg>
        <ol className="space-y-4">
          {ETAPAS.map((e, i) => (
            <li key={e.id} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3">
              <span className={cn("num grid h-8 w-8 place-items-center rounded-full border text-sm font-bold", e.id === etapaAtual ? "border-info bg-info text-white" : "border-borda-forte text-texto-suave")}>{i + 1}</span>
              <div>
                <p className="font-semibold"><Link href={e.href} className="hover:underline">{e.titulo}</Link> <span className="font-normal text-texto-suave">· {e.resumo}</span></p>
                <p className="mt-0.5 text-sm text-texto-suave">{e.naPlataforma}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Regras */}
      <section aria-labelledby="regras">
        <h2 id="regras" className="text-[1.125rem] font-semibold">As regras do ciclo em números</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {regras.map((r) => (
            <li key={r.t} className="rounded-xl border border-borda bg-superficie p-4">
              <p className="num text-[1.375rem] font-semibold leading-tight">{r.n}</p>
              <p className="mt-1 text-[0.8125rem] text-texto-suave">{r.t}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Revisão semanal */}
      <section className="cartao-premium rounded-2xl border border-borda p-5 sm:p-6" aria-labelledby="semana">
        <h2 id="semana" className="text-[1.125rem] font-semibold">Sua revisão da semana</h2>
        <p className="mt-1 text-sm text-texto-suave">A etapa Medir: o que os números dos últimos 7 dias dizem e o que ajustar no próximo ciclo.</p>
        <div className="mt-5 grid gap-6 lg:grid-cols-3">
          <div>
            <p className="text-[0.8125rem] font-medium text-texto-suave">Prática</p>
            <p className="num mt-1 text-2xl font-semibold">{semana.length} <span className="text-base font-medium text-texto-suave">questões</span></p>
            <p className="text-sm">{semana.length ? `${pct(acertosSemana / semana.length)} de acerto` : "Nenhuma questão nesta semana ainda."}</p>
            <p className="mt-3 text-[0.8125rem] font-medium text-texto-suave">Simulado</p>
            <p className="text-sm">{diasDesdeSimulado === null ? "Você ainda não fez um simulado." : diasDesdeSimulado < 7 ? `Feito há ${diasDesdeSimulado} ${diasDesdeSimulado === 1 ? "dia" : "dias"}.` : `Último há ${diasDesdeSimulado} dias: faça o desta semana.`}</p>
          </div>
          <div>
            <p className="text-[0.8125rem] font-medium text-texto-suave">Assuntos que mais pedem atenção</p>
            {fracos.length ? (
              <ul className="mt-2 space-y-2">
                {fracos.map((f) => {
                  const [d, a] = f.k.split("|");
                  return (
                    <li key={f.k} className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="min-w-0"><span className="font-medium">{a}</span> <span className="text-texto-suave">· {nomeDisciplina(d, true)}</span></span>
                      <span className={cn("num shrink-0 font-semibold", f.taxa < 0.5 ? "text-erro" : "text-texto")}>{pct(f.taxa)}</span>
                    </li>
                  );
                })}
              </ul>
            ) : <p className="mt-2 text-sm">Responda pelo menos 3 questões de um assunto para ele aparecer aqui.</p>}
            <p className="mt-3 text-[0.8125rem] text-texto-suave">O bloco do dia já prioriza esses assuntos.</p>
          </div>
          <div>
            <p className="text-[0.8125rem] font-medium text-texto-suave">Confiança × acerto (30 dias)</p>
            <ul className="mt-2 space-y-1.5 text-sm">
              {([["Tenho certeza", cal.certeza], ["Acho que sei", cal.acho], ["Chutei", cal.chute]] as const).map(([t, x]) => (
                <li key={t} className="flex justify-between gap-3"><span>{t}</span><span className="num font-semibold">{x ? `${pct(x.taxa)} de ${x.n}` : "—"}</span></li>
              ))}
            </ul>
            <p className="mt-3 text-[0.8125rem] text-texto-suave">{cal.leitura}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2 border-t border-borda pt-4">
          <Link href="/simulados" className={botaoClasses("primaria")}>Fazer o simulado da semana</Link>
          <Link href="/rotina" className={botaoClasses("secundaria")}>Ajustar o plano</Link>
          <Link href="/desempenho" className={botaoClasses("secundaria")}>Ver desempenho completo</Link>
        </div>
      </section>

      {/* Evidências */}
      <section aria-labelledby="evidencias">
        <h2 id="evidencias" className="text-[1.125rem] font-semibold">Por que o ciclo é assim</h2>
        <p className="mt-1 text-sm text-texto-suave">Cada regra vem de pesquisa publicada sobre aprendizagem.</p>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-borda">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="bg-superficie-alta/60 text-[0.8125rem] text-texto-suave">
              <tr><th className="px-4 py-2.5 font-medium">O que a pesquisa mostra</th><th className="px-4 py-2.5 font-medium">Como entra na Veritas</th><th className="px-4 py-2.5 font-medium">Fonte</th></tr>
            </thead>
            <tbody>
              {EVIDENCIAS.map((e) => (
                <tr key={e.achado} className="border-t border-borda align-top">
                  <td className="px-4 py-3 font-medium">{e.achado}</td>
                  <td className="px-4 py-3">{e.aplicacao}</td>
                  <td className="px-4 py-3 text-[0.8125rem] text-texto-suave">{e.fonte}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[0.75rem] text-texto-suave">As pesquisas citadas são publicações científicas abertas à consulta. As instituições onde foram feitas não têm vínculo com a Veritas nem endossam a plataforma.</p>
      </section>
    </div>
  );
}
