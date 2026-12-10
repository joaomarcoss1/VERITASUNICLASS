import { describe, expect, it } from "vitest";
import { parseMapa, QUESTOES } from "@/conteudo";
import { RESUMOS_OAB } from "@/conteudo/oab";
import indice from "@/conteudo/leis/dados/indice.json";
import { EDITAIS } from "@/lib/catalog";
import { DISCIPLINAS_OAB, DURACOES_PLANO, LINHA_DE_CORTE, PESOS_OAB, leituraProjecao, metasDeAcerto, planoFase1, projetarNota, rotinaDiaria } from "@/lib/oab";

describe("Modo OAB", () => {
  it("pesos somam 80 e batem com o edital do catálogo", () => {
    expect(Object.values(PESOS_OAB).reduce((a, b) => a + b, 0)).toBe(80);
    expect(PESOS_OAB).toEqual(EDITAIS.find((e) => e.id === "oab-1-fase")!.pesos);
  });

  it("bloco de garantia cobre ao menos 15% da prova (regra do edital)", () => {
    const g = RESUMOS_OAB.filter((r) => r.bloco === "garantia").reduce((s, r) => s + PESOS_OAB[r.d], 0);
    expect(g / 80).toBeGreaterThanOrEqual(0.15);
  });

  it("metas somam acima da linha de corte", () => {
    const { total, metas } = metasDeAcerto();
    expect(total).toBeGreaterThanOrEqual(50);
    for (const m of metas) expect(m.meta).toBeLessThanOrEqual(m.peso);
  });

  it("toda disciplina tem resumo completo, mapa válido, leis existentes e questões", () => {
    expect(RESUMOS_OAB.map((r) => r.d).sort()).toEqual([...DISCIPLINAS_OAB].sort());
    const slugs = new Set((indice as { slug: string }[]).map((l) => l.slug));
    for (const r of RESUMOS_OAB) {
      expect(r.resumo.length).toBeGreaterThan(600);
      expect(r.maisCai.length).toBeGreaterThanOrEqual(3);
      expect(r.pegadinhas.length).toBeGreaterThanOrEqual(3);
      const raiz = parseMapa(r.mapa);
      expect(raiz.f.length).toBeGreaterThanOrEqual(3);
      for (const l of r.leis) expect(slugs.has(l), `${r.d}: ${l}`).toBe(true);
      expect(QUESTOES.filter((q) => q.disciplina === r.d).length).toBeGreaterThanOrEqual(20);
    }
  });

  it("planos têm a duração pedida, terminam na reta final e cobrem as 17 disciplinas", () => {
    for (const n of DURACOES_PLANO) {
      const p = planoFase1(n);
      expect(p).toHaveLength(n);
      expect(p.slice(-2).every((s) => s.fase === "reta-final")).toBe(true);
      const vistas = new Set(p.filter((s) => s.fase !== "reta-final" && s.fase !== "revisao").flatMap((s) => s.disciplinas));
      expect(vistas.size).toBe(17);
    }
  });

  it("projeção: sem dados dá 40; acertando tudo em Ética sobe", () => {
    const vazio = projetarNota({}, () => undefined);
    expect(Math.round(vazio.total)).toBe(LINHA_DE_CORTE);
    const etica = QUESTOES.filter((q) => q.disciplina === "etica-oab").slice(0, 20);
    const resp = Object.fromEntries(etica.map((q) => [q.id, { c: true }]));
    const p = projetarNota(resp, (id) => QUESTOES.find((q) => q.id === id)?.disciplina);
    expect(p.total).toBeGreaterThan(vazio.total + 2);
    expect(p.linhas.find((l) => l.d === "etica-oab")!.respondidas).toBe(20);
    expect(leituraProjecao(p.total).tom).not.toBe("alerta");
  });

  it("rotina diária soma as horas escolhidas", () => {
    for (const h of [2, 4, 6] as const) expect(rotinaDiaria(h).reduce((s, x) => s + x.min, 0)).toBe(h * 60);
  });
});
