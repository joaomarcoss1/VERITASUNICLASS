"use client";
import { Printer } from "lucide-react";

export function BotaoImprimir({ rotulo = "Imprimir / PDF" }: { rotulo?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primaria px-4 text-sm font-semibold text-primaria-texto hover:bg-primaria/90">
      <Printer className="h-4 w-4" /> {rotulo}
    </button>
  );
}
