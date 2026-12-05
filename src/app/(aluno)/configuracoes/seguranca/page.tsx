import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { isDemoMode } from "@/lib/env";
import { DoisFatores } from "@/components/conta/dois-fatores";

export const metadata = { title: "Verificação em duas etapas" };

export default async function SegurancaPage({ searchParams }: { searchParams: Promise<{ voltar?: string }> }) {
  const { voltar } = await searchParams;
  const destino = voltar === "/admin" ? "/admin" : "/configuracoes";
  return (
    <div className="max-w-xl space-y-6">
      <Link href="/configuracoes" className="inline-flex items-center gap-1.5 text-sm text-texto-suave hover:text-texto"><ArrowLeft className="h-4 w-4" /> Configurações</Link>
      <h1 className="titulo-institucional text-[1.625rem] leading-tight sm:text-[1.875rem]">Verificação em duas etapas</h1>
      {isDemoMode ? (
        <p className="rounded-lg border border-dashed border-borda-forte p-5 text-sm text-texto-suave">Disponível quando o Supabase estiver conectado.</p>
      ) : (
        <DoisFatores destino={destino} />
      )}
    </div>
  );
}
