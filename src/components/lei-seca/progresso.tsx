"use client";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const chave = (slug: string) => `vu-lei-lidas:${slug}`;

function ler(slug: string): number[] {
  try { return JSON.parse(localStorage.getItem(chave(slug)) ?? "[]"); } catch { return []; }
}

/** Marca a parte como lida (fica salvo neste navegador). */
export function MarcarLida({ slug, parte }: { slug: string; parte: number }) {
  const [lidas, setLidas] = useState<number[]>([]);
  useEffect(() => setLidas(ler(slug)), [slug]);
  const feita = lidas.includes(parte);
  function alternar() {
    const nova = feita ? lidas.filter((x) => x !== parte) : [...lidas, parte];
    setLidas(nova);
    try { localStorage.setItem(chave(slug), JSON.stringify(nova)); } catch {}
    window.dispatchEvent(new Event("vu-lei-lidas"));
  }
  return (
    <button type="button" onClick={alternar} aria-pressed={feita}
      className={cn("inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-semibold transition", feita ? "border-acerto/40 bg-acerto/10 text-acerto" : "border-borda hover:bg-superficie-alta")}>
      <Check className="h-4 w-4" /> {feita ? "Lida" : "Marcar como lida"}
    </button>
  );
}

/** Indicador "lida" no sumário. */
export function SinalLida({ slug, parte }: { slug: string; parte: number }) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const f = () => setOk(ler(slug).includes(parte));
    f();
    window.addEventListener("vu-lei-lidas", f);
    return () => window.removeEventListener("vu-lei-lidas", f);
  }, [slug, parte]);
  return ok ? <Check className="h-3.5 w-3.5 shrink-0 text-acerto" aria-label="lida" /> : null;
}

export function ContadorLidas({ slug, total }: { slug: string; total: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const f = () => setN(ler(slug).length);
    f();
    window.addEventListener("vu-lei-lidas", f);
    return () => window.removeEventListener("vu-lei-lidas", f);
  }, [slug]);
  if (!n) return null;
  return <span className="num text-[0.75rem] text-acerto">{n}/{total} partes lidas</span>;
}
