import Link from "next/link";
import { LogOut } from "lucide-react";
import { sair } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardTitulo } from "@/components/ui/card";
import { ExcluirConta } from "@/components/aluno/excluir-conta";

export const metadata = { title: "Configurações" };

export default function ConfiguracoesPage() {
  return (
    <div className="space-y-6">
      <h1 className="titulo-institucional text-[1.625rem] leading-tight sm:text-[1.875rem]">Configurações</h1>
      <Card>
        <CardTitulo>Objetivo e rotina</CardTitulo>
        <p className="text-sm text-texto-suave">Mudou de concurso ou de disponibilidade? Refaça o onboarding — seu histórico é mantido.</p>
        <Link href="/onboarding" className="mt-3 inline-block text-sm font-semibold text-info hover:underline">Refazer objetivo e rotina</Link>
      </Card>
      <Card>
        <CardTitulo>Segurança</CardTitulo>
        <p className="text-sm text-texto-suave">Proteja sua conta com verificação em duas etapas (obrigatória para professores e administradores).</p>
        <Link href="/configuracoes/seguranca" className="mt-3 inline-block text-sm font-semibold text-info hover:underline">Verificação em duas etapas</Link>
      </Card>
      <Card>
        <CardTitulo>Privacidade (LGPD)</CardTitulo>
        <p className="text-sm text-texto-suave">Você pode baixar uma cópia de todos os seus dados ou excluir a conta a qualquer momento.</p>
        <div className="mt-3 flex flex-wrap items-start gap-3">
          <a href="/api/meus-dados" className="inline-flex h-10 items-center rounded-lg border border-borda px-4 text-sm font-semibold hover:border-borda-forte" download>Exportar meus dados (JSON)</a>
          <ExcluirConta />
        </div>
        <p className="mt-3 text-[0.8125rem] text-texto-suave">Veja a <Link href="/privacidade" className="text-info hover:underline">Política de Privacidade</Link>.</p>
      </Card>
      <form action={sair}><Button variante="secundaria"><LogOut className="h-4 w-4" /> Sair da conta</Button></form>
    </div>
  );
}
