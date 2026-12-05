"use server";
import { revalidatePath } from "next/cache";
import { aulasDoCurso, cursoPorSlug, localizarAula } from "@/conteudo";
import { contextoAdministrativo, type Papel } from "@/lib/auth/roles";
import { isDemoMode } from "@/lib/env";
import { lerQuestoes } from "@/lib/importacao";
import { createClient } from "@/lib/supabase/server";
import { idDaPlaylist, idDoYoutube, infoDoVideo, videosDaPlaylist } from "@/lib/youtube";

async function exigir(papeis: Papel[]) {
  const ctx = await contextoAdministrativo();
  if (!ctx.aal2) return { erro: "Ative a verificação em duas etapas para usar o painel." } as const;
  if (!ctx.papeis.some((p) => p === "admin" || papeis.includes(p))) return { erro: "Seu perfil não tem permissão para esta ação." } as const;
  if (isDemoMode) return { erro: "Modo demonstração: conecte o Supabase para gravar no banco." } as const;
  return { supabase: await createClient() } as const;
}

export type ResultadoImportacao = { ok: boolean; mensagem: string; novas?: number; atualizadas?: number; erros?: { linha: number; erro: string }[] };

export async function importarQuestoes(_: ResultadoImportacao | null, form: FormData): Promise<ResultadoImportacao> {
  const arquivo = form.get("arquivo");
  let texto = String(form.get("texto") ?? "");
  if (arquivo instanceof File && arquivo.size > 0) {
    if (arquivo.size > 8 * 1024 * 1024) return { ok: false, mensagem: "Arquivo acima de 8 MB. Divida em partes." };
    texto = await arquivo.text();
  }
  if (!texto.trim()) return { ok: false, mensagem: "Envie um arquivo .json/.csv ou cole o conteúdo." };
  const { itens, erros } = lerQuestoes(texto, String(form.get("prefixo") || "imp").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12) || "imp");
  if (!itens.length) return { ok: false, mensagem: "Nenhuma questão válida encontrada.", erros };
  if (form.get("validar") === "1") return { ok: true, mensagem: `${itens.length} questão(ões) válidas — nada foi gravado ainda.`, erros };

  const g = await exigir(["professor", "revisor"]);
  if ("erro" in g) return { ok: false, mensagem: g.erro!, erros };
  let novas = 0, atualizadas = 0;
  const todosErros = [...erros];
  for (let i = 0; i < itens.length; i += 200) {
    const lote = itens.slice(i, i + 200);
    const { data, error } = await g.supabase.rpc("importar_questoes", { p_itens: lote });
    if (error) return { ok: false, mensagem: `Falha no banco (${error.code}): ${error.message}. A fase 3 foi instalada?`, novas, atualizadas, erros: todosErros };
    const r = data as { novas: number; atualizadas: number; erros: { item: number; erro: string }[] };
    novas += r.novas; atualizadas += r.atualizadas;
    todosErros.push(...r.erros.map((e) => ({ linha: i + e.item, erro: e.erro })));
  }
  revalidatePath("/questoes");
  return { ok: true, mensagem: `Importação concluída: ${novas} nova(s), ${atualizadas} atualizada(s).`, novas, atualizadas, erros: todosErros };
}

export type ResultadoVideo = { ok: boolean; mensagem: string };

export async function definirVideo(_: ResultadoVideo | null, form: FormData): Promise<ResultadoVideo> {
  const aula = String(form.get("aula") ?? "");
  const loc = localizarAula(aula);
  if (!loc) return { ok: false, mensagem: "Aula não encontrada." };
  const link = String(form.get("link") ?? "").trim();
  const id = link ? idDoYoutube(link) : "";
  if (link && !id) return { ok: false, mensagem: "Link do YouTube não reconhecido." };
  const g = await exigir(["professor"]);
  if ("erro" in g) return { ok: false, mensagem: g.erro! };
  let titulo = "";
  if (id) {
    const info = await infoDoVideo(id);
    if (!info) return { ok: false, mensagem: "Vídeo indisponível ou com incorporação desativada pelo dono." };
    titulo = `${info.titulo} (${info.canal})`;
  }
  const { error } = await g.supabase.rpc("definir_video_aula", { p_codigo: aula, p_youtube: id || "" });
  if (error) return { ok: false, mensagem: `Falha no banco (${error.code}): ${error.message}` };
  revalidatePath(`/cursos/${loc.curso.slug}`, "layout");
  revalidatePath("/admin/videos");
  return { ok: true, mensagem: id ? `Vídeo vinculado: ${titulo}` : "Vídeo removido da aula." };
}

/** Vincula os vídeos de uma playlist às aulas de um curso, na ordem. */
export async function vincularPlaylist(_: ResultadoVideo | null, form: FormData): Promise<ResultadoVideo> {
  const curso = cursoPorSlug(String(form.get("curso") ?? ""));
  if (!curso) return { ok: false, mensagem: "Escolha um curso." };
  const pl = idDaPlaylist(String(form.get("playlist") ?? ""));
  if (!pl) return { ok: false, mensagem: "Link de playlist não reconhecido (precisa ter list=…)." };
  const g = await exigir(["professor"]);
  if ("erro" in g) return { ok: false, mensagem: g.erro! };
  const videos = await videosDaPlaylist(pl);
  if (!videos.length) return { ok: false, mensagem: "Playlist vazia, privada ou inacessível." };
  const aulas = aulasDoCurso(curso);
  let n = 0;
  for (let i = 0; i < Math.min(aulas.length, videos.length); i++) {
    const { error } = await g.supabase.rpc("definir_video_aula", { p_codigo: aulas[i].id, p_youtube: videos[i].id });
    if (error) return { ok: false, mensagem: `Parou na aula ${i + 1} (${error.code}): ${error.message}` };
    n++;
  }
  revalidatePath(`/cursos/${curso.slug}`, "layout");
  revalidatePath("/admin/videos");
  return { ok: true, mensagem: `${n} aula(s) de "${curso.titulo}" receberam vídeos da playlist (${videos.length} vídeo(s) encontrados).` };
}
