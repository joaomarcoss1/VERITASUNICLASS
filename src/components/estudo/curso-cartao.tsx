import Link from "next/link";
import { BookOpen, Clock3, PlayCircle } from "lucide-react";
import { aulasDoCurso, type Curso } from "@/conteudo";
import { Barra } from "@/components/ui/progress";

export const corCurso = (c: Curso) => `var(--disc-${c.modulos[0]?.aulas[0]?.disciplina ?? "portugues"})`;

/** Capa do curso: faixa na cor da disciplina, monograma em serifa e progresso real. */
export function CursoCartao({ c, feitas }: { c: Curso; feitas: string[] }) {
  const aulas = aulasDoCurso(c);
  const n = aulas.filter((a) => feitas.includes(a.id)).length;
  const p = aulas.length ? n / aulas.length : 0;
  const cor = corCurso(c);
  const iniciais = c.titulo.replace(/ para .*| do .*| Essencial/g, "").split(" ").filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]).join("");
  return (
    <Link href={`/cursos/${c.slug}`} className="cartao-premium group flex flex-col overflow-hidden rounded-2xl border border-borda">
      <div className="relative h-28 overflow-hidden" style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${cor} 92%, #0E1B2E), color-mix(in srgb, ${cor} 60%, #0E1B2E))` }}>
        <div className="absolute inset-0 opacity-[.18] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:14px_14px]" aria-hidden />
        <span className="absolute -bottom-6 -right-2 font-titulo text-[6.5rem] font-semibold italic leading-none text-white/20 transition-transform duration-700 ease-premium group-hover:-translate-y-2" aria-hidden>{iniciais}</span>
        <span className="absolute left-4 top-4 rounded-md bg-white/15 px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-white backdrop-blur">{aulas.length} aulas</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[0.9375rem] font-semibold leading-snug">{c.titulo}</h3>
        <p className="mt-1 line-clamp-2 text-[0.8125rem] text-texto-suave">{c.descricao}</p>
        <div className="mt-3 flex items-center gap-3 text-[0.75rem] text-texto-suave">
          <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" />{c.horas}h</span>
          <span className="inline-flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" />Apostila + mapa mental</span>
        </div>
        <div className="mt-auto pt-4">
          <div className="flex items-center gap-3">
            <Barra valor={p} rotulo={`Progresso em ${c.titulo}`} className="h-1.5" cor={cor} />
            <span className="num text-xs font-semibold">{Math.round(p * 100)}%</span>
          </div>
          <span className="mt-3 inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-info"><PlayCircle className="h-4 w-4 transition-transform group-hover:scale-110" />{n === 0 ? "Começar curso" : n === aulas.length ? "Revisar curso" : "Continuar"}</span>
        </div>
      </div>
    </Link>
  );
}
