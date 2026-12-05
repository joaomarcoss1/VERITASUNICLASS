import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { aulasDoCurso, cursoPorSlug, parseMapa, type NoMapa } from "@/conteudo";
import { nomeDisciplina } from "@/lib/catalog";
import { Apostila } from "@/components/estudo/apostila";
import { LogoUniClass } from "@/components/brand/logo";
import { Imprimir } from "./imprimir";

export const metadata: Metadata = { title: "Apostila" };

function Arvore({ no }: { no: NoMapa }) {
  return (
    <ul className="ml-4 list-disc">
      {no.f.map((f, i) => <li key={i}>{f.t}{f.f.length > 0 && <Arvore no={f} />}</li>)}
    </ul>
  );
}

/** Versão para impressão / "Salvar como PDF" da apostila. */
export default async function ImprimirAula({ params }: { params: Promise<{ slug: string; n: string }> }) {
  const { slug, n } = await params;
  const c = cursoPorSlug(slug);
  const a = c ? aulasDoCurso(c)[Number(n) - 1] : undefined;
  if (!c || !a) notFound();
  return (
    <main className="mx-auto max-w-[760px] bg-white px-10 py-10 text-[#1a1a1a] print:p-0">
      <style>{"@page { size: A4 portrait; margin: 14mm; }"}</style>
      <Imprimir />
      <header className="flex items-center justify-between border-b-2 border-[#B8935A] pb-4">
        <LogoUniClass className="h-9" />
        <p className="text-right text-xs text-[#555]">{c.titulo}<br />Aula {n} · {nomeDisciplina(a.disciplina)}</p>
      </header>
      <h1 className="mt-8 font-titulo text-[2rem] font-semibold leading-tight">{a.titulo}</h1>
      <p className="mt-1 text-sm text-[#555]">Assunto: {a.assunto}</p>
      <Apostila md={a.apostila} className="mt-6 text-[0.95rem] [&_*]:!text-[#1a1a1a]" />
      <section className="mt-10 break-inside-avoid rounded-lg border border-[#ddd] p-5">
        <h2 className="mb-2 font-semibold">Mapa mental — {parseMapa(a.mapa).t}</h2>
        <div className="text-sm"><Arvore no={parseMapa(a.mapa)} /></div>
      </section>
      <footer className="mt-10 border-t border-[#ddd] pt-3 text-center text-[0.7rem] text-[#777]">Material de uso pessoal do aluno · Academia Veritas UniClass · reprodução proibida</footer>
    </main>
  );
}
