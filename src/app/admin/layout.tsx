import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { LogoUniClass } from "@/components/brand/logo";
import { FundoVeritas } from "@/components/brand/fundo";
import { contextoAdministrativo, PAPEIS_ADMINISTRATIVOS } from "@/lib/auth/roles";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const ctx = await contextoAdministrativo();
  if (!ctx.papeis.some((p) => PAPEIS_ADMINISTRATIVOS.includes(p))) redirect("/inicio");
  return (
    <div className="relative min-h-dvh">
      <FundoVeritas />
      <header className="vidro-tinta sticky top-0 z-20 flex items-center justify-between border-b border-veritas-ouro/20 px-5 py-4">
        <LogoUniClass invertido />
        <span className="text-xs font-semibold uppercase tracking-widest text-veritas-ouro">Painel administrativo</span>
      </header>
      <main className="relative mx-auto max-w-5xl px-5 py-8">
        {ctx.aal2 ? children : (
          <div role="alert" className="flex gap-3 rounded-lg bg-revisar-suave p-5 text-revisar">
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Verificação em duas etapas obrigatória</p>
              <p className="mt-1 text-sm">Perfis administrativos precisam de 2FA ativo. Configure um app autenticador (Google Authenticator, Authy, 1Password…) e volte aqui.</p>
              <Link href="/configuracoes/seguranca?voltar=/admin" className="mt-3 inline-block rounded-lg bg-revisar px-3 py-2 text-sm font-semibold text-white">Ativar verificação em duas etapas</Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
