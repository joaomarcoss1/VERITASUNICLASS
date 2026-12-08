import "server-only";
/**
 * Lei Seca Veritas — texto vigente das principais leis de concursos.
 * Fonte: Congresso Nacional / Câmara dos Deputados, portal normas.leg.br
 * (licença CC BY 4.0). Gerado por scripts/lei-seca/*.py — não edite os JSON à mão.
 */
import indiceJson from "./dados/indice.json";

/** h = título/capítulo/seção · a = artigo · d = parágrafo/inciso/alínea · e = epígrafe */
export type ItemLei = { k: "h" | "a" | "d" | "e"; t?: string; n?: number; id?: string; r?: string; x?: string; o?: string; v?: boolean; c?: boolean };
export type ParteLei = { titulo: string; contexto: string; itens: ItemLei[] };
export type Lei = { slug: string; titulo: string; apelido: string; grupo: string; nome: string; ementa: string; urn: string; atualizadoEm: string; origem: string; artigos: number; partes: ParteLei[] };
export type ResumoLei = Omit<Lei, "partes"> & { partes: { titulo: string; contexto: string; artigos: number }[] };

export const LEIS = indiceJson as ResumoLei[];

export const GRUPOS_LEI: Record<string, string> = {
  constitucional: "Direito Constitucional",
  advocacia: "Advocacia e Ética (OAB)",
  administrativo: "Direito Administrativo",
  penal: "Direito Penal e Processual Penal",
  civil: "Direito Civil, Empresarial, Processo Civil e Consumidor",
  trabalho: "Direito do Trabalho e Processo do Trabalho",
  previdenciario: "Direito Previdenciário e Assistência Social",
  tributario: "Direito Tributário",
  ambiental: "Direito Ambiental",
  especial: "Legislação Especial",
};

