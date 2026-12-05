"use client";
import { useActionState } from "react";
import { CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { definirVideo, importarQuestoes, vincularPlaylist, type ResultadoImportacao, type ResultadoVideo } from "@/app/actions/admin";
import { cn } from "@/lib/utils";

const campo = "w-full min-w-0 rounded-lg border border-borda bg-superficie px-3 text-sm text-texto outline-none transition focus:border-info focus:ring-2 focus:ring-info/20";
const botao = "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition disabled:opacity-50";

function Aviso({ r }: { r: { ok: boolean; mensagem: string } | null }) {
  if (!r) return null;
  return (
    <p role="status" className={cn("flex items-start gap-2 rounded-lg px-3 py-2 text-sm", r.ok ? "bg-acerto/10 text-acerto" : "bg-erro/10 text-erro")}>
      {r.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />}{r.mensagem}
    </p>
  );
}

export function FormImportarQuestoes() {
  const [r, acao, pendente] = useActionState<ResultadoImportacao | null, FormData>(importarQuestoes, null);
  return (
    <form action={acao} className="space-y-3">
      <label className="block text-sm font-medium">Arquivo (.json ou .csv)
        <input type="file" name="arquivo" accept=".json,.csv,application/json,text/csv" className="mt-1 block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-superficie-alta file:px-3 file:py-2 file:text-sm file:font-semibold" />
      </label>
      <label className="block text-sm font-medium">…ou cole o conteúdo
        <textarea name="texto" rows={8} className={cn(campo, "mt-1 py-2 font-mono text-[0.75rem]")} placeholder='[{"disciplina":"portugues","assunto":"Crase","banca":"FGV","ano":2024,"enunciado":"…","alternativas":["…","…","…","…","…"],"correta":"B","comentario":"…"}]' />
      </label>
      <label className="block text-sm font-medium">Prefixo do código (para questões sem código)
        <input name="prefixo" defaultValue="imp" maxLength={12} className={cn(campo, "mt-1 h-10 max-w-48")} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button name="validar" value="1" disabled={pendente} className={cn(botao, "border border-borda hover:bg-superficie-alta")}>Só validar</button>
        <button disabled={pendente} className={cn(botao, "bg-primaria text-primaria-texto hover:bg-primaria/90")}>{pendente && <Loader2 className="h-4 w-4 animate-spin" />}Importar para o banco</button>
      </div>
      <Aviso r={r} />
      {!!r?.erros?.length && (
        <details className="rounded-lg border border-borda p-3 text-sm" open={r.erros.length <= 10}>
          <summary className="cursor-pointer font-semibold">{r.erros.length} linha(s) com problema</summary>
          <ul className="mt-2 max-h-64 space-y-1 overflow-auto text-[0.8125rem] text-texto-suave">
            {r.erros.slice(0, 200).map((e, i) => <li key={i}><strong className="num text-texto">#{e.linha}</strong> {e.erro}</li>)}
          </ul>
        </details>
      )}
    </form>
  );
}

export function FormVideoAula({ aula, atual }: { aula: string; atual?: string }) {
  const [r, acao, pendente] = useActionState<ResultadoVideo | null, FormData>(definirVideo, null);
  return (
    <form action={acao} className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <input type="hidden" name="aula" value={aula} />
      <input name="link" defaultValue={atual ? `https://youtu.be/${atual}` : ""} placeholder="https://www.youtube.com/watch?v=…" aria-label="Link do vídeo no YouTube" className={cn(campo, "h-9 flex-1")} />
      <button disabled={pendente} className={cn(botao, "h-9 border border-borda hover:bg-superficie-alta")}>{pendente ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}</button>
      {r && <span className={cn("text-[0.75rem]", r.ok ? "text-acerto" : "text-erro")}>{r.mensagem}</span>}
    </form>
  );
}

export function FormPlaylist({ cursos }: { cursos: { slug: string; titulo: string; aulas: number }[] }) {
  const [r, acao, pendente] = useActionState<ResultadoVideo | null, FormData>(vincularPlaylist, null);
  return (
    <form action={acao} className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
        <select name="curso" aria-label="Curso" className={cn(campo, "h-10")}>
          {cursos.map((c) => <option key={c.slug} value={c.slug}>{c.titulo} ({c.aulas} aulas)</option>)}
        </select>
        <input name="playlist" placeholder="https://www.youtube.com/playlist?list=PL…" aria-label="Link da playlist" className={cn(campo, "h-10")} />
        <button disabled={pendente} className={cn(botao, "bg-primaria text-primaria-texto hover:bg-primaria/90")}>{pendente && <Loader2 className="h-4 w-4 animate-spin" />}Vincular na ordem</button>
      </div>
      <Aviso r={r} />
    </form>
  );
}
