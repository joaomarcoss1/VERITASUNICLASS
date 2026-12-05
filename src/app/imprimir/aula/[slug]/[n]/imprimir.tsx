"use client";
import { useEffect } from "react";
import { Printer } from "lucide-react";

export function Imprimir() {
  useEffect(() => {
    const t = setTimeout(() => window.print(), 600);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="mb-6 flex items-center justify-between rounded-lg bg-[#F4EFE6] px-4 py-3 text-sm print:hidden">
      <span>Na janela de impressão, escolha <strong>Salvar como PDF</strong>.</span>
      <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-md bg-[#0E1B2E] px-3 py-1.5 font-semibold text-white"><Printer className="h-4 w-4" /> Imprimir / PDF</button>
    </div>
  );
}
