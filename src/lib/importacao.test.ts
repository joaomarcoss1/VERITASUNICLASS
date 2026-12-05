import { describe, expect, it } from "vitest";
import { lerCsv, lerQuestoes } from "./importacao";
import { idDaPlaylist, idDoYoutube } from "./youtube";
import { QUESTOES_ENEM, letras, publica } from "@/conteudo";

describe("importação de questões", () => {
  it("lê CSV com aspas, vírgulas e quebras de linha", () => {
    expect(lerCsv('a,b\n"x, y","linha1\nlinha2"\n')).toEqual([["a", "b"], ["x, y", "linha1\nlinha2"]]);
    expect(lerCsv("a;b\n1;2")).toEqual([["a", "b"], ["1", "2"]]);
  });

  it("valida e gera código estável", () => {
    const csv = "disciplina,assunto,banca,ano,enunciado,A,B,C,correta,comentario\nportugues,Crase,FGV,2024,Assinale a alternativa correta sobre crase.,um,dois,tres,B,ok\n";
    const r1 = lerQuestoes(csv), r2 = lerQuestoes(csv);
    expect(r1.erros).toEqual([]);
    expect(r1.itens[0]).toMatchObject({ disciplina: "portugues", alternativas: ["um", "dois", "tres"], correta: "B", ano: 2024 });
    expect(r1.itens[0].codigo).toMatch(/^imp-[a-z0-9]+$/);
    expect(r1.itens[0].codigo).toBe(r2.itens[0].codigo);
  });

  it("rejeita gabarito fora das alternativas, disciplina inválida e códigos reservados", () => {
    const r = lerQuestoes(JSON.stringify([
      { disciplina: "portugues", assunto: "x", enunciado: "Enunciado longo o bastante", alternativas: ["a", "b"], correta: "D" },
      { disciplina: "quimica", assunto: "x", enunciado: "Enunciado longo o bastante", alternativas: ["a", "b"], correta: "A" },
      { codigo: "enem-2020-001", disciplina: "portugues", assunto: "x", enunciado: "Enunciado longo o bastante", alternativas: ["a", "b"], correta: "A" },
      { disciplina: "informatica", assunto: "Redes", tipo: "certo_errado", enunciado: "TCP é orientado à conexão.", correta: "c" },
    ]));
    expect(r.erros.map((e) => e.linha)).toEqual([1, 2, 3]);
    expect(r.itens).toHaveLength(1);
    expect(r.itens[0].correta).toBe("C");
  });
});

describe("YouTube", () => {
  it("extrai IDs de vídeo e playlist", () => {
    for (const u of ["dQw4w9WgXcQ", "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10", "https://youtu.be/dQw4w9WgXcQ", "https://www.youtube.com/embed/dQw4w9WgXcQ", "https://m.youtube.com/shorts/dQw4w9WgXcQ"])
      expect(idDoYoutube(u)).toBe("dQw4w9WgXcQ");
    expect(idDoYoutube("https://evil.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(idDaPlaylist("https://www.youtube.com/playlist?list=PLabcdefghijKLMNOP")).toBe("PLabcdefghijKLMNOP");
  });
});

describe("acervo ENEM", () => {
  it("2.689 questões com gabarito válido, sem vazar na versão pública", () => {
    expect(QUESTOES_ENEM.length).toBe(2689);
    for (const q of QUESTOES_ENEM) {
      expect(letras(q)).toContain(q.correta);
      expect(q.id).toMatch(/^enem-\d{4}-\d{3}(-es|-en)?$/);
    }
    expect(publica(QUESTOES_ENEM[0])).not.toHaveProperty("correta");
  });
});
