import Link from "next/link";
import { botaoClasses } from "@/components/ui/button";

export default function NaoEncontrada() {
  return (
    <main className="grid min-h-dvh place-items-center bg-fundo px-4 text-texto">
      <div className="max-w-md text-center">
        <p className="num text-[3rem] font-semibold text-veritas-ouro">404</p>
        <h1 className="mt-2 text-xl font-semibold">Página não encontrada</h1>
        <p className="mt-2 text-sm text-texto-suave">O endereço pode ter mudado ou a página foi removida.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/inicio" className={botaoClasses("primaria")}>Ir para o início</Link>
          <Link href="/" className={botaoClasses("secundaria")}>Página inicial</Link>
        </div>
      </div>
    </main>
  );
}
