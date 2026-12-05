import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PlayCircle } from "lucide-react";
import { CURSOS, aulasDoCurso } from "@/conteudo";
import { getProgresso } from "@/lib/progresso";
import { CabecalhoPagina } from "@/components/ui/card";
import { Barra } from "@/components/ui/progress";
import { Catalogo } from "@/components/cursos/catalogo";
import { CursoCartao, corCurso } from "@/components/estudo/curso-cartao";

export const metadata: Metadata = { title: "Meus cursos" };
export const dynamic = "force-dynamic";

export default async function CursosPage() {
  const prog = await getProgresso();
  const andamento = CURSOS.map((c) => {
    const aulas = aulasDoCurso(c);
    const feitas = aulas.filter((a) => prog.aulas.includes(a.id)).length;
    const prox = aulas.find((a) => !prog.aulas.includes(a.id));
    return { c, feitas, total: aulas.length, prox, idx: prox ? aulas.indexOf(prox) + 1 : aulas.length };
  }).filter((x) => x.feitas > 0 && x.prox);
  const porDisciplina: Record<string, number> = {};
  for (const c of CURSOS) for (const d of new Set(aulasDoCurso(c).map((a) => a.disciplina))) porDisciplina[d] = (porDisciplina[d] ?? 0) + 1;

  return (
    <div className="escalonado space-y-8">
      <CabecalhoPagina sobretitulo="Assinatura · acesso total" titulo="Meus cursos" descricao="Videoaulas, apostilas em PDF, mapas mentais e exercícios comentados em cada aula." />

      {andamento.length > 0 && (
        <section>
          <h2 className="mb-3 text-[0.9375rem] font-semibold">Continuar estudando</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {andamento.slice(0, 3).map(({ c, feitas, total, prox, idx }) => (
              <Link key={c.slug} href={`/cursos/${c.slug}/aula/${idx}`} className="cartao-premium group relative overflow-hidden rounded-2xl border border-borda p-5">
                <span className="absolute inset-y-0 left-0 w-1" style={{ background: corCurso(c) }} aria-hidden />
                <p className="text-[0.9375rem] font-semibold leading-snug">{c.titulo}</p>
                <p className="mt-1 text-xs text-texto-suave">Aula {idx} · {prox?.titulo}</p>
                <div className="mt-4 flex items-center gap-3">
                  <Barra valor={feitas / total} rotulo={`Progresso em ${c.titulo}`} className="h-1.5" cor={corCurso(c)} />
                  <span className="num text-xs font-semibold">{Math.round((100 * feitas) / total)}%</span>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-info"><PlayCircle className="h-4 w-4 transition-transform group-hover:scale-110" /> Continuar</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-[0.9375rem] font-semibold">Cursos Veritas</h2>
          <span className="text-xs text-texto-suave">{CURSOS.length} cursos · {CURSOS.reduce((n, c) => n + aulasDoCurso(c).length, 0)} aulas</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {CURSOS.map((c) => <CursoCartao key={c.slug} c={c} feitas={prog.aulas} />)}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-[0.9375rem] font-semibold">Preparatórios por concurso</h2>
        <Suspense><Catalogo cursosPorDisciplina={porDisciplina} /></Suspense>
      </section>
    </div>
  );
}
