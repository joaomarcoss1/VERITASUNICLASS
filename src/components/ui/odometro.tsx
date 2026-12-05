"use client";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Número em "odômetro": cada algarismo rola até o valor ao aparecer na tela. */
export function Odometro({ valor, className, digitos }: { valor: number; className?: string; digitos?: number }) {
  const texto = String(Math.max(0, Math.round(valor))).padStart(digitos ?? 1, "0");
  const [pronto, setPronto] = useState(false);
  useEffect(() => { const id = requestAnimationFrame(() => setPronto(true)); return () => cancelAnimationFrame(id); }, []);
  return (
    <span className={cn("num inline-flex overflow-hidden leading-none", className)} aria-label={texto} role="img">
      {texto.split("").map((d, i) => (
        <span key={i} className="relative inline-block h-[1em] w-[0.62em] overflow-hidden" aria-hidden>
          <span className="absolute inset-x-0 top-0 flex flex-col transition-transform duration-[1400ms] ease-premium"
            style={{ transform: `translateY(-${pronto ? Number(d) : 0}em)`, transitionDelay: `${i * 120}ms` }}>
            {Array.from({ length: 10 }, (_, n) => <span key={n} className="block h-[1em] text-center">{n}</span>)}
          </span>
        </span>
      ))}
    </span>
  );
}
