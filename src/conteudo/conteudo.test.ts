import { describe, expect, it } from "vitest";
import { CURSOS, QUESTOES, aulasDoCurso, embaralhar, letras, parseMapa, publica, questoesDoAssunto } from ".";
import { CONTEUDOS, DISCIPLINAS } from "@/lib/catalog";
import { CURSO_POR_DISCIPLINA } from "./rotulos";

describe("acervo", () => {
  it("questões têm ids únicos, gabarito válido e assunto do catálogo", () => {
    expect(new Set(QUESTOES.map((q) => q.id)).size).toBe(QUESTOES.length);
    for (const q of QUESTOES) {
      expect(letras(q)).toContain(q.correta);
      expect(DISCIPLINAS.map((d) => d.id)).toContain(q.disciplina);
      expect(CONTEUDOS[q.disciplina]).toContain(q.assunto);
      expect(q.comentario.length).toBeGreaterThan(40);
    }
  });
  it("questão pública não expõe gabarito nem comentário", () => {
    const p = publica(QUESTOES[0]) as Record<string, unknown>;
    expect(p.correta).toBeUndefined();
    expect(p.comentario).toBeUndefined();
  });
  it("toda aula tem apostila, mapa e exercícios", () => {
    for (const c of CURSOS)
      for (const a of aulasDoCurso(c)) {
        expect(a.apostila.length).toBeGreaterThan(200);
        expect(parseMapa(a.mapa).f.length).toBeGreaterThan(1);
        expect(questoesDoAssunto(a.disciplina, a.assunto).length).toBeGreaterThan(0);
      }
  });
  it("mapa disciplina → curso está em dia", () => {
    for (const [d, slug] of Object.entries(CURSO_POR_DISCIPLINA)) {
      const c = CURSOS.find((x) => x.slug === slug);
      expect(c, slug).toBeDefined();
      expect(aulasDoCurso(c!).some((a) => a.disciplina === d), `${slug} tem aula de ${d}`).toBe(true);
    }
    // A 2ª fase da OAB é trilha complementar: as disciplinas continuam apontando para a 1ª fase.
    for (const c of CURSOS.filter((x) => x.slug !== "oab-segunda-fase")) expect(Object.values(CURSO_POR_DISCIPLINA)).toContain(c.slug);
  });
  it("trilhas OAB e INSS: provas completas e links da Lei Seca", async () => {
    const { EDITAIS } = await import("@/lib/catalog");
    const { montarProvaEdital } = await import("@/lib/simulado");
    const LEIS = (await import("./leis/dados/indice.json")).default as { slug: string }[];
    for (const e of EDITAIS.filter((x) => x.prova)) {
      const soma = Object.values(e.pesos).reduce((a, b) => a + b, 0);
      expect(soma, e.id).toBe(e.prova!.questoes);
      const prova = montarProvaEdital(e.pesos, 42, e.banca === "Cebraspe" ? "certo_errado" : "multipla_escolha");
      expect(prova, e.id).toHaveLength(e.prova!.questoes);
      expect(new Set(prova.map((q) => q.id)).size).toBe(prova.length);
    }
    const slugs = new Set(LEIS.map((l) => l.slug));
    for (const c of CURSOS) for (const a of aulasDoCurso(c)) if (a.lei) expect(slugs.has(a.lei), a.lei).toBe(true);
  });
  it("acervo OAB/INSS: 1000 + 1000 questões da 1ª fase e edição da 2ª fase", async () => {
    const oab = QUESTOES.filter((q) => q.id.startsWith("oab-") && !q.id.startsWith("oab-p"));
    const inss = QUESTOES.filter((q) => q.id.startsWith("inss-"));
    expect(oab).toHaveLength(1000);
    expect(inss).toHaveLength(1000);
    for (const q of [...oab, ...inss]) {
      if (q.tipo === "multipla_escolha") expect(new Set(q.alternativas).size, q.id).toBe(q.alternativas.length);
      else expect(q.comentario.startsWith(q.correta === "C" ? "Certo" : "Errado"), q.id).toBe(true);
    }
    const { AREAS_2F } = await import("./segunda-fase");
    expect(AREAS_2F.map((a) => a.id).sort()).toEqual(["administrativo", "civil", "constitucional", "empresarial", "penal", "trabalho", "tributario"]);
    for (const a of AREAS_2F) {
      expect(a.simulados.length, a.id).toBeGreaterThanOrEqual(4);
      for (const sim of a.simulados) expect(sim.itens.reduce((s, i) => s + i.pontos, 0), `${a.id}: ${sim.titulo}`).toBeCloseTo(5, 5);
      expect(a.pecas.length).toBeGreaterThanOrEqual(5);
      expect(a.discursivas.length).toBeGreaterThanOrEqual(14);
      expect(QUESTOES.some((q) => q.disciplina === a.disciplina && q.assunto === "Prática profissional (2ª fase)"), a.id).toBe(true);
    }
    expect(CURSOS.find((c) => c.slug === "oab-segunda-fase")?.modulos).toHaveLength(8);
  });
  it("embaralhamento é determinístico", () => {
    expect(embaralhar([1, 2, 3, 4, 5], 7)).toEqual(embaralhar([1, 2, 3, 4, 5], 7));
  });
});
