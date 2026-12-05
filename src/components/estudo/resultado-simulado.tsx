import { Check, Minus, X } from "lucide-react";
import type { QuestaoPublica } from "@/conteudo";
import { nomeDisciplina } from "@/lib/catalog";
import { TextoRico } from "./texto-rico";
import { cn } from "@/lib/utils";
import { textoAlternativa } from "@/conteudo/rotulos";

export type ItemCorrigido = { q: QuestaoPublica; gabarito: string; comentario: string; marcada: string | null; correta: boolean | null };

/** Boletim do simulado: nota, desempenho por disciplina e gabarito comentado. */
export function ResultadoSimulado({ titulo, regra, itens }: { titulo: string; regra: "sem_penalidade" | "cebraspe"; itens: ItemCorrigido[] }) {
  const acertos = itens.filter((i) => i.correta === true).length;
  const erros = itens.filter((i) => i.correta === false).length;
  const brancos = itens.length - acertos - erros;
  const nota = regra === "cebraspe" ? acertos - erros : acertos;
  const pct = Math.round((100 * acertos) / itens.length);
  const porDisc = Object.entries(
    itens.reduce<Record<string, { t: number; a: number }>>((m, i) => {
      const d = (m[i.q.disciplina] ??= { t: 0, a: 0 });
      d.t++; if (i.correta) d.a++;
      return m;
    }, {}),
  );
  const letrasDe = (q: QuestaoPublica) => (q.tipo === "certo_errado" ? ["C", "E"] : q.alternativas.map((_, k) => String.fromCharCode(65 + k)));

  return (
    <div className="space-y-6">
      <section className="cartao-premium relative overflow-hidden rounded-2xl border border-borda p-6 sm:p-8">
        <span className="absolute inset-x-0 top-0 h-1 bg-veritas-ouro" aria-hidden />
        <p className="sobrelinha">Resultado · {regra === "cebraspe" ? "regra Cebraspe (erro anula acerto)" : "correção comum"}</p>
        <h1 className="titulo-institucional mt-1.5 text-[1.625rem] leading-tight">{titulo}</h1>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div><p className="num text-3xl font-semibold">{nota}</p><p className="text-[0.75rem] text-texto-suave">Nota {regra === "cebraspe" ? "líquida" : `de ${itens.length}`}</p></div>
          <div><p className="num text-3xl font-semibold text-acerto">{acertos}</p><p className="text-[0.75rem] text-texto-suave">Acertos ({pct}%)</p></div>
          <div><p className="num text-3xl font-semibold text-erro">{erros}</p><p className="text-[0.75rem] text-texto-suave">Erros</p></div>
          <div><p className="num text-3xl font-semibold text-texto-suave">{brancos}</p><p className="text-[0.75rem] text-texto-suave">Em branco</p></div>
        </div>
        <div className="mt-6 space-y-2.5">
          {porDisc.map(([d, v]) => (
            <div key={d} className="flex items-center gap-3 text-[0.8125rem]">
              <span className="w-44 shrink-0 truncate">{nomeDisciplina(d)}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-superficie-alta"><span className="block h-full origin-left animate-cresce-x rounded-full" style={{ width: `${(100 * v.a) / v.t}%`, background: `var(--disc-${d})` }} /></span>
              <span className="num w-16 text-right text-texto-suave">{v.a}/{v.t}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-[0.9375rem] font-semibold">Gabarito comentado</h2>
        <ol className="space-y-4">
          {itens.map((i, k) => (
            <li key={i.q.id} className="rounded-2xl border border-borda bg-superficie p-5">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-[0.75rem] text-texto-suave">
                <span className={cn("grid h-6 w-6 place-items-center rounded-full text-white", i.correta ? "bg-acerto" : i.correta === false ? "bg-erro" : "bg-borda-forte")}>
                  {i.correta ? <Check className="h-3.5 w-3.5" /> : i.correta === false ? <X className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
                </span>
                <span className="num font-semibold text-texto">Questão {k + 1}</span> · {nomeDisciplina(i.q.disciplina)} › {i.q.assunto}
              </div>
              <TextoRico texto={i.q.enunciado} className="text-sm leading-relaxed" compacto />
              <ul className="mt-3 space-y-1">
                {letrasDe(i.q).map((l, j) => (
                  <li key={l} className={cn("flex gap-2 rounded-lg px-2 py-1 text-[0.8125rem]", l === i.gabarito && "bg-acerto/10 font-medium", l === i.marcada && l !== i.gabarito && "bg-erro/10")}>
                    <span className="font-bold">{l})</span> <TextoRico texto={textoAlternativa(i.q.alternativas, j, l)} compacto />
                    {l === i.marcada && <span className="ml-auto shrink-0 text-[0.6875rem] text-texto-suave">sua resposta</span>}
                  </li>
                ))}
              </ul>
              <p className="mt-3 border-t border-borda pt-3 text-[0.8125rem] leading-relaxed text-texto/90"><strong>Gabarito {i.gabarito}.</strong> <TextoRico texto={i.comentario} compacto /></p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
