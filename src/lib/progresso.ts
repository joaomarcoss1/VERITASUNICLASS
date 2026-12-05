import "server-only";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

/**
 * Progresso do aluno (respostas, aulas, simulados e certificados).
 * Produção: funções do banco (supabase/fase-2.sql). Se o banco ainda não
 * tiver a fase 2 — ou no modo demonstração — guarda num cookie httpOnly,
 * para a plataforma funcionar de ponta a ponta em qualquer cenário.
 */
export type Resposta = { l: string; c: boolean; t: number; n?: number };
export type SimuladoFeito = {
  id: string;
  titulo: string;
  regra: "sem_penalidade" | "cebraspe";
  data: string;
  nota: number;
  detalhes: { questoes: string[]; respostas: Record<string, { l: string | null; c: boolean | null }>; acertos: number; erros: number; brancos: number };
};
export type Certificado = { codigo: string; curso: string; titulo: string; horas: number; nome: string; emitido: string; inicio: string; fim: string };
export type Progresso = {
  fonte: "banco" | "local";
  respostas: Record<string, Resposta>;
  aulas: string[];
  simulados: SimuladoFeito[];
  certificados: Certificado[];
  revisar: string[];
};

const COOKIE = "vu-progresso";
const vazio = (): Omit<Progresso, "fonte"> => ({ respostas: {}, aulas: [], simulados: [], certificados: [], revisar: [] });

// Formato compacto do cookie (limite de ~4 KB por cookie)
type Compacto = { r?: Record<string, string>; a?: string[]; s?: [string, string, string, string, string[], string][]; c?: [string, string, string, number, string, string][] };

function compactar(p: Omit<Progresso, "fonte">): Compacto {
  return {
    r: Object.fromEntries(Object.entries(p.respostas).map(([k, v]) => [k, `${v.l}${v.c ? 1 : 0}`])),
    a: p.aulas,
    s: p.simulados.slice(0, 3).map((x) => [x.id, x.titulo.slice(0, 60), x.regra, x.data, x.detalhes.questoes, x.detalhes.questoes.map((q) => { const r = x.detalhes.respostas[q]; return r?.l ? `${r.l}${r.c ? 1 : 0}` : "-"; }).join(",")]),
    c: p.certificados.map((x) => [x.codigo, x.curso, x.titulo, x.horas, x.nome, x.emitido]),
  };
}

function expandir(c: Compacto): Omit<Progresso, "fonte"> {
  const respostas: Record<string, Resposta> = {};
  for (const [k, v] of Object.entries(c.r ?? {})) respostas[k] = { l: v.slice(0, -1), c: v.endsWith("1"), t: 0 };
  const simulados: SimuladoFeito[] = (c.s ?? []).map(([id, titulo, regra, data, questoes, marcas]) => {
    const lista = marcas.split(",");
    const rs: SimuladoFeito["detalhes"]["respostas"] = {};
    let acertos = 0, erros = 0, brancos = 0;
    questoes.forEach((q, i) => {
      const m = lista[i] ?? "-";
      if (m === "-") { rs[q] = { l: null, c: null }; brancos++; }
      else { const ok = m.endsWith("1"); rs[q] = { l: m.slice(0, -1), c: ok }; ok ? acertos++ : erros++; }
    });
    const r = regra as SimuladoFeito["regra"];
    return { id, titulo, regra: r, data, nota: r === "cebraspe" ? acertos - erros : acertos, detalhes: { questoes, respostas: rs, acertos, erros, brancos } };
  });
  const certificados: Certificado[] = (c.c ?? []).map(([codigo, curso, titulo, horas, nome, emitido]) => ({ codigo, curso, titulo, horas, nome, emitido, inicio: emitido.slice(0, 10), fim: emitido.slice(0, 10) }));
  return { respostas, aulas: c.a ?? [], simulados, certificados, revisar: [] };
}

async function lerCookie(): Promise<Omit<Progresso, "fonte">> {
  try {
    const raw = (await cookies()).get(COOKIE)?.value;
    if (!raw) return vazio();
    return expandir(JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as Compacto);
  } catch {
    return vazio();
  }
}

async function gravarCookie(p: Omit<Progresso, "fonte">) {
  let comp = compactar(p);
  let valor = Buffer.from(JSON.stringify(comp)).toString("base64url");
  for (let n = 2; valor.length > 3800 && n >= 0; n--) {
    comp = { ...comp, s: (comp.s ?? []).slice(0, n) };
    valor = Buffer.from(JSON.stringify(comp)).toString("base64url");
  }
  (await cookies()).set(COOKIE, valor, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 180 });
}

