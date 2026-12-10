import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardList, FileSignature, Newspaper, Scale, Swords, Target } from "lucide-react";
import { cursoPorSlug, aulasDoCurso, questaoPorId, QUESTOES } from "@/conteudo";
import { RESUMOS_OAB } from "@/conteudo/oab";
import { AREAS_2F } from "@/conteudo/segunda-fase";
import { AVISOS_OAB, DIA_DA_PROVA_1F, ESCOLHA_AREA_2F, REGRAS_OAB } from "@/conteudo/oab/estrategia";
import {
  BLOCOS, BLOCO_DA_DISCIPLINA, CHECKLIST_PECA, DISCIPLINAS_OAB, DURACOES_PLANO, LINHA_DE_CORTE, META_TREINO, PLANO_FASE2, QUESTOES_PROVA, TEMPO_FASE2,
  leituraProjecao, metasDeAcerto, planoFase1, projetarNota, rotinaDiaria, type DuracaoPlano,
} from "@/lib/oab";
import { getProgresso } from "@/lib/progresso";
import { nomeDisciplina } from "@/lib/catalog";
import { CabecalhoPagina } from "@/components/ui/card";
import { botaoClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Preparatório OAB" };
export const dynamic = "force-dynamic";

const pct = (x: number) => `${Math.round(x * 100)}%`;
const fmtMin = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}` : `${m} min`);

/** Primeira aula de cada disciplina na trilha da 1ª fase (para o link "Aulas"). */
function primeiraAulaPorDisciplina() {
  const c = cursoPorSlug("oab-primeira-fase");
  const m = new Map<string, number>();
  if (c) aulasDoCurso(c).forEach((a, i) => { if (!m.has(a.disciplina)) m.set(a.disciplina, i + 1); });
  return m;
}

type SP = Promise<Record<string, string | undefined>>;

export default async function OabPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const fase = sp.fase === "2" ? 2 : 1;
  const semanas = (DURACOES_PLANO as readonly number[]).includes(Number(sp.semanas)) ? (Number(sp.semanas) as DuracaoPlano) : 10;
  const horas = sp.horas === "2" ? 2 : sp.horas === "6" ? 6 : 4;
  const href = (p: Record<string, string | number>) => `/oab?${new URLSearchParams({ fase: String(fase), semanas: String(semanas), horas: String(horas), ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, String(v)])) })}`;

  const prog = await getProgresso();
  const proj = projetarNota(prog.respostas, (id) => questaoPorId(id)?.disciplina);
  const leitura = leituraProjecao(proj.total);
  const { total: totalMetas } = metasDeAcerto();
  const aula1 = primeiraAulaPorDisciplina();
  const qtdQuestoes = new Map<string, number>();
  for (const q of QUESTOES) if (BLOCO_DA_DISCIPLINA[q.disciplina]) qtdQuestoes.set(q.disciplina, (qtdQuestoes.get(q.disciplina) ?? 0) + 1);
  const totalQuestoesOAB = [...qtdQuestoes.values()].reduce((a, b) => a + b, 0);
  const plano = planoFase1(semanas);
  const rotina = rotinaDiaria(horas);
  const projPct = Math.min(1, proj.total / QUESTOES_PROVA);

  return (
    <div className="escalonado space-y-8">
      <CabecalhoPagina
        sobretitulo="Modo OAB · edição 2026"
        titulo="Preparatório OAB"
        descricao="Aulas, questões, resumos, mapas mentais e a estratégia de estudo para a 1ª e a 2ª fase do Exame de Ordem, organizados em um plano semanal."
        acoes={
          <nav className="segmentado" aria-label="Fase do exame">
            <span className="indicador" style={{ left: fase === 1 ? "3px" : "calc(3px + (100% - 6px) / 2)", width: "calc((100% - 6px) / 2)" }} aria-hidden />
            <Link href={href({ fase: 1 })} aria-current={fase === 1 ? "page" : undefined} className="text-center">1ª fase</Link>
            <Link href={href({ fase: 2 })} aria-current={fase === 2 ? "page" : undefined} className="text-center">2ª fase</Link>
          </nav>
        }
      />

      {fase === 1 ? (
        <>
          {/* Painel da 1ª fase */}
          <section className="cartao-premium grid gap-6 rounded-2xl border border-borda p-5 sm:p-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]" aria-labelledby="projecao">
            <div>
              <h2 id="projecao" className="text-[0.8125rem] font-medium text-texto-suave">Sua projeção na 1ª fase</h2>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="num text-[2.75rem] font-semibold leading-none">{Math.round(proj.total)}</span>
                <span className="text-texto-suave">de {QUESTOES_PROVA} acertos</span>
              </p>
              <div className="relative mt-4 h-3 w-full overflow-hidden rounded-full bg-borda/60" role="img" aria-label={`Projeção de ${Math.round(proj.total)} acertos; linha de corte em ${LINHA_DE_CORTE} e meta em ${META_TREINO}`}>
                <div className="h-full rounded-full" style={{ width: `${projPct * 100}%`, background: leitura.tom === "alerta" ? "rgb(var(--erro))" : leitura.tom === "atencao" ? "rgb(var(--revisar))" : "rgb(var(--acerto))" }} />
                <span className="absolute inset-y-0 w-0.5 bg-texto" style={{ left: `${(LINHA_DE_CORTE / QUESTOES_PROVA) * 100}%` }} aria-hidden />
                <span className="absolute inset-y-0 w-0.5 bg-veritas-ouro" style={{ left: `${(META_TREINO / QUESTOES_PROVA) * 100}%` }} aria-hidden />
              </div>
              <div className="mt-1.5 flex justify-between text-[0.75rem] text-texto-suave">
                <span>0</span><span>corte {LINHA_DE_CORTE} · meta {META_TREINO}</span><span>{QUESTOES_PROVA}</span>
              </div>
              <p className={cn("mt-3 text-sm", leitura.tom === "alerta" && "text-erro")}>{leitura.texto}</p>
              <p className="mt-2 text-[0.75rem] text-texto-suave">
                {proj.confiavel
                  ? `Calculada com ${proj.respondidas} questões respondidas, ponderadas pelo peso de cada disciplina.`
                  : `Estimativa ainda fraca (${proj.respondidas} questões). Disciplinas sem respostas contam como 50%. Faça o diagnóstico e responda ao menos 80 questões variadas.`}
              </p>
            </div>
            <div>
              <h3 className="text-[0.8125rem] font-medium text-texto-suave">Onde investir agora</h3>
              {proj.prioridades.length ? (
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {proj.prioridades.map((l) => (
                    <li key={l.d} className="rounded-xl border border-borda bg-superficie p-3">
                      <p className="flex items-center gap-2 font-semibold"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: `var(--disc-${l.d})` }} aria-hidden />{nomeDisciplina(l.d, true)}</p>
                      <p className="mt-0.5 text-[0.8125rem] text-texto-suave">Meta {l.meta} de {l.peso} · você faria {l.esperado.toFixed(1).replace(".", ",")}</p>
                      <p className="mt-2 flex gap-3 text-[0.8125rem] font-medium">
                        <Link href={`/oab/${l.d}`} className="text-info hover:underline">Resumo</Link>
                        <Link href={`/questoes?d=${l.d}`} className="text-info hover:underline">Questões</Link>
                      </p>
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-2 text-sm">Todas as disciplinas estão na meta. Mantenha um simulado por semana.</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/diagnostico" className={botaoClasses("secundaria")}><Target className="h-4 w-4" /> Diagnóstico</Link>
                <Link href="/praticar" className={botaoClasses("primaria")}>Bloco do dia <ArrowRight className="h-4 w-4" /></Link>
                <Link href="/simulados" className={botaoClasses("secundaria")}><Swords className="h-4 w-4" /> Simulado de 80 questões</Link>
              </div>
            </div>
          </section>

          {/* Atalhos */}
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { href: "/cursos/oab-primeira-fase", i: BookOpen, t: "Trilha de aulas", s: "17 disciplinas com apostila, mapa mental e exercícios" },
              { href: "/questoes?area=oab", i: ClipboardList, t: "Banco de questões", s: `${totalQuestoesOAB.toLocaleString("pt-BR")} questões inéditas comentadas` },
              { href: "/oab/atualizacoes", i: Newspaper, t: "Atualizações 2026", s: "Leis e decisões recentes por disciplina" },
              { href: "/lei-seca", i: Scale, t: "Lei Seca", s: "Estatuto, CF, códigos e leis cobradas" },
            ].map(({ href: h, i: I, t, s }) => (
              <li key={h}>
                <Link href={h} className="cartao-premium group flex h-full items-start gap-3 rounded-xl border border-borda p-4 transition hover:border-borda-forte">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-veritas-tinta text-veritas-ouro"><I className="h-4 w-4" /></span>
                  <span className="min-w-0"><span className="block font-semibold">{t}</span><span className="block text-[0.8125rem] text-texto-suave">{s}</span></span>
                </Link>
              </li>
            ))}
          </ul>

          {/* Método */}
          <section aria-labelledby="metodo-oab">
            <h2 id="metodo-oab" className="text-[1.125rem] font-semibold">Método Veritas OAB</h2>
            <p className="mt-1 max-w-3xl text-sm text-texto-suave">
              O núcleo comum das estratégias de preparação mais usadas por aprovados no Exame (peso das disciplinas, questões no estilo da banca, lei seca e simulados), organizado com as técnicas de aprendizagem de maior evidência do <Link href="/metodo" className="text-info hover:underline">Ciclo Veritas</Link>.
            </p>
            <ol className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {REGRAS_OAB.map((r) => (
                <li key={r.n} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3 rounded-xl border border-borda bg-superficie p-4">
                  <span className="num grid h-8 w-8 place-items-center rounded-full bg-veritas-tinta text-sm font-bold text-veritas-ouro">{r.n}</span>
                  <div><p className="font-semibold">{r.titulo}</p><p className="mt-1 text-sm text-texto-suave">{r.texto}</p></div>
                </li>
              ))}
            </ol>
          </section>

          {/* Disciplinas por bloco */}
          <section aria-labelledby="disciplinas" className="space-y-4">
            <div>
              <h2 id="disciplinas" className="text-[1.125rem] font-semibold">As 17 disciplinas e suas metas</h2>
              <p className="mt-1 text-sm text-texto-suave">As metas por disciplina somam {totalMetas} acertos: {totalMetas - LINHA_DE_CORTE} acima da linha de corte.</p>
            </div>
            {(Object.keys(BLOCOS) as (keyof typeof BLOCOS)[]).map((b) => {
              const ds = DISCIPLINAS_OAB.filter((d) => BLOCO_DA_DISCIPLINA[d] === b);
              const linhas = proj.linhas.filter((l) => ds.includes(l.d));
              const peso = linhas.reduce((s, l) => s + l.peso, 0);
              return (
                <div key={b} className="overflow-hidden rounded-2xl border border-borda">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 bg-superficie-alta/60 px-4 py-3">
                    <p className="font-semibold">{BLOCOS[b].titulo} <span className="font-normal text-texto-suave">· {peso} questões · meta de {pct(BLOCOS[b].meta)}</span></p>
                    <p className="text-[0.8125rem] text-texto-suave">{BLOCOS[b].texto}</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[40rem] text-left text-sm">
                      <thead className="text-[0.75rem] text-texto-suave">
                        <tr><th className="px-4 py-2 font-medium">Disciplina</th><th className="px-2 py-2 font-medium">Na prova</th><th className="px-2 py-2 font-medium">Meta</th><th className="px-2 py-2 font-medium">Seu acerto</th><th className="px-4 py-2 font-medium">Estudar</th></tr>
                      </thead>
                      <tbody>
                        {linhas.map((l) => (
                          <tr key={l.d} className="border-t border-borda">
                            <td className="px-4 py-2.5 font-medium"><span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: `var(--disc-${l.d})` }} aria-hidden />{nomeDisciplina(l.d, true)}</span></td>
                            <td className="num px-2 py-2.5">{l.peso}</td>
                            <td className="num px-2 py-2.5">{l.meta}</td>
                            <td className={cn("num px-2 py-2.5", l.taxa !== null && l.taxa * l.peso < l.meta && "text-erro")}>{l.taxa === null ? "—" : `${pct(l.taxa)} (${l.respondidas})`}</td>
                            <td className="px-4 py-2.5">
                              <span className="flex flex-wrap gap-x-3 gap-y-1 text-[0.8125rem] font-medium">
                                <Link href={`/oab/${l.d}`} className="text-info hover:underline">Resumo e mapa</Link>
                                {aula1.get(l.d) && <Link href={`/cursos/oab-primeira-fase/aula/${aula1.get(l.d)}`} className="text-info hover:underline">Aulas</Link>}
                                <Link href={`/questoes?d=${l.d}`} className="text-info hover:underline">{qtdQuestoes.get(l.d) ?? 0} questões</Link>
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </section>

          {/* Plano semanal */}
          <section aria-labelledby="plano" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="plano" className="text-[1.125rem] font-semibold">Plano de {semanas} semanas</h2>
                <p className="mt-1 text-sm text-texto-suave">Escolha pelo tempo que falta até a prova. Confira a data no edital.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {DURACOES_PLANO.map((n) => (
                  <Link key={n} href={href({ semanas: n })} aria-current={n === semanas ? "true" : undefined} className={cn(botaoClasses(n === semanas ? "primaria" : "secundaria"), "h-9 px-3 text-[0.8125rem]")}>
                    {n} semanas{n === 6 ? " (intensivo)" : ""}
                  </Link>
                ))}
              </div>
            </div>
            <ol className="grid gap-3 md:grid-cols-2">
              {plano.map((s) => (
                <li key={s.n} className={cn("rounded-xl border p-4", s.fase === "reta-final" ? "border-veritas-ouro/60 bg-veritas-ouro/5" : "border-borda bg-superficie")}>
                  <p className="text-[0.75rem] font-semibold uppercase tracking-wide text-texto-suave">Semana {s.n}</p>
                  <p className="mt-0.5 font-semibold">{s.titulo}</p>
                  {s.disciplinas.length < DISCIPLINAS_OAB.length && (
                    <p className="mt-2 flex flex-wrap gap-1.5">
                      {s.disciplinas.map((d) => (
                        <Link key={d} href={`/oab/${d}`} className="rounded-full border border-borda px-2 py-0.5 text-[0.75rem] hover:border-borda-forte">{nomeDisciplina(d, true)}</Link>
                      ))}
                    </p>
                  )}
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {s.tarefas.map((t) => <li key={t} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-veritas-ouro" aria-hidden />{t}</li>)}
                  </ul>
                </li>
              ))}
            </ol>
          </section>

          {/* Rotina e dia da prova */}
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-2xl border border-borda bg-superficie p-5" aria-labelledby="rotina">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="rotina" className="font-semibold">Rotina diária</h2>
                <span className="flex gap-1.5">
                  {([2, 4, 6] as const).map((h) => (
                    <Link key={h} href={href({ horas: h })} aria-current={h === horas ? "true" : undefined} className={cn("rounded-full border px-2.5 py-0.5 text-[0.8125rem]", h === horas ? "border-veritas-tinta bg-veritas-tinta text-veritas-pergaminho" : "border-borda hover:border-borda-forte")}>{h}h</Link>
                  ))}
                </span>
              </div>
              <ol className="mt-3 space-y-2 text-sm">
                {rotina.map((r, i) => (
                  <li key={i} className="flex items-baseline justify-between gap-3 border-b border-borda pb-2 last:border-0">
                    <span><span className="num mr-2 text-texto-suave">{i + 1}.</span>{r.t}</span>
                    <span className="num shrink-0 font-medium">{fmtMin(r.min)}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-[0.8125rem] text-texto-suave">Seis dias por semana. No sétimo, só revisão leve ou descanso. Na reta final, o simulado entra no lugar das aulas.</p>
            </section>
            <section className="rounded-2xl border border-borda bg-superficie p-5" aria-labelledby="dia-prova">
              <h2 id="dia-prova" className="font-semibold">No dia da prova</h2>
              <p className="mt-1 text-[0.8125rem] text-texto-suave">80 questões em 5 horas · sem penalidade por erro · aprovação com {LINHA_DE_CORTE} acertos</p>
              <ul className="mt-3 space-y-2 text-sm">
                {DIA_DA_PROVA_1F.map((t) => <li key={t} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-veritas-ouro" aria-hidden />{t}</li>)}
              </ul>
            </section>
          </div>

          {/* Resumos */}
          <section aria-labelledby="resumos">
            <h2 id="resumos" className="text-[1.125rem] font-semibold">Resumos e mapas mentais 2026</h2>
            <p className="mt-1 text-sm text-texto-suave">Uma página por disciplina para revisar: o que mais cai, pegadinhas da banca, mapa mental e atualizações.</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {RESUMOS_OAB.map((r) => (
                <li key={r.d}>
                  <Link href={`/oab/${r.d}`} className="group flex h-full items-start gap-3 rounded-xl border border-borda bg-superficie p-3 transition hover:border-borda-forte">
                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: `var(--disc-${r.d})` }} aria-hidden />
                    <span className="min-w-0">
                      <span className="block font-semibold">{nomeDisciplina(r.d, true)}</span>
                      <span className="line-clamp-2 block text-[0.8125rem] text-texto-suave">{r.foco}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        <>
          {/* 2ª fase */}
          <div className="grid gap-4 lg:grid-cols-3">
            <section className="rounded-2xl border border-borda bg-superficie p-5 lg:col-span-2" aria-labelledby="area-2f">
              <h2 id="area-2f" className="font-semibold">1. Escolha a área com critério</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {ESCOLHA_AREA_2F.map((t) => <li key={t} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-veritas-ouro" aria-hidden />{t}</li>)}
              </ul>
            </section>
            <section className="rounded-2xl border border-borda bg-superficie p-5" aria-labelledby="tempo-2f">
              <h2 id="tempo-2f" className="font-semibold">Como usar as 5 horas</h2>
              <ol className="mt-3 space-y-2 text-sm">
                {TEMPO_FASE2.map((t) => (
                  <li key={t.t} className="flex items-baseline justify-between gap-3 border-b border-borda pb-2 last:border-0"><span>{t.t}</span><span className="num shrink-0 font-medium">{fmtMin(t.min)}</span></li>
                ))}
              </ol>
            </section>
          </div>

          <section aria-labelledby="areas">
            <h2 id="areas" className="text-[1.125rem] font-semibold">2. Estude a sua área</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {AREAS_2F.map((a) => (
                <li key={a.id}>
                  <Link href={`/segunda-fase/${a.id}`} className="cartao-premium group flex h-full flex-col gap-2 rounded-xl border border-borda p-4 transition hover:border-borda-forte">
                    <span className="flex items-center gap-2 font-semibold"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white" style={{ background: `var(--disc-${a.disciplina})` }}><FileSignature className="h-4 w-4" /></span>{a.nome}</span>
                    <span className="text-[0.8125rem] text-texto-suave">{a.pecas.length} peças · {a.teses.length} teses · {a.discursivas.length} discursivas · {a.simulados.length} simulados</span>
                    <span className="mt-auto inline-flex items-center gap-1 text-[0.8125rem] font-medium text-info">Abrir <ArrowRight className="h-3.5 w-3.5" /></span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm"><Link href="/cursos/oab-segunda-fase" className="font-medium text-info hover:underline">Trilha de aulas da 2ª fase</Link> <span className="text-texto-suave">· técnica da peça e as 7 áreas</span></p>
          </section>

          <section aria-labelledby="plano-2f">
            <h2 id="plano-2f" className="text-[1.125rem] font-semibold">3. Plano de 8 semanas</h2>
            <p className="mt-1 text-sm text-texto-suave">Peças escritas à mão e cronometradas, corrigidas pelo espelho. Ler modelos não substitui escrever.</p>
            <ol className="mt-3 grid gap-3 md:grid-cols-2">
              {PLANO_FASE2.map((s) => (
                <li key={s.n} className={cn("rounded-xl border p-4", s.n >= 7 ? "border-veritas-ouro/60 bg-veritas-ouro/5" : "border-borda bg-superficie")}>
                  <p className="text-[0.75rem] font-semibold uppercase tracking-wide text-texto-suave">Semana {s.n}</p>
                  <p className="mt-0.5 font-semibold">{s.titulo}</p>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {s.tarefas.map((t) => <li key={t} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-veritas-ouro" aria-hidden />{t}</li>)}
                  </ul>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-2xl border border-borda bg-superficie p-5" aria-labelledby="checklist">
            <h2 id="checklist" className="font-semibold">4. Checklist antes de entregar a peça</h2>
            <ol className="mt-3 grid gap-2 text-sm md:grid-cols-2">
              {CHECKLIST_PECA.map((t, i) => <li key={t} className="flex gap-2"><span className="num w-5 shrink-0 text-texto-suave">{i + 1}.</span>{t}</li>)}
            </ol>
          </section>
        </>
      )}

      <div className="space-y-1.5 border-t border-borda pt-4 text-[0.75rem] text-texto-suave">
        <p>{AVISOS_OAB.edital}</p>
        {fase === 1 && <p>{AVISOS_OAB.distribuicao}</p>}
        <p>{AVISOS_OAB.material}</p>
      </div>
    </div>
  );
}
