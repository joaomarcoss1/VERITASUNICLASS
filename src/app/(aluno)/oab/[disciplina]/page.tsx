import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, BookOpen, ClipboardList, Newspaper, Scale } from "lucide-react";
import { aulasDoCurso, cursoPorSlug, parseMapa, QUESTOES } from "@/conteudo";
import { RESUMOS_OAB, resumoOAB } from "@/conteudo/oab";
import { AVISOS_OAB } from "@/conteudo/oab/estrategia";
import { resumoLei } from "@/conteudo/leis";
import { BLOCOS, PESOS_OAB, metasDeAcerto } from "@/lib/oab";
import { getProgresso } from "@/lib/progresso";
import { nomeDisciplina } from "@/lib/catalog";
import { Apostila } from "@/components/estudo/apostila";
import { MapaMental } from "@/components/estudo/mapa-mental";
import { CabecalhoPagina } from "@/components/ui/card";
import { botaoClasses } from "@/components/ui/button";

export const dynamic = "force-dynamic";

type P = { params: Promise<{ disciplina: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { disciplina } = await params;
  return { title: resumoOAB(disciplina) ? `${nomeDisciplina(disciplina, true)} · Resumo OAB` : "Resumo OAB" };
}

export default async function ResumoDisciplinaPage({ params }: P) {
  const { disciplina } = await params;
  const r = resumoOAB(disciplina);
  if (!r) notFound();

  const curso = cursoPorSlug("oab-primeira-fase");
  const aulas = curso ? aulasDoCurso(curso).map((a, i) => ({ a, n: i + 1 })).filter((x) => x.a.disciplina === r.d) : [];
  const meta = metasDeAcerto().metas.find((m) => m.d === r.d);
  const prog = await getProgresso();
  const questoes = QUESTOES.filter((q) => q.disciplina === r.d);
  const feitas = questoes.filter((q) => prog.respostas[q.id]);
  const acertos = feitas.filter((q) => prog.respostas[q.id].c).length;
  const leis = r.leis.map((s) => resumoLei(s)).filter((l): l is NonNullable<typeof l> => !!l);
  const i = RESUMOS_OAB.findIndex((x) => x.d === r.d);
  const anterior = RESUMOS_OAB[i - 1];
  const proxima = RESUMOS_OAB[i + 1];

  return (
    <div className="escalonado space-y-6">
      <Link href="/oab" className="inline-flex items-center gap-1 text-sm text-texto-suave hover:text-texto"><ArrowLeft className="h-4 w-4" /> Preparatório OAB</Link>
      <CabecalhoPagina
        sobretitulo={`Resumo OAB 2026 · bloco ${BLOCOS[r.bloco].titulo.toLowerCase()}`}
        titulo={nomeDisciplina(r.d)}
        descricao={r.foco}
        acoes={<Link href={`/questoes?d=${r.d}`} className={botaoClasses("primaria")}><ClipboardList className="h-4 w-4" /> Praticar {questoes.length} questões</Link>}
      />

      <ul className="grid gap-3 sm:grid-cols-3">
        <li className="rounded-xl border border-borda bg-superficie p-4">
          <p className="text-[0.8125rem] text-texto-suave">Na prova</p>
          <p className="num mt-0.5 text-2xl font-semibold">{PESOS_OAB[r.d]} <span className="text-base font-medium text-texto-suave">questões</span></p>
        </li>
        <li className="rounded-xl border border-borda bg-superficie p-4">
          <p className="text-[0.8125rem] text-texto-suave">Sua meta</p>
          <p className="num mt-0.5 text-2xl font-semibold">{meta?.meta ?? "—"} <span className="text-base font-medium text-texto-suave">acertos</span></p>
        </li>
        <li className="rounded-xl border border-borda bg-superficie p-4">
          <p className="text-[0.8125rem] text-texto-suave">Seu acerto</p>
          <p className="num mt-0.5 text-2xl font-semibold">{feitas.length ? `${Math.round((100 * acertos) / feitas.length)}%` : "—"} <span className="text-base font-medium text-texto-suave">{feitas.length ? `em ${feitas.length}` : "sem respostas"}</span></p>
        </li>
      </ul>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <article className="cartao-premium rounded-2xl border border-borda p-5 sm:p-7">
          <Apostila md={r.resumo} />
        </article>
        <aside className="space-y-4">
          <section className="rounded-2xl border border-borda bg-superficie p-4" aria-labelledby="mais-cai">
            <h2 id="mais-cai" className="font-semibold">O que mais cai</h2>
            <ol className="mt-2 space-y-1.5 text-sm">
              {r.maisCai.map((t, k) => <li key={t} className="flex gap-2"><span className="num w-4 shrink-0 text-texto-suave">{k + 1}.</span>{t}</li>)}
            </ol>
          </section>
          <section className="rounded-2xl border border-erro/30 bg-erro/5 p-4" aria-labelledby="pegadinhas">
            <h2 id="pegadinhas" className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4 text-erro" /> Pegadinhas da banca</h2>
            <ul className="mt-2 space-y-2 text-sm">
              {r.pegadinhas.map((t) => <li key={t} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-erro" aria-hidden />{t}</li>)}
            </ul>
          </section>
          {aulas.length > 0 && (
            <section className="rounded-2xl border border-borda bg-superficie p-4" aria-labelledby="aulas">
              <h2 id="aulas" className="flex items-center gap-2 font-semibold"><BookOpen className="h-4 w-4" /> Aulas</h2>
              <ol className="mt-2 space-y-1.5 text-sm">
                {aulas.map(({ a, n }) => (
                  <li key={a.id} className="flex items-baseline justify-between gap-2">
                    <Link href={`/cursos/oab-primeira-fase/aula/${n}`} className="hover:underline">{prog.aulas.includes(a.id) && <span className="text-acerto" aria-label="concluída">✓ </span>}{a.titulo}</Link>
                    <span className="num shrink-0 text-[0.75rem] text-texto-suave">{a.min} min</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {leis.length > 0 && (
            <section className="rounded-2xl border border-borda bg-superficie p-4" aria-labelledby="leis">
              <h2 id="leis" className="flex items-center gap-2 font-semibold"><Scale className="h-4 w-4" /> Lei seca</h2>
              <ul className="mt-2 space-y-1.5 text-sm">
                {leis.map((l) => <li key={l.slug}><Link href={`/lei-seca/${l.slug}`} className="hover:underline">{l.apelido}</Link> <span className="text-texto-suave">· {l.titulo}</span></li>)}
              </ul>
            </section>
          )}
        </aside>
      </div>

      <section className="cartao-premium rounded-2xl border border-borda p-5 sm:p-6" aria-labelledby="mapa">
        <h2 id="mapa" className="font-semibold">Mapa mental</h2>
        <p className="mt-1 text-sm text-texto-suave">Revise em 2 minutos antes de começar as questões e de novo na véspera.</p>
        <div className="mt-4"><MapaMental raiz={parseMapa(r.mapa)} /></div>
      </section>

      <section className="rounded-2xl border border-borda bg-superficie p-5" aria-labelledby="atualizacoes">
        <h2 id="atualizacoes" className="flex items-center gap-2 font-semibold"><Newspaper className="h-4 w-4" /> Atualizações para 2026</h2>
        {r.atualizacoes.length ? (
          <ul className="mt-3 space-y-3 text-sm">
            {r.atualizacoes.map((u) => (
              <li key={u.t} className="border-l-2 border-veritas-ouro pl-3"><p>{u.t}</p><p className="mt-0.5 text-[0.8125rem] text-texto-suave">{u.base}</p></li>
            ))}
          </ul>
        ) : <p className="mt-2 text-sm text-texto-suave">Sem mudanças relevantes recentes para a prova. O conteúdo do resumo continua válido.</p>}
        <p className="mt-3 text-[0.75rem] text-texto-suave">{AVISOS_OAB.legislacao}</p>
      </section>

      <nav className="flex flex-wrap justify-between gap-3 border-t border-borda pt-4 text-sm" aria-label="Outras disciplinas">
        {anterior ? <Link href={`/oab/${anterior.d}`} className="text-info hover:underline">← {nomeDisciplina(anterior.d, true)}</Link> : <span />}
        {proxima ? <Link href={`/oab/${proxima.d}`} className="text-info hover:underline">{nomeDisciplina(proxima.d, true)} →</Link> : <span />}
      </nav>
    </div>
  );
}
