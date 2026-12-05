import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { FundoVeritas } from "@/components/brand/fundo";
import { LogoUniClass } from "@/components/brand/logo";

export const metadata: Metadata = { title: "Validar certificado" };

async function validar(form: FormData) {
  "use server";
  const c = String(form.get("codigo") ?? "").replace(/[^0-9a-f]/gi, "").toUpperCase().slice(0, 32);
  redirect(c ? `/validar/${c}` : "/validar");
}

export default function ValidarPage() {
  return (
    <main className="relative grid min-h-dvh place-items-center px-4 py-16">
      <FundoVeritas />
      <div className="w-full max-w-md rounded-2xl border border-borda bg-superficie p-8 shadow-[0_20px_50px_-30px_rgba(14,27,46,.35)]">
        <LogoUniClass className="h-9" />
        <h1 className="titulo-institucional mt-6 text-2xl">Validar certificado</h1>
        <p className="mt-1.5 text-sm text-texto-suave">Digite o código impresso no certificado para confirmar a autenticidade.</p>
        <form action={validar} className="mt-5 flex gap-2">
          <label className="sr-only" htmlFor="codigo">Código</label>
          <input id="codigo" name="codigo" required placeholder="Ex.: 288D57F5F3F2" className="num h-11 min-w-0 flex-1 rounded-lg border border-borda bg-superficie px-3 font-mono uppercase tracking-wider outline-none focus:border-info focus:ring-2 focus:ring-info/20" />
          <button className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-primaria px-4 text-sm font-semibold text-primaria-texto"><ShieldCheck className="h-4 w-4" /> Validar</button>
        </form>
      </div>
    </main>
  );
}
