import { Fragment, type ReactNode } from "react";

/** Negrito/itálico inline, sem HTML bruto (seguro por construção). */
function inline(txt: string): ReactNode[] {
  const partes = txt.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g);
  return partes.map((p, i) =>
    p.startsWith("**") && p.length > 4 ? <strong key={i} className="font-semibold text-texto">{p.slice(2, -2)}</strong>
    : p.startsWith("*") && p.length > 2 ? <em key={i}>{p.slice(1, -1)}</em>
    : <Fragment key={i}>{p}</Fragment>,
  );
}

type Tipo = "ul" | "ol" | "quote" | "tabela" | "p";
const tipoDe = (l: string): Tipo => (l.startsWith("- ") ? "ul" : /^\d+\.\s/.test(l) ? "ol" : l.startsWith("> ") ? "quote" : l.startsWith("|") ? "tabela" : "p");

function Tabela({ linhas }: { linhas: string[] }) {
  const celulas = (l: string) => l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
  const [cab, ...resto] = linhas;
  const corpo = resto.filter((l) => !/^\|?\s*:?-{2,}/.test(l));
  return (
    <div className="my-4 overflow-x-auto rounded-xl border border-borda">
      <table className="w-full min-w-[420px] text-[0.875rem]">
        <thead className="bg-superficie-alta/70 text-left"><tr>{celulas(cab).map((c, i) => <th key={i} className="px-3 py-2 font-semibold">{inline(c)}</th>)}</tr></thead>
        <tbody>{corpo.map((l, i) => <tr key={i} className="border-t border-borda">{celulas(l).map((c, j) => <td key={j} className="px-3 py-2 align-top leading-relaxed">{inline(c)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Grupo({ tipo, linhas }: { tipo: Tipo; linhas: string[] }) {
  if (tipo === "ul")
    return (
      <ul className="my-3 space-y-1.5">
        {linhas.map((l, j) => <li key={j} className="relative pl-5 leading-relaxed before:absolute before:left-1 before:top-[0.6em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-texto-suave/60">{inline(l.slice(2))}</li>)}
      </ul>
    );
  if (tipo === "ol")
    return (
      <ol className="my-3 list-decimal space-y-1.5 pl-6 marker:font-semibold marker:text-texto-suave">
        {linhas.map((l, j) => <li key={j} className="pl-1 leading-relaxed">{inline(l.replace(/^\d+\.\s/, ""))}</li>)}
      </ol>
    );
  if (tipo === "quote") return <blockquote className="my-4 rounded-r-xl border-l-[3px] border-veritas-ouro bg-veritas-ouro/[.07] px-4 py-3 text-[0.9375rem] font-medium">{inline(linhas.map((l) => l.slice(2)).join(" "))}</blockquote>;
  if (tipo === "tabela") return <Tabela linhas={linhas} />;
  return <p className="my-3 leading-relaxed">{inline(linhas.join(" "))}</p>;
}

/** Renderizador mínimo de Markdown para as apostilas (##, listas, numeração, citações, tabelas, parágrafos). */
export function Apostila({ md, className }: { md: string; className?: string }) {
  const blocos = md.split(/\n{2,}/);
  return (
    <div className={className}>
      {blocos.map((b, i) => {
        const linhas = b.split("\n").filter((l) => l.trim());
        if (!linhas.length) return null;
        if (linhas[0].startsWith("## ")) {
          const [h, ...resto] = linhas;
          return (
            <Fragment key={i}>
              <h2 className="mb-2 mt-7 flex items-center gap-2 text-[1.0625rem] font-semibold tracking-[-0.01em] text-texto first:mt-0">
                <span className="h-4 w-1 rounded-full bg-veritas-ouro" aria-hidden />{h.slice(3)}
              </h2>
              {resto.length > 0 && <Apostila md={resto.join("\n")} />}
            </Fragment>
          );
        }
        // Agrupa linhas consecutivas do mesmo tipo (lista, citação, tabela, texto)
        const grupos: { tipo: Tipo; linhas: string[] }[] = [];
        for (const l of linhas) {
          const t = tipoDe(l);
          const ult = grupos[grupos.length - 1];
          if (ult && ult.tipo === t) ult.linhas.push(l);
          else grupos.push({ tipo: t, linhas: [l] });
        }
        return <Fragment key={i}>{grupos.map((g, j) => <Grupo key={j} {...g} />)}</Fragment>;
      })}
    </div>
  );
}
