import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Texto de questão com parágrafos, **negrito**, *itálico* e imagens
 * `![](https://…)`. Sem HTML bruto: tudo vira elementos React (seguro por
 * construção). Imagens só de origens conhecidas (provas oficiais e Storage).
 */
const ORIGENS_IMAGEM = [/^https:\/\/enem\.dev\//, /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\//];
const IMG = /!\[([^\]]*)\]\(([^)\s]+)\)/g;

function inline(txt: string, chave: string): ReactNode[] {
  return txt.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g).map((p, i) =>
    p.startsWith("**") && p.length > 4 ? <strong key={`${chave}-${i}`} className="font-semibold">{p.slice(2, -2)}</strong>
    : p.startsWith("*") && p.length > 2 && !p.startsWith("* ") ? <em key={`${chave}-${i}`}>{p.slice(1, -1)}</em>
    : <Fragment key={`${chave}-${i}`}>{p}</Fragment>,
  );
}

function linha(txt: string, chave: string, compacto: boolean): ReactNode[] {
  const out: ReactNode[] = [];
  let ultimo = 0;
  for (const m of txt.matchAll(IMG)) {
    const antes = txt.slice(ultimo, m.index);
    if (antes) out.push(...inline(antes, `${chave}-t${m.index}`));
    const src = m[2];
    if (ORIGENS_IMAGEM.some((r) => r.test(src))) {
      out.push(
        // eslint-disable-next-line @next/next/no-img-element
        <img key={`${chave}-i${m.index}`} src={src} alt={m[1] || "Figura da questão"} loading="lazy" decoding="async"
          className={cn("my-2 block h-auto max-w-full rounded-md border border-borda bg-white", compacto ? "max-h-56" : "max-h-[28rem]")} />,
      );
    }
    ultimo = (m.index ?? 0) + m[0].length;
  }
  const resto = txt.slice(ultimo);
  if (resto) out.push(...inline(resto, `${chave}-f`));
  return out;
}

export function TextoRico({ texto: bruto, className, compacto = false }: { texto: string | null | undefined; className?: string; compacto?: boolean }) {
  const texto = bruto ?? "";
  const blocos = texto.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  if (compacto && blocos.length <= 1 && !texto.includes("![")) return <span className={className}>{inline(texto, "c")}</span>;
  return (
    <span className={cn("block space-y-2", className)}>
      {blocos.map((b, i) => (
        <span key={i} className="block whitespace-pre-line">{linha(b, String(i), compacto)}</span>
      ))}
    </span>
  );
}
