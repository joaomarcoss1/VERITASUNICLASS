import Link from "next/link";
import { Database, FileUp, PlaySquare, ShieldCheck } from "lucide-react";
import { contextoAdministrativo } from "@/lib/auth/roles";
import { QUESTOES_ENEM, QUESTOES_VERITAS } from "@/conteudo";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Administração" };

type Situacao = { veritas: number; enem: number; importadas: number; videos: number } | null;

async function situacao(): Promise<Situacao> {
  if (isDemoMode) return null;
  const { data, error } = await (await createClient()).rpc("situacao_acervo");
  return error ? null : (data as Situacao);
}

export default async function AdminPage() {
  const { papeis } = await contextoAdministrativo();
  const s = await situacao();
  const pode = (p: string) => papeis.includes("admin") || papeis.includes(p as never);
  const modulos = [
    { href: "/admin/questoes", t: "Importar questões", d: "Envie provas e listas em JSON ou CSV (com gabarito e comentário). Aparecem no banco de questões na hora.", i: FileUp, ok: pode("professor") || pode("revisor") },
    { href: "/admin/videos", t: "Vídeos das aulas", d: "Vincule vídeos do YouTube a cada aula, ou uma playlist inteira a um curso.", i: PlaySquare, ok: pode("professor") },
  ].filter((m) => m.ok);

  const numeros = [
    { t: "Inéditas Veritas", app: QUESTOES_VERITAS.length, banco: s?.veritas },
    { t: "ENEM oficial (INEP)", app: QUESTOES_ENEM.length, banco: s?.enem },
    { t: "Importadas pelo painel", app: null, banco: s?.importadas },
    { t: "Aulas com vídeo", app: null, banco: s?.videos },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="titulo-institucional text-3xl">Administração</h1>
        <p className="mt-1 text-texto-suave">Conteúdo da plataforma: questões, provas e videoaulas.</p>
      </div>

      <section className="cartao-premium rounded-xl border border-borda p-5">
        <p className="flex items-center gap-2 font-semibold"><Database className="h-4 w-4" /> Situação do acervo</p>
        {!s && <p className="mt-2 text-sm text-revisar">{isDemoMode ? "Modo demonstração (sem banco)." : "Não consegui ler o banco. Rode supabase/fase-3.sql no SQL Editor do Supabase."}</p>}
        <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {numeros.map((n) => (
            <div key={n.t}>
              <dt className="text-[0.75rem] text-texto-suave">{n.t}</dt>
              <dd className="num text-2xl font-semibold">{(n.banco ?? n.app ?? 0).toLocaleString("pt-BR")}</dd>
              {n.app !== null && s && n.banco !== n.app && <dd className="text-[0.6875rem] text-revisar">{n.app} no app · rode a fase {n.t.startsWith("ENEM") ? 3 : 2}</dd>}
            </div>
          ))}
        </dl>
      </section>

      <ul className="grid gap-4 sm:grid-cols-2">
        {modulos.map((m) => (
          <li key={m.href}>
            <Link href={m.href} className="cartao-premium flex h-full gap-3 rounded-xl border border-borda p-5 transition hover:border-borda-forte">
              <m.i className="h-5 w-5 shrink-0 text-veritas-ouro" />
              <span><span className="block font-semibold">{m.t}</span><span className="mt-1 block text-sm text-texto-suave">{m.d}</span></span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="flex items-center gap-2 text-[0.8125rem] text-texto-suave"><ShieldCheck className="h-4 w-4" /> Acesso protegido por papel (RBAC) e verificação em duas etapas. Toda importação fica registrada na auditoria.</p>
    </div>
  );
}