/** true quando a fase 2 está instalada no banco e há usuário logado. */
async function banco() {
  if (isDemoMode) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user ? { supabase, user: data.user } : null;
}

export async function getProgresso(): Promise<Progresso> {
  const b = await banco();
  if (b) {
    const { data, error } = await b.supabase.rpc("meu_progresso");
    if (!error && data) return { fonte: "banco", ...vazio(), ...(data as object) } as Progresso;
    if (error) console.warn("[progresso] fase 2 indisponível, usando armazenamento local:", error.code, error.message);
  }
  return { fonte: "local", ...(await lerCookie()) };
}

export async function salvarResposta(codigo: string, letra: string, correta: boolean, origem: string, tempo?: number) {
  const b = await banco();
  if (b) {
    const { error } = await b.supabase.rpc("registrar_resposta", { p_codigo: codigo, p_letra: letra, p_origem: origem, p_tempo: tempo ?? null });
    if (!error) return;
    console.warn("[progresso] registrar_resposta:", error.code, error.message);
  }
  const p = await lerCookie();
  const ant = p.respostas[codigo];
  p.respostas[codigo] = { l: letra, c: correta, t: Date.now(), n: (ant?.n ?? 0) + 1 };
  await gravarCookie(p);
}

export async function salvarAulaConcluida(codigo: string) {
  const b = await banco();
  if (b) {
    const { error } = await b.supabase.rpc("concluir_aula", { p_codigo: codigo });
    if (!error) return;
    console.warn("[progresso] concluir_aula:", error.code, error.message);
  }
  const p = await lerCookie();
  if (!p.aulas.includes(codigo)) p.aulas.push(codigo);
  await gravarCookie(p);
}

export async function salvarSimulado(s: Omit<SimuladoFeito, "id" | "data" | "nota">, duracao: number, respostas: Record<string, string>): Promise<string> {
  const b = await banco();
  if (b) {
    const { data, error } = await b.supabase.rpc("registrar_simulado", {
      p_titulo: s.titulo, p_regra: s.regra, p_duracao: duracao, p_questoes: s.detalhes.questoes, p_respostas: respostas,
    });
    if (!error && data) return String((data as { id: string }).id);
    console.warn("[progresso] registrar_simulado:", error?.code, error?.message);
  }
  const p = await lerCookie();
  const id = `local-${Date.now().toString(36)}`;
  const nota = s.regra === "cebraspe" ? s.detalhes.acertos - s.detalhes.erros : s.detalhes.acertos;
  p.simulados.unshift({ ...s, id, data: new Date().toISOString(), nota });
  for (const [cod, r] of Object.entries(s.detalhes.respostas)) if (r.l) p.respostas[cod] = { l: r.l, c: !!r.c, t: Date.now(), n: (p.respostas[cod]?.n ?? 0) + 1 };
  await gravarCookie(p);
  return id;
}

export async function salvarCertificado(c: { curso: string; titulo: string; horas: number; nome: string }): Promise<{ ok: true; codigo: string } | { ok: false; erro: string }> {
  const b = await banco();
  if (b) {
    const { data, error } = await b.supabase.rpc("emitir_certificado", { p_slug: c.curso });
    if (!error && data) return { ok: true, codigo: String(data) };
    if (error?.code === "P0001") return { ok: false, erro: error.message };
    console.warn("[progresso] emitir_certificado:", error?.code, error?.message);
  }
  const p = await lerCookie();
  const ja = p.certificados.find((x) => x.curso === c.curso);
  if (ja) return { ok: true, codigo: ja.codigo };
  const hoje = new Date().toISOString().slice(0, 10);
  const codigo = createHash("sha256").update(`${c.curso}|${c.nome}|${Date.now()}`).digest("hex").slice(0, 12).toUpperCase();
  p.certificados.push({ codigo, curso: c.curso, titulo: c.titulo, horas: c.horas, nome: c.nome, emitido: new Date().toISOString(), inicio: hoje, fim: hoje });
  await gravarCookie(p);
  return { ok: true, codigo };
}

export async function estatisticaQuestao(codigo: string): Promise<Record<string, number> | null> {
  const b = await banco();
  if (!b) return null;
  const { data, error } = await b.supabase.rpc("estatistica_questao", { p_codigo: codigo });
  return error ? null : (data as Record<string, number>);
}

/** Nome do aluno para o certificado. */
export async function nomeDoAluno(): Promise<string> {
  const b = await banco();
  if (!b) return "Marina Albuquerque";
  const { data } = await b.supabase.from("profiles").select("full_name").eq("id", b.user.id).single();
  return data?.full_name?.trim() || (b.user.user_metadata?.full_name as string) || "Aluno Veritas";
}
