import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { getProgresso } from "@/lib/progresso";
import { FundoVeritas } from "@/components/brand/fundo";
import { Certificado, type DadosCertificado } from "@/components/estudo/certificado";

export const metadata: Metadata = { title: "Validação de certificado" };
export const dynamic = "force-dynamic";

async function buscar(codigo: string): Promise<(DadosCertificado & { valido: boolean }) | null> {
  if (!isDemoMode) {
    const supabase = await createClient();
    const { data } = await supabase.rpc("validate_certificate", { p_code: codigo });
    const r = Array.isArray(data) ? data[0] : null;
    if (r) return { codigo, nome: r.student_name, titulo: r.course_title, horas: r.workload_hours, inicio: r.period_start, fim: r.period_end, emitido: r.issued_at, valido: r.valid };
  }
  // Certificados guardados localmente (modo demonstração / banco sem a fase 2)
  try {
    const c = (await getProgresso()).certificados.find((x) => x.codigo === codigo);
    if (c) return { ...c, valido: true };
  } catch {}
  return null;
}

export default async function ValidarCodigo({ params }: { params: Promise<{ codigo: string }> }) {
  const codigo = (await params).codigo.replace(/[^0-9a-f]/gi, "").toUpperCase();
  const c = await buscar(codigo);
  return (
    <main className="relative min-h-dvh px-4 py-12">
      <FundoVeritas />
      <div className="mx-auto max-w-[960px] space-y-6">
        <div className={`flex items-start gap-3 rounded-2xl border p-5 ${c?.valido ? "border-acerto/40 bg-acerto/[.07]" : "border-erro/40 bg-erro/[.07]"}`}>
          {c?.valido ? <CheckCircle2 className="h-6 w-6 shrink-0 text-acerto" /> : <XCircle className="h-6 w-6 shrink-0 text-erro" />}
          <div>
            <p className="font-semibold">{c ? (c.valido ? "Certificado autêntico" : "Certificado revogado") : "Certificado não encontrado"}</p>
            <p className="mt-0.5 text-sm text-texto-suave">
              {c ? `Emitido pela Academia Veritas UniClass para ${c.nome} · código ${codigo}.` : `Nenhum certificado com o código ${codigo || "informado"}. Confira os caracteres e tente de novo.`}
            </p>
          </div>
          <Link href="/validar" className="ml-auto shrink-0 text-[0.8125rem] font-semibold text-info hover:underline">Validar outro</Link>
        </div>
        {c && <Certificado c={c} />}
      </div>
    </main>
  );
}
