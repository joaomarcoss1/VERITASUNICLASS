"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Estado =
  | { fase: "carregando" }
  | { fase: "ativo"; aal2: boolean; fatorId: string }
  | { fase: "inativo" }
  | { fase: "cadastro"; fatorId: string; qr: string; segredo: string };

/** Cadastro e verificação de TOTP (app autenticador) pelo Supabase Auth MFA. */
export function DoisFatores({ destino }: { destino: string }) {
  const sb = createClient();
  const router = useRouter();
  const [estado, setEstado] = useState<Estado>({ fase: "carregando" });
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function atualizar() {
    const [{ data: f }, { data: aal }] = await Promise.all([sb.auth.mfa.listFactors(), sb.auth.mfa.getAuthenticatorAssuranceLevel()]);
    const totp = f?.totp?.find((x) => x.status === "verified");
    setEstado(totp ? { fase: "ativo", aal2: aal?.currentLevel === "aal2", fatorId: totp.id } : { fase: "inativo" });
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { atualizar(); }, []);

  async function cadastrar() {
    setErro(""); setOcupado(true);
    // Remove cadastros pela metade antes de começar outro
    const { data: f } = await sb.auth.mfa.listFactors();
    for (const x of f?.all ?? []) if (x.status === "unverified") await sb.auth.mfa.unenroll({ factorId: x.id });
    const { data, error } = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: `Veritas ${new Date().toISOString().slice(0, 10)}` });
    setOcupado(false);
    if (error || !data) return setErro(error?.message ?? "Não foi possível iniciar o cadastro.");
    setEstado({ fase: "cadastro", fatorId: data.id, qr: data.totp.qr_code, segredo: data.totp.secret });
  }

  async function verificar(fatorId: string) {
    setErro(""); setOcupado(true);
    const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: fatorId, code: codigo.trim() });
    setOcupado(false);
    if (error) return setErro("Código incorreto ou expirado. Confira o relógio do celular e tente de novo.");
    setCodigo("");
    await atualizar();
    router.refresh();
    if (destino === "/admin") router.push("/admin");
  }

  const entradaCodigo = (fatorId: string, rotulo: string) => (
    <form onSubmit={(e) => { e.preventDefault(); verificar(fatorId); }} className="flex flex-wrap items-end gap-2">
      <label className="text-sm font-medium">Código de 6 dígitos
        <input value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" required minLength={6}
          className="num mt-1 block h-11 w-40 rounded-lg border border-borda bg-superficie px-3 text-center text-lg tracking-[0.3em] outline-none focus:border-info focus:ring-2 focus:ring-info/20" />
      </label>
      <button disabled={ocupado || codigo.length !== 6} className="inline-flex h-11 items-center gap-2 rounded-lg bg-primaria px-4 text-sm font-semibold text-primaria-texto disabled:opacity-50">
        {ocupado && <Loader2 className="h-4 w-4 animate-spin" />}{rotulo}
      </button>
    </form>
  );

  return (
    <div className="cartao-premium space-y-4 rounded-2xl border border-borda p-5">
      {estado.fase === "carregando" && <p className="flex items-center gap-2 text-sm text-texto-suave"><Loader2 className="h-4 w-4 animate-spin" /> Carregando…</p>}

      {estado.fase === "inativo" && (
        <>
          <p className="text-sm text-texto-suave">Depois de ativar, o login pede também um código do app autenticador do seu celular.</p>
          <button onClick={cadastrar} disabled={ocupado} className="inline-flex h-11 items-center gap-2 rounded-lg bg-primaria px-4 text-sm font-semibold text-primaria-texto disabled:opacity-50">
            {ocupado ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />} Ativar verificação em duas etapas
          </button>
        </>
      )}

      {estado.fase === "cadastro" && (
        <>
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            <li>Abra o app autenticador e escaneie o QR code.</li>
            <li>Digite o código de 6 dígitos que aparecer.</li>
          </ol>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={estado.qr} alt="QR code para o app autenticador" className="h-48 w-48 rounded-lg bg-white p-2" />
          <p className="text-[0.75rem] text-texto-suave">Sem câmera? Digite a chave: <code className="num break-all font-semibold text-texto">{estado.segredo}</code></p>
          {entradaCodigo(estado.fatorId, "Confirmar")}
        </>
      )}

      {estado.fase === "ativo" && (
        <>
          <p className="flex items-center gap-2 text-sm font-semibold text-acerto"><CheckCircle2 className="h-4 w-4" /> Verificação em duas etapas ativa</p>
          {estado.aal2 ? (
            destino === "/admin" && <button onClick={() => router.push("/admin")} className="text-sm font-semibold text-info hover:underline">Ir para o painel administrativo →</button>
          ) : (
            <>
              <p className="text-sm text-texto-suave">Para liberar áreas protegidas nesta sessão, confirme com o código atual do app.</p>
              {entradaCodigo(estado.fatorId, "Verificar")}
            </>
          )}
        </>
      )}

      {erro && <p role="alert" className="text-sm text-erro">{erro}</p>}
    </div>
  );
}
