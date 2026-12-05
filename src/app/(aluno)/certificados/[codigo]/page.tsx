import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getProgresso } from "@/lib/progresso";
import { Certificado } from "@/components/estudo/certificado";
import { BotaoImprimir } from "@/components/estudo/botao-imprimir";

export const metadata: Metadata = { title: "Certificado" };
export const dynamic = "force-dynamic";

export default async function VerCertificado({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  const c = (await getProgresso()).certificados.find((x) => x.codigo === codigo.toUpperCase());
  if (!c) notFound();
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/certificados" className="inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-texto-suave hover:text-texto"><ArrowLeft className="h-4 w-4" /> Certificados</Link>
        <div className="flex gap-2">
          <Link href={`/validar/${c.codigo}`} className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-borda px-4 text-sm font-semibold hover:bg-superficie-alta"><ShieldCheck className="h-4 w-4" /> Página de validação</Link>
          <BotaoImprimir />
        </div>
      </div>
      <div className="animate-sobe-fade"><Certificado c={{ ...c, nome: c.nome }} /></div>
    </div>
  );
}
