import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight, Download, FileSignature, PlayCircle, Scale } from "lucide-react";
import { AREAS_2F } from "@/conteudo/segunda-fase";
import { resumoLei } from "@/conteudo/leis";
import { aulasDoCurso, cursoPorSlug, parseMapa, publica, questoesDoAssunto } from "@/conteudo";
import { getProgresso } from "@/lib/progresso";
import { videosDasAulas } from "@/lib/questoes";
import { nomeDisciplina } from "@/lib/catalog";
import { AbasAula } from "@/components/estudo/abas-aula";
import { Apostila } from "@/components/estudo/apostila";
import { MapaMental } from "@/components/estudo/mapa-mental";
import { QuestaoCartao } from "@/components/estudo/questao";
import { BotaoConcluir } from "@/components/estudo/acoes";
import { SimboloMarcaDagua } from "@/components/brand/fundo";
import { botaoClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const area2FDaDisciplina = (d: string) => AREAS_2F.find((x) => x.disciplina === d)?.id;

type P = { params: Promise<{ slug: string; n: string }> };

async function carregar(params: P["params"]) {
  const { slug, n } = await params;
  const c = cursoPorSlug(slug);
  const aulas = c ? aulasDoCurso(c) : [];
  const i = Number(n) - 1;
  if (!c || !aulas[i]) return null;
  return { c, aulas, i, a: aulas[i] };
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = await carregar(params);
  return { title: d ? `${d.a.titulo} · ${d.c.titulo}` : "Aula" };
}

export default async function AulaPage({ params }: P) {
  const d = await carregar(params);
  if (!d) notFound();
  const { c, aulas, i, a } = d;
  const prog = await getProgresso();
  const questoes = questoesDoAssunto(a.disciplina, a.assunto);
  const cor = `var(--disc-${a.disciplina})`;
  const base = `/cursos/${c.slug}/aula`;
  const proxima = aulas[i + 1] ? `${base}/${i + 2}` : undefined;
  const yt = (await videosDasAulas())[a.id];
  const lei = a.lei ? resumoLei(a.lei) : undefined;
  const src = yt ? `https://www.youtube-nocookie.com/embed/${yt}?rel=0&modestbranding=1` : a.video;

  const video = src ? (
    <div className="aspect-video overflow-hidden rounded-2xl border border-borda bg-black">
      <iframe src={src} title={a.titulo} className="h-full w-full" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
    </div>
  ) : (
    <div className="relative grid aspect-video place-items-center overflow-hidden rounded-2xl bg-[linear-gradient(160deg,#13233D,#0E1B2E_60%,#0B1626)] text-center text-white">
      <SimboloMarcaDagua className="absolute -right-10 -top-10 h-72 w-72 text-veritas-ouro/15" />
      <div className="relative max-w-md px-6">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-white/10 ring-1 ring-white/20 backdrop-blur"><PlayCircle className="h-8 w-8 text-veritas-ouro" /></span>
        <p className="mt-4 font-titulo text-2xl font-semibold">{a.titulo}</p>
        <p className="mt-2 text-sm text-white/70">Videoaula em gravação pelo professor ({a.min} min). Enquanto isso, a apostila e o mapa mental desta aula já estão completos — e os exercícios comentados também.</p>
      </div>
    </div>
  );

  return (
    <div className="escalonado space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/cursos/${c.slug}`} className="inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-texto-suave hover:text-texto"><ArrowLeft className="h-4 w-4" /> {c.titulo}</Link>
        <p className="num text-[0.8125rem] text-texto-suave">Aula {i + 1} de {aulas.length}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          <header className="mb-4">
            <p className="sobrelinha flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: cor }} aria-hidden />{nomeDisciplina(a.disciplina)} · {a.assunto}</p>
            <h1 className="titulo-institucional mt-1.5 text-[1.625rem] leading-tight sm:text-[1.875rem]">{a.titulo}</h1>
          </header>

          <AbasAula
            qtdExercicios={questoes.length}
            paineis={{
              video,
              apostila: (
                <article className="rounded-2xl border border-borda bg-superficie p-6 sm:p-8">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-borda pb-4">
                    <p className="text-sm text-texto-suave">Apostila Veritas · {a.titulo}</p>
                    <div className="flex flex-wrap gap-2">
                      {lei && <Link href={`/lei-seca/${lei.slug}`} className={botaoClasses("secundaria", "h-9 px-3")}><Scale className="h-4 w-4" /> Ler {lei.apelido}</Link>}
                      {c.slug === "oab-segunda-fase" && area2FDaDisciplina(a.disciplina) && <Link href={`/segunda-fase/${area2FDaDisciplina(a.disciplina)}`} className={botaoClasses("secundaria", "h-9 px-3")}><FileSignature className="h-4 w-4" /> Praticar peças</Link>}
                      <a href={`/imprimir/aula/${c.slug}/${i + 1}`} target="_blank" rel="noopener" className={botaoClasses("secundaria", "h-9 px-3")}><Download className="h-4 w-4" /> Baixar PDF</a>
                    </div>
                  </div>
                  <Apostila md={a.apostila} className="max-w-[68ch] text-[0.9375rem] text-texto/90" />
                </article>
              ),
              mapa: <MapaMental raiz={parseMapa(a.mapa)} />,
              exercicios: (
                <div className="space-y-5">
                  <p className="text-sm text-texto-suave">Fixe o conteúdo com {questoes.length} questão(ões) de <strong className="text-texto">{a.assunto}</strong>. Elas contam no seu desempenho.</p>
                  {questoes.map((q, k) => <QuestaoCartao key={q.id} q={publica(q)} numero={k + 1} origem="aula" anterior={prog.respostas[q.id]} />)}
                </div>
              ),
            }}
          />

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-borda pt-5">
            {i > 0 ? <Link href={`${base}/${i}`} className={botaoClasses("secundaria")}><ChevronLeft className="h-4 w-4" /> Aula anterior</Link> : <span />}
            <BotaoConcluir aulaId={a.id} concluida={prog.aulas.includes(a.id)} proxima={proxima} />
          </div>
        </div>

        {/* Índice do curso */}
        <aside className="h-fit rounded-2xl border border-borda bg-superficie p-3 xl:sticky xl:top-20">
          <p className="px-2 pb-2 pt-1 text-[0.8125rem] font-semibold">Conteúdo do curso</p>
          <ol className="space-y-0.5">
            {aulas.map((x, k) => {
              const ok = prog.aulas.includes(x.id);
              return (
                <li key={x.id}>
                  <Link href={`${base}/${k + 1}`} aria-current={k === i ? "page" : undefined}
                    className={cn("flex items-start gap-2.5 rounded-lg px-2 py-2 text-[0.8125rem] transition", k === i ? "bg-superficie-alta font-semibold" : "text-texto-suave hover:bg-superficie-alta/60 hover:text-texto")}>
                    <span className={cn("num mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full text-[0.625rem] font-bold", ok ? "bg-acerto text-white" : k === i ? "bg-primaria text-primaria-texto" : "bg-superficie-alta ring-1 ring-borda")}>{ok ? "✓" : k + 1}</span>
                    <span className="leading-snug">{x.titulo}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
          {i < aulas.length - 1 && (
            <Link href={`${base}/${i + 2}`} className="mt-2 flex items-center justify-between rounded-lg border border-borda px-3 py-2 text-[0.8125rem] font-semibold hover:bg-superficie-alta">Próxima aula <ChevronRight className="h-4 w-4" /></Link>
          )}
        </aside>
      </div>
    </div>
  );
}
