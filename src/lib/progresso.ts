import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { diaLocal } from "@/lib/utils";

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

/** Atividade de hoje no armazenamento local: [dia, aulas concluídas, questões respondidas]. */
type Hoje = [string, number, string[]?];
const COOKIE = "vu-progresso";
const COOKIE_RESP = "vu-respostas";
const LIMITE = 3800;

/** enem-2019-050 → e19050; enem-2019-001-es → e19001s (economiza espaço no cookie). */
const encurtar = (k: string) => k.replace(/^enem-20(\d\d)-(\d{3})(?:-(es|en))?$/, (_, a, n, l) => `e${a}${n}${l ? l[0] : ""}`);
const expandirChave = (k: string) => k.replace(/^e(\d\d)(\d{3})([se])?$/, (_, a, n, l) => `enem-20${a}-${n}${l ? (l === "s" ? "-es" : "-en") : ""}`);
const vazio = (): Omit<Progresso, "fonte"> => ({ respostas: {}, aulas: [], simulados: [], certificados: [], revisar: [] });

// Formato compacto do cookie (limite de ~4 KB por cookie)
type Compacto = { h?: Hoje; r?: Record<string, string>; a?: string[]; s?: [string, string, string, string, string[], string][]; c?: [string, string, string, number, string, string][] };

function compactar(p: Omit<Progresso, "fonte">, h?: Hoje): Compacto {
  return {
    ...(h ? { h } : {}),
    a: p.aulas,
    s: p.simulados.slice(0, 3).map((x) => [x.id, x.titulo.slice(0, 60), x.regra, x.data, x.detalhes.questoes.map(encurtar), x.detalhes.questoes.map((q) => { const r = x.detalhes.respostas[q]; return r?.l ? `${r.l}${r.c ? 1 : 0}` : "-"; }).join(",")]),
    c: p.certificados.map((x) => [x.codigo, x.curso, x.titulo, x.horas, x.nome, x.emitido]),
  };
}

function expandir(c: Compacto): Omit<Progresso, "fonte"> {
  const respostas: Record<string, Resposta> = {};
  for (const [k, v] of Object.entries(c.r ?? {})) respostas[expandirChave(k)] = { l: v.slice(0, -1), c: v.endsWith("1"), t: 0 };
  const simulados: SimuladoFeito[] = (c.s ?? []).map(([id, titulo, regra, data, curtas, marcas]) => {
    const questoes = curtas.map(expandirChave);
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
    const jar = await cookies();
    const ler = (nome: string) => { const v = jar.get(nome)?.value; return v ? JSON.parse(Buffer.from(v, "base64url").toString("utf8")) : null; };
    const base = (ler(COOKIE) ?? {}) as Compacto;
    const r = (ler(COOKIE_RESP) as Record<string, string> | null) ?? base.r ?? {};
    const p = expandir({ ...base, r });
    // Respostas de hoje recebem horário, para o Ciclo Veritas saber o que já foi feito no dia
    if (base.h?.[0] === diaLocal()) for (const k of base.h[2] ?? []) { const id = expandirChave(k); if (p.respostas[id]) p.respostas[id].t = Date.now(); }
    return p;
  } catch {
    return vazio();
  }
}

/** Aulas concluídas hoje no armazenamento local: [dia, quantidade]. */
async function lerHoje(): Promise<Hoje | undefined> {
  try {
    const v = (await cookies()).get(COOKIE)?.value;
    return v ? (JSON.parse(Buffer.from(v, "base64url").toString("utf8")) as Compacto).h : undefined;
  } catch {
    return undefined;
  }
}

async function gravarCookie(p: Omit<Progresso, "fonte">, h?: Hoje) {
  const b64 = (x: unknown) => Buffer.from(JSON.stringify(x)).toString("base64url");
  let comp = compactar(p, h ?? (await lerHoje()));
  let valor = b64(comp);
  for (let n = 2; valor.length > LIMITE && n >= 0; n--) {
    comp = { ...comp, s: (comp.s ?? []).slice(0, n) };
    valor = b64(comp);
  }
  // Respostas em cookie próprio; se passar do limite, descarta as mais antigas
  let resp = Object.entries(p.respostas).map(([k, v]) => [encurtar(k), `${v.l}${v.c ? 1 : 0}`] as const);
  let valorResp = b64(Object.fromEntries(resp));
  while (valorResp.length > LIMITE && resp.length) {
    resp = resp.slice(Math.max(1, Math.ceil(resp.length * 0.1)));
    valorResp = b64(Object.fromEntries(resp));
  }
  const jar = await cookies();
  const op = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 180 };
  jar.set(COOKIE, valor, op);
  jar.set(COOKIE_RESP, valorResp, op);
}

