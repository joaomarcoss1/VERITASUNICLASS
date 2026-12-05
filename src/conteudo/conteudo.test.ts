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
    for (const c of CURSOS) expect(Object.values(CURSO_POR_DISCIPLINA)).toContain(c.slug);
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
  it("embaralhamento é determinístico", () => {
    expect(embaralhar([1, 2, 3, 4, 5], 7)).toEqual(embaralhar([1, 2, 3, 4, 5], 7));
  });
});