const CARREGAR: Record<string, () => Promise<Lei>> = {
  "constituicao-federal": () => import("./dados/constituicao-federal.json").then((m) => m.default as unknown as Lei),
  "lei-8112-servidores": () => import("./dados/lei-8112-servidores.json").then((m) => m.default as unknown as Lei),
  "lei-14133-licitacoes": () => import("./dados/lei-14133-licitacoes.json").then((m) => m.default as unknown as Lei),
  "lei-9784-processo-administrativo": () => import("./dados/lei-9784-processo-administrativo.json").then((m) => m.default as unknown as Lei),
  "lei-8429-improbidade": () => import("./dados/lei-8429-improbidade.json").then((m) => m.default as unknown as Lei),
  "lei-12527-acesso-informacao": () => import("./dados/lei-12527-acesso-informacao.json").then((m) => m.default as unknown as Lei),
  "lei-13460-usuario-servico-publico": () => import("./dados/lei-13460-usuario-servico-publico.json").then((m) => m.default as unknown as Lei),
  "lei-13709-lgpd": () => import("./dados/lei-13709-lgpd.json").then((m) => m.default as unknown as Lei),
  "codigo-penal": () => import("./dados/codigo-penal.json").then((m) => m.default as unknown as Lei),
  "codigo-processo-penal": () => import("./dados/codigo-processo-penal.json").then((m) => m.default as unknown as Lei),
  "lei-13869-abuso-autoridade": () => import("./dados/lei-13869-abuso-autoridade.json").then((m) => m.default as unknown as Lei),
  "lei-11343-drogas": () => import("./dados/lei-11343-drogas.json").then((m) => m.default as unknown as Lei),
  "lei-8072-crimes-hediondos": () => import("./dados/lei-8072-crimes-hediondos.json").then((m) => m.default as unknown as Lei),
  "lei-9455-tortura": () => import("./dados/lei-9455-tortura.json").then((m) => m.default as unknown as Lei),
  "lei-12850-organizacoes-criminosas": () => import("./dados/lei-12850-organizacoes-criminosas.json").then((m) => m.default as unknown as Lei),
  "lei-10826-desarmamento": () => import("./dados/lei-10826-desarmamento.json").then((m) => m.default as unknown as Lei),
  "lei-11340-maria-da-penha": () => import("./dados/lei-11340-maria-da-penha.json").then((m) => m.default as unknown as Lei),
  "lei-9099-juizados": () => import("./dados/lei-9099-juizados.json").then((m) => m.default as unknown as Lei),
  "lei-7210-execucao-penal": () => import("./dados/lei-7210-execucao-penal.json").then((m) => m.default as unknown as Lei),
  "lei-9503-transito": () => import("./dados/lei-9503-transito.json").then((m) => m.default as unknown as Lei),
  "lei-8069-eca": () => import("./dados/lei-8069-eca.json").then((m) => m.default as unknown as Lei),
  "lei-8078-consumidor": () => import("./dados/lei-8078-consumidor.json").then((m) => m.default as unknown as Lei),
  "lei-8213-beneficios-previdencia": () => import("./dados/lei-8213-beneficios-previdencia.json").then((m) => m.default as unknown as Lei),
  "lei-8212-custeio-previdencia": () => import("./dados/lei-8212-custeio-previdencia.json").then((m) => m.default as unknown as Lei),
  "codigo-tributario-nacional": () => import("./dados/codigo-tributario-nacional.json").then((m) => m.default as unknown as Lei),
  "lei-10406-codigo-civil": () => import("./dados/lei-10406-codigo-civil.json").then((m) => m.default as unknown as Lei),
  "lei-13105-codigo-processo-civil": () => import("./dados/lei-13105-codigo-processo-civil.json").then((m) => m.default as unknown as Lei),
  "lindb": () => import("./dados/lindb.json").then((m) => m.default as unknown as Lei),
  "lei-11101-falencia": () => import("./dados/lei-11101-falencia.json").then((m) => m.default as unknown as Lei),
  "lei-8906-estatuto-oab": () => import("./dados/lei-8906-estatuto-oab.json").then((m) => m.default as unknown as Lei),
  "clt": () => import("./dados/clt.json").then((m) => m.default as unknown as Lei),
  "lei-8742-loas": () => import("./dados/lei-8742-loas.json").then((m) => m.default as unknown as Lei),
  "decreto-1171-etica-servidor": () => import("./dados/decreto-1171-etica-servidor.json").then((m) => m.default as unknown as Lei),
  "emenda-103-reforma-previdencia": () => import("./dados/emenda-103-reforma-previdencia.json").then((m) => m.default as unknown as Lei),
  "lei-12016-mandado-seguranca": () => import("./dados/lei-12016-mandado-seguranca.json").then((m) => m.default as unknown as Lei),
  "lei-9868-adi-adc": () => import("./dados/lei-9868-adi-adc.json").then((m) => m.default as unknown as Lei),
  "lei-9882-adpf": () => import("./dados/lei-9882-adpf.json").then((m) => m.default as unknown as Lei),
  "lei-13300-mandado-injuncao": () => import("./dados/lei-13300-mandado-injuncao.json").then((m) => m.default as unknown as Lei),
  "lei-4717-acao-popular": () => import("./dados/lei-4717-acao-popular.json").then((m) => m.default as unknown as Lei),
  "lei-7347-acao-civil-publica": () => import("./dados/lei-7347-acao-civil-publica.json").then((m) => m.default as unknown as Lei),
  "lei-6830-execucao-fiscal": () => import("./dados/lei-6830-execucao-fiscal.json").then((m) => m.default as unknown as Lei),
  "lc-214-reforma-tributaria": () => import("./dados/lc-214-reforma-tributaria.json").then((m) => m.default as unknown as Lei),
  "lei-7357-cheque": () => import("./dados/lei-7357-cheque.json").then((m) => m.default as unknown as Lei),
  "lei-9605-crimes-ambientais": () => import("./dados/lei-9605-crimes-ambientais.json").then((m) => m.default as unknown as Lei),
  "lei-6938-politica-meio-ambiente": () => import("./dados/lei-6938-politica-meio-ambiente.json").then((m) => m.default as unknown as Lei),
};

export const resumoLei = (slug: string) => LEIS.find((l) => l.slug === slug);
export async function carregarLei(slug: string): Promise<Lei | null> {
  const f = CARREGAR[slug];
  return f ? f() : null;
}

export const linkOficial = (urn: string) => `https://normas.leg.br/?urn=${encodeURIComponent(urn)}`;