/** true quando a fase 2 está instalada no banco e há usuário logado. */
const banco = cache(async () => {
  if (isDemoMode) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user ? { supabase, user: data.user } : null;
});

/** Progresso do aluno; memorizado durante a requisição (layout e página não repetem a consulta). */
export const getProgresso = cache(async (): Promise<Progresso> => {
  const b = await banco();
  if (b) {
    const { data, error } = await b.supabase.rpc("meu_progresso");
    if (!error && data) {
      const db = { fonte: "banco", ...vazio(), ...(data as object) } as Progresso;
      // Respostas guardadas localmente (ex.: antes de rodar a fase 3) continuam valendo
      const local = await lerCookie();
      db.respostas = { ...local.respostas, ...db.respostas };
      return db;
    }
    if (error) console.warn("[progresso] fase 2 indisponível, usando armazenamento local:", error.code, error.message);
  }
  return { fonte: "local", ...(await lerCookie()) };
});

export async function salvarResposta(codigo: string, letra: string, correta: boolean, origem: string, tempo?: number, confianca?: number) {
  const b = await banco();
  if (b) {
    const base = { p_codigo: codigo, p_letra: letra, p_origem: origem, p_tempo: tempo ?? null };
    let { error } = await b.supabase.rpc("registrar_resposta", confianca ? { ...base, p_confianca: confianca } : base);
    // Banco sem a fase 7 (sem o parâmetro de confiança): grava sem ele
    if (error?.code === "PGRST202" && confianca) ({ error } = await b.supabase.rpc("registrar_resposta", base));
    if (!error) return;
    console.warn("[progresso] registrar_resposta:", error.code, error.message);
  }
  const p = await lerCookie();
  const ant = p.respostas[codigo];
  delete p.respostas[codigo];
  p.respostas[codigo] = { l: letra, c: correta, t: Date.now(), n: (ant?.n ?? 0) + 1 };
  const hoje = diaLocal();
  const h = await lerHoje();
  const ids = h?.[0] === hoje ? (h[2] ?? []) : [];
  const curto = encurtar(codigo);
  await gravarCookie(p, [hoje, h?.[0] === hoje ? h[1] : 0, ids.includes(curto) ? ids : [...ids, curto].slice(-60)]);
}

export async function salvarAulaConcluida(codigo: string) {
  const b = await banco();
  if (b) {
    const { error } = await b.supabase.rpc("concluir_aula", { p_codigo: codigo });
    if (!error) return;
    console.warn("[progresso] concluir_aula:", error.code, error.message);
  }
  const p = await lerCookie();
  const hoje = diaLocal();
  const h = await lerHoje();
  const ja = p.aulas.includes(codigo);
  if (!ja) p.aulas.push(codigo);
  await gravarCookie(p, [hoje, (h?.[0] === hoje ? h[1] : 0) + (ja ? 0 : 1), h?.[0] === hoje ? h[2] : []]);
}

export type Ciclo = { aulasHoje: number; revisoesHoje: number; calibracao: Partial<Record<1 | 2 | 3, { n: number; c: number }>> };

/** Dados do dia para o Ciclo Veritas (fase 7 no banco; sem ela, o que o armazenamento local sabe). */
export async function getCiclo(): Promise<Ciclo> {
  const b = await banco();
  if (b) {
    const { data, error } = await b.supabase.rpc("meu_ciclo");
    if (!error && data) {
      const d = data as { aulas_hoje: number; revisoes_hoje: number; calibracao: Record<string, { n: number; c: number }> };
      return { aulasHoje: d.aulas_hoje ?? 0, revisoesHoje: d.revisoes_hoje ?? 0, calibracao: d.calibracao ?? {} };
    }
    if (error) console.warn("[progresso] meu_ciclo indisponível (rode a fase 7):", error.code, error.message);
  }
  const h = await lerHoje();
  return { aulasHoje: h?.[0] === diaLocal() ? h[1] : 0, revisoesHoje: 0, calibracao: {} };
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
