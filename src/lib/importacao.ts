import { z } from "zod";
import { DISCIPLINAS } from "@/lib/catalog";

/**
 * Importação de questões (painel /admin/questoes). Aceita JSON (lista de
 * objetos) ou CSV com cabeçalho. Colunas/campos:
 *   codigo, disciplina, assunto, tipo, banca, orgao, ano, dificuldade,
 *   enunciado, A, B, C, D, E (ou "alternativas" em JSON), correta, comentario
 */
export const COLUNAS_CSV = ["codigo", "disciplina", "assunto", "tipo", "banca", "orgao", "ano", "dificuldade", "enunciado", "A", "B", "C", "D", "E", "correta", "comentario"] as const;

const DISC = new Set<string>(DISCIPLINAS.map((d) => d.id));

export const ItemImportado = z
  .object({
    codigo: z.string().trim().toLowerCase().regex(/^[a-z0-9]{2,12}-[a-z0-9-]{1,40}$/, "código no formato prefixo-numero (ex.: trf1-2024-012)").optional(),
    disciplina: z.string().trim().refine((d) => DISC.has(d), "disciplina desconhecida"),
    assunto: z.string().trim().min(1).max(120),
    tipo: z.enum(["multipla_escolha", "certo_errado"]).default("multipla_escolha"),
    banca: z.string().trim().max(60).optional(),
    orgao: z.string().trim().max(80).optional(),
    ano: z.coerce.number().int().min(1990).max(2100).optional(),
    dificuldade: z.coerce.number().int().min(1).max(5).default(3),
    enunciado: z.string().trim().min(10, "enunciado muito curto").max(20000),
    alternativas: z.array(z.string().trim().max(5000)).default([]),
    correta: z.string().trim().toUpperCase().regex(/^[A-FCE]$/, "gabarito deve ser uma letra"),
    comentario: z.string().trim().max(20000).optional(),
  })
  .superRefine((q, ctx) => {
    if (q.tipo === "certo_errado") {
      if (!["C", "E"].includes(q.correta)) ctx.addIssue({ code: "custom", message: "gabarito de certo/errado deve ser C ou E" });
      return;
    }
    const n = q.alternativas.filter(Boolean).length;
    if (n < 2) ctx.addIssue({ code: "custom", message: "pelo menos 2 alternativas" });
    if (q.correta.charCodeAt(0) - 65 >= n) ctx.addIssue({ code: "custom", message: "gabarito fora das alternativas" });
  });

export type Item = z.infer<typeof ItemImportado>;

/** Parser de CSV (RFC 4180: aspas, vírgulas e quebras de linha dentro de campos). Detecta ; ou , como separador. */
export function lerCsv(texto: string): string[][] {
  const t = texto.replace(/^﻿/, "");
  const primeira = t.split("\n", 1)[0];
  const sep = (primeira.match(/;/g)?.length ?? 0) > (primeira.match(/,/g)?.length ?? 0) ? ";" : ",";
  const linhas: string[][] = [];
  let linha: string[] = [], campo = "", aspas = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (aspas) {
      if (ch === '"' && t[i + 1] === '"') { campo += '"'; i++; }
      else if (ch === '"') aspas = false;
      else campo += ch;
    } else if (ch === '"') aspas = true;
    else if (ch === sep) { linha.push(campo); campo = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && t[i + 1] === "\n") i++;
      linha.push(campo); campo = "";
      if (linha.some((c) => c.trim())) linhas.push(linha);
      linha = [];
    } else campo += ch;
  }
  linha.push(campo);
  if (linha.some((c) => c.trim())) linhas.push(linha);
  return linhas;
}

function deCsv(texto: string): Record<string, unknown>[] {
  const [cab, ...linhas] = lerCsv(texto);
  if (!cab) return [];
  const nomes = cab.map((c) => c.trim());
  return linhas.map((l) => {
    const o: Record<string, string> = {};
    nomes.forEach((n, i) => { if (l[i]?.trim()) o[n] = l[i].trim(); });
    const alternativas = ["A", "B", "C", "D", "E", "F"].map((k) => o[k] ?? o[k.toLowerCase()]).filter((x): x is string => !!x);
    return { ...o, alternativas };
  });
}

export type ResultadoLeitura = { itens: Item[]; erros: { linha: number; erro: string }[] };

/** Lê JSON ou CSV, valida cada questão e gera códigos estáveis para as que não têm. */
export function lerQuestoes(texto: string, prefixo = "imp"): ResultadoLeitura {
  const t = texto.trim();
  let brutos: unknown[];
  if (t.startsWith("[") || t.startsWith("{")) {
    try {
      const j = JSON.parse(t);
      brutos = Array.isArray(j) ? j : [j];
    } catch (e) {
      return { itens: [], erros: [{ linha: 0, erro: `JSON inválido: ${(e as Error).message}` }] };
    }
  } else brutos = deCsv(t);

  const itens: Item[] = [], erros: ResultadoLeitura["erros"] = [];
  const vistos = new Set<string>();
  brutos.forEach((b, i) => {
    const r = ItemImportado.safeParse(b);
    if (!r.success) {
      erros.push({ linha: i + 1, erro: r.error.issues.map((x) => `${x.path.join(".") || "questão"}: ${x.message}`).join("; ") });
      return;
    }
    const q = r.data;
    const codigo = q.codigo ?? `${prefixo}-${hash(`${q.disciplina}|${q.enunciado}`)}`;
    if (vistos.has(codigo)) { erros.push({ linha: i + 1, erro: `código repetido no arquivo (${codigo})` }); return; }
    if (/^(q-\d{3}|enem-\d{4}-|(oab|inss)-[lrp]?\d{3}$|vx-)/.test(codigo)) { erros.push({ linha: i + 1, erro: `código reservado ao acervo (${codigo})` }); return; }
    vistos.add(codigo);
    itens.push({ ...q, codigo });
  });
  return { itens, erros };
}

/** Hash curto e estável (FNV-1a 32 bits ×2) para códigos automáticos. */
function hash(s: string) {
  let a = 0x811c9dc5, b = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    a = Math.imul(a ^ s.charCodeAt(i), 16777619) >>> 0;
    b = Math.imul(b ^ s.charCodeAt(s.length - 1 - i), 2246822519) >>> 0;
  }
  return (a.toString(36) + b.toString(36)).slice(0, 12);
}
