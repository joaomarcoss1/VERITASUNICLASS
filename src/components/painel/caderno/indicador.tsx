import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const TONS = {
  tinta: "bg-veritas-tinta text-veritas-ouro dark:bg-superficie-alta",
  salvia: "bg-salvia-suave text-salvia",
  ouro: "bg-revisar-suave text-revisar",
  vinho: "bg-erro-suave text-erro",
} as const;

/** Indicador com ícone em círculo cheio, número grande e rótulo abaixo de um fio. */
export function Indicador({ icone, tom, valor, rotulo, detalhe }: { icone: ReactNode; tom: keyof typeof TONS; valor: ReactNode; rotulo: string; detalhe?: ReactNode }) {
  return (
    <div className="cartao-premium group flex min-w-0 flex-col items-start gap-3 rounded-2xl border border-borda p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
      <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full transition-transform duration-500 ease-premium group-hover:rotate-[-8deg] group-hover:scale-105 [&_svg]:h-5 [&_svg]:w-5 sm:h-14 sm:w-14", TONS[tom])} aria-hidden>{icone}</span>
      <div className="w-full min-w-0 flex-1">
        <p className="num text-[1.375rem] font-semibold leading-none tracking-[-0.02em] sm:text-[1.625rem]">{valor}</p>
        <div className="my-2 h-px bg-borda" />
        <p className="truncate text-[0.8125rem] font-medium text-texto-suave">{rotulo}</p>
        {detalhe && <p className="truncate text-xs text-texto-suave/80">{detalhe}</p>}
      </div>
    </div>
  );
}
