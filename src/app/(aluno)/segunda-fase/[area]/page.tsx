import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Scale } from "lucide-react";
import { AREAS_2F, area2F } from "@/conteudo/segunda-fase";
import { resumoLei } from "@/conteudo/leis";
import { CabecalhoPagina, Card, CardTitulo } from "@/components/ui/card";
import { botaoClasses } from "@/components/ui/button";
import { SimuladosArea } from "@/components/segunda-fase/simulados-area";

type P = { params: Promise<{ area: string }> };

export function generateStaticParams() {
  return AREAS_2F.map((a) => ({ area: a.id }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const a = area2F((await params).area);
  return { title: a ? `2ª fase · ${a.nome}` : "OAB 2ª fase" };
}

export default async function Area2FPage({ params }: P) {
  const a = area2F((await params).area);
  if (!a) notFound();
  const lei = resumoLei(a.lei);
  const cor = `var(--disc-${a.disciplina})`;
  return (
    <div className="escalonado space-y-6">
      <Link href="/segunda-fase" className="inline-flex items-center gap-1 text-sm text-texto-suave hover:text-texto"><ArrowLeft className="h-4 w-4" /> Todas as áreas</Link>
      <CabecalhoPagina
        sobretitulo="OAB 2ª fase"
        titulo={a.nome}
        descricao={a.resumo}
        acoes={lei && <Link href={`/lei-seca/${lei.slug}`} className={botaoClasses("secundaria")}><Scale className="h-4 w-4" /> Ler {lei.apelido}</Link>}
      />

      <nav aria-label="Seções" className="flex flex-wrap gap-2 text-[0.8125rem]">
        {[["pecas", "Peças"], ["teses", "Teses e atualizações"], ["discursivas", "Discursivas"], ["simulado", "Peças simuladas"]].map(([id, t]) => (
          <a key={id} href={`#${id}`} className="rounded-full border border-borda px-3 py-1 text-texto hover:border-borda-forte">{t}</a>
        ))}
      </nav>

      <section id="pecas" className="scroll-mt-20 space-y-3">
        <h2 className="sobrelinha">Peças mais cobradas</h2>
        {a.pecas.map((p) => (
          <details key={p.nome} className="cartao-premium group rounded-xl border border-borda p-4 open:border-borda-forte">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3">
              <span className="min-w-0">
                <span className="block font-semibold text-texto">{p.nome}</span>
                <span className="mt-0.5 block text-[0.8125rem] text-texto-suave">{p.quando}</span>
              </span>
              <span className="shrink-0 rounded-md px-2 py-0.5 text-[0.75rem] font-medium text-texto" style={{ background: `color-mix(in srgb, ${cor} 14%, transparent)` }}>{p.prazo.split(" (")[0].slice(0, 40)}</span>
            </summary>
            <div className="mt-4 space-y-3 text-sm">
              <p className="text-texto-suave"><strong className="text-texto">Base legal:</strong> {p.base}. <strong className="text-texto">Prazo:</strong> {p.prazo}</p>
              <ol className="space-y-1.5 rounded-xl bg-superficie-alta p-4 font-mono text-[0.8125rem] leading-relaxed text-texto">
                {p.estrutura.map((l, i) => <li key={i} className="flex gap-2"><span className="w-5 shrink-0 text-right text-texto-suave">{i + 1}.</span><span>{l}</span></li>)}
              </ol>
              <p className="rounded-lg border-l-4 border-veritas-ouro bg-superficie-alta px-3 py-2 text-texto">{p.dica}</p>
            </div>
          </details>
        ))}
      </section>

      <section id="teses" className="scroll-mt-20 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardTitulo subtitulo="Fundamente e cite o dispositivo">Teses recorrentes</CardTitulo>
          <ul className="space-y-3 text-sm">
            {a.teses.map((t) => (
              <li key={t.titulo}>
                <p className="font-semibold text-texto">{t.titulo}</p>
                <p className="text-texto-suave">{t.texto} <span className="whitespace-nowrap text-texto">({t.base})</span></p>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardTitulo subtitulo="O que mudou e pode cair">Atualizações 2026</CardTitulo>
          <ul className="space-y-2 text-sm text-texto">
            {a.atualizacoes.map((u) => <li key={u} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: cor }} aria-hidden />{u}</li>)}
          </ul>
        </Card>
      </section>

      <section id="discursivas" className="scroll-mt-20 space-y-3">
        <h2 className="sobrelinha">Questões discursivas — responda antes de abrir a resposta</h2>
        {a.discursivas.map((q, i) => (
          <article key={i} className="cartao-premium rounded-xl border border-borda p-4">
            <p className="text-[0.75rem] font-semibold uppercase tracking-wider text-texto-suave">Questão {i + 1}</p>
            <p className="mt-1 text-sm text-texto">{q.enunciado}</p>
            <details className="mt-3">
              <summary className="cursor-pointer text-[0.8125rem] font-medium text-info">Ver resposta-padrão</summary>
              <p className="mt-2 rounded-lg bg-superficie-alta p-3 text-sm text-texto">{q.resposta}</p>
              <p className="mt-1 text-[0.75rem] text-texto-suave">Fundamento: {q.base}</p>
            </details>
          </article>
        ))}
      </section>

      <section id="simulado" className="scroll-mt-20 space-y-3">
        <h2 className="sobrelinha">Peças simuladas ({a.simulados.length}) — escolha uma e cronometre</h2>
        <SimuladosArea area={a.id} simulados={a.simulados} />
      </section>
    </div>
  );
}
