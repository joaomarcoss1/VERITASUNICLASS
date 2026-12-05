import { Fragment, type ReactNode } from "react";

/** Negrito/itálico inline, sem HTML bruto (seguro por construção). */
function inline(txt: string): ReactNode[] {
  const partes = txt.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return partes.map((p, i) =>
    p.startsWith("**") ? <strong key={i} className="font-semibold text-texto">{p.slice(2, -2)}</strong>
    : p.startsWith("*") && p.length > 2 ? <em key={i}>{p.slice(1, -1)}</em>
    : <Fragment key={i}>{p}</Fragment>,
  );
}

/** Renderizador mínimo de Markdown para as apostilas (##, listas, citações, parágrafos). */
export function Apostila({ md, className }: { md: string; className?: string }) {
  const blocos = md.split(/\n{2,}/);
  return (
    <div className={className}>
      {blocos.map((b, i) => {
        const linhas = b.split("\n");
        if (b.startsWith("## ")) {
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
        if (linhas.every((l) => l.startsWith("- "))) {
          return (
            <ul key={i} className="my-3 space-y-1.5">
              {linhas.map((l, j) => (
                <li key={j} className="relative pl-5 leading-relaxed before:absolute before:left-1 before:top-[0.6em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-texto-suave/60">{inline(l.slice(2))}</li>
              ))}
            </ul>
          );
        }
        if (b.startsWith("> ")) {
          return <blockquote key={i} className="my-4 rounded-r-xl border-l-[3px] border-veritas-ouro bg-veritas-ouro/[.07] px-4 py-3 text-[0.9375rem] font-medium">{inline(b.slice(2))}</blockquote>;
        }
        if (linhas.length > 1 && !linhas[0].startsWith("- ") && linhas.slice(1).every((l) => l.startsWith("- "))) {
          return <Apostila key={i} md={`${linhas[0]}\n\n${linhas.slice(1).join("\n")}`} />;
        }
        return <p key={i} className="my-3 leading-relaxed">{inline(b)}</p>;
      })}
    </div>
  );
}
