"use client";
import { useEffect } from "react";
import Link from "next/link";
import { botaoClasses } from "@/components/ui/button";

/** Falha inesperada numa página: o aluno pode tentar de novo sem perder a sessão. */
export default function Erro({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[veritas] erro de página", error.digest ?? "", error.message);
  }, [error]);
  return (
    <main className="grid min-h-[70dvh] place-items-center px-4 text-texto">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold">Algo deu errado nesta página</h1>
        <p className="mt-2 text-sm text-texto-suave">Seu progresso já salvo não foi perdido. Tente de novo; se continuar, avise o suporte com o código abaixo.</p>
        {error.digest && <p className="num mt-3 text-[0.75rem] text-texto-suave">Código: {error.digest}</p>}
        <div className="mt-6 flex justify-center gap-2">
          <button type="button" onClick={reset} className={botaoClasses("primaria")}>Tentar de novo</button>
          <Link href="/inicio" className={botaoClasses("secundaria")}>Ir para o início</Link>
        </div>
      </div>
    </main>
  );
}
