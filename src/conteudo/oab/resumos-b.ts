import type { ResumoOAB } from "./tipos";

/** Tributário, Ambiental, Civil, ECA, Consumidor, Empresarial. */
export const RESUMOS_B: ResumoOAB[] = [
  {
    d: "direito-tributario",
    bloco: "complementar",
    leis: ["codigo-tributario-nacional", "lei-6830-execucao-fiscal", "lc-214-reforma-tributaria"],
    foco: "Princípios e exceções, imunidades, crédito tributário (suspensão, extinção, exclusão) e a Reforma Tributária.",
    resumo: `## Princípios e exceções
- **Anterioridade anual** não se aplica a II, IE, IOF, IPI, imposto extraordinário de guerra e empréstimo compulsório de guerra ou calamidade.
- **Noventena** não se aplica a II, IE, IOF, **IR**, imposto extraordinário de guerra, empréstimo compulsório de guerra ou calamidade e à **fixação da base de cálculo** de IPTU e IPVA.
- O IPI respeita a noventena, mas não a anterioridade anual.

## Imunidades (CF, art. 150, VI)
Recíproca; **templos e entidades religiosas**, inclusive suas organizações assistenciais (EC 132/2023); partidos, sindicatos **de trabalhadores**, entidades de educação e assistência sem fins lucrativos; livros, jornais, periódicos e papel; fonogramas musicais brasileiros. Imunidade alcança **impostos**, não taxas.

## Crédito tributário
- **Suspensão** (CTN, 151): moratória, depósito integral, reclamações e recursos administrativos, liminar em MS, tutela em outras ações, parcelamento.
- **Extinção** (156): pagamento, compensação, transação, remissão, decadência, prescrição, conversão do depósito em renda etc.
- **Exclusão** (175): **isenção** e **anistia**.
- **Decadência**: 5 anos (art. 173, I; ou 150, §4º no lançamento por homologação com pagamento).
- **Prescrição**: 5 anos da constituição definitiva (art. 174).

## Responsabilidade
Sócio-administrador responde por atos com excesso de poderes ou infração à lei (art. 135). Simples inadimplemento não basta (Súmula 430 STJ); dissolução irregular autoriza o redirecionamento (Súmula 435 STJ).

## Execução fiscal (Lei 6.830/1980)
Embargos em **30 dias** da garantia do juízo. Exceção de pré-executividade para matéria de ordem pública sem dilação probatória (Súmula 393 STJ).

## Reforma Tributária (EC 132/2023 e LC 214/2025)
- **CBS** (federal) substitui PIS e Cofins; **IBS** (estados e municípios) substitui ICMS e ISS; **Imposto Seletivo** sobre bens prejudiciais à saúde e ao meio ambiente.
- **2026 é o ano de teste**: CBS de 0,9% e IBS de 0,1%, compensáveis.
- PIS e Cofins se extinguem em 2027; ICMS e ISS caem gradualmente de 2029 a 2032 e se extinguem em 2033.
- ITCMD passa a ser obrigatoriamente **progressivo**; IPVA pode incidir sobre aeronaves e embarcações.`,
    maisCai: ["Anterioridade e noventena (exceções)", "Imunidades", "Suspensão, extinção e exclusão do crédito", "Decadência e prescrição", "Responsabilidade do sócio", "Reforma Tributária"],
    pegadinhas: [
      "Isenção e anistia excluem o crédito; não o extinguem.",
      "Parcelamento suspende a exigibilidade; não extingue.",
      "IR obedece à anterioridade anual, mas não à noventena.",
      "Imunidade não alcança taxas nem contribuições de melhoria.",
    ],
    mapa: `Tributário
  Princípios
    Legalidade
    Anterioridade e noventena
    Exceções: II, IE, IOF, IPI
  Imunidades
    Recíproca
    Templos e entidades religiosas
    Livros e papel
  Crédito
    Suspensão: MODERE + parcelamento
    Extinção: art. 156
    Exclusão: isenção e anistia
  Prazos
    Decadência: 5 anos
    Prescrição: 5 anos
  Execução fiscal
    Embargos: 30 dias
  Reforma
    CBS, IBS, Seletivo
    2026: ano de teste`,
    atualizacoes: [
      { t: "Reforma Tributária: CBS e IBS em fase de teste em 2026 (0,9% e 0,1%); PIS/Cofins extintos em 2027; ICMS e ISS extintos em 2033.", base: "EC 132/2023; LC 214/2025" },
      { t: "Imunidade religiosa estendida às organizações assistenciais e beneficentes ligadas às entidades religiosas.", base: "CF, art. 150, VI, b (EC 132/2023)" },
      { t: "ITCMD progressivo obrigatório e IPVA sobre veículos aquáticos e aéreos.", base: "CF, arts. 155, §1º, VI, e 155, §6º" },
    ],
  },
  {
    d: "direito-ambiental",
    bloco: "complementar",
    leis: ["lei-6938-politica-meio-ambiente", "lei-9605-crimes-ambientais", "constituicao-federal"],
    foco: "Princípios, responsabilidade civil e penal, competência para licenciar e Código Florestal.",
    resumo: `## Princípios
**Prevenção** (risco conhecido), **precaução** (incerteza científica), **poluidor-pagador**, usuário-pagador, desenvolvimento sustentável, vedação do retrocesso ambiental.

## Responsabilidade civil
- **Objetiva**, pela teoria do **risco integral** (não admite excludentes, segundo o STJ).
- Obrigação **propter rem**: o novo proprietário responde pelo dano anterior (Súmula 623 STJ).
- Reparação do dano ambiental é **imprescritível** (STF, Tema 999).

## Responsabilidade penal (Lei 9.605/1998)
Pessoa jurídica responde penalmente **independentemente** da pessoa física (STF afastou a dupla imputação obrigatória). Penas para PJ: multa, restritivas de direitos e prestação de serviços à comunidade.

## Competência e licenciamento (LC 140/2011)
Licenciamento por **um único ente**; os demais podem se manifestar. **EIA/RIMA** é exigido para obra com significativa degradação (CF, 225, §1º, IV).

## Código Florestal (Lei 12.651/2012)
- **APP**: áreas protegidas pela função ambiental (margens de rios, topos de morro).
- **Reserva legal** na Amazônia Legal: 80% em floresta, 35% em cerrado, 20% em campos; demais regiões: 20%.

## Unidades de conservação (Lei 9.985/2000)
**Proteção integral** (ex.: parque nacional, reserva biológica) × **uso sustentável** (ex.: APA, reserva extrativista). Criação por ato do Poder Público; redução ou desafetação **só por lei**.`,
    maisCai: ["Responsabilidade civil objetiva e risco integral", "Crime ambiental da pessoa jurídica", "Licenciamento (LC 140/2011)", "Princípios", "Código Florestal"],
    pegadinhas: [
      "Unidade de conservação pode ser criada por decreto, mas só é reduzida por lei.",
      "Prevenção é risco conhecido; precaução é risco incerto.",
      "A dívida de reparação acompanha o imóvel, mesmo que o novo dono não tenha causado o dano.",
    ],
    mapa: `Ambiental
  Princípios
    Prevenção × precaução
    Poluidor-pagador
  Responsabilidade civil
    Objetiva, risco integral
    Propter rem (Súm. 623)
    Imprescritível
  Penal
    PJ sem dupla imputação
  Licenciamento
    Um único ente (LC 140)
    EIA/RIMA
  Código Florestal
    APP
    Reserva legal
  SNUC
    Proteção integral
    Uso sustentável`,
    atualizacoes: [],
  },
  {
    d: "direito-civil",
    bloco: "nucleo",
    leis: ["lei-10406-codigo-civil", "lindb"],
    foco: "Negócio jurídico, prescrição, obrigações (Lei 14.905/2024), contratos, direitos reais, família e sucessões.",
    resumo: `## Parte geral
- Absolutamente incapazes: **apenas os menores de 16 anos** (Estatuto da Pessoa com Deficiência).
- Defeitos do negócio jurídico (erro, dolo, coação, estado de perigo, lesão, fraude contra credores) geram **anulabilidade** em **4 anos**; **simulação** gera nulidade.
- Prescrição: regra geral de **10 anos**; reparação civil, **3 anos**; cobrança de dívida líquida em instrumento, **5 anos** (art. 206).

## Obrigações (Lei 14.905/2024)
Sem índice contratado, a correção monetária é pelo **IPCA** (art. 389) e os juros legais são a **taxa Selic menos o IPCA**, sem resultado negativo (art. 406).

## Contratos
- **Vício redibitório**: 30 dias (móvel) ou 1 ano (imóvel) da entrega.
- Evicção, resolução por onerosidade excessiva (art. 478), função social e boa-fé objetiva.

## Responsabilidade civil
Subjetiva como regra (art. 186); objetiva nos casos da lei ou de atividade de risco (art. 927, parágrafo único). Pais respondem pelos filhos menores, objetivamente (arts. 932 e 933).

## Direitos reais: usucapião
| Espécie | Prazo |
|---|---|
| Extraordinária | 15 anos (10 com moradia ou obras) |
| Ordinária | 10 anos (5 com aquisição onerosa registrada) |
| Especial urbana | 5 anos, até 250 m² |
| Especial rural | 5 anos, até 50 ha |
| Familiar | 2 anos, até 250 m² |

## Família
- Regime legal: **comunhão parcial**.
- Separação obrigatória para maiores de 70 anos **pode ser afastada** por escritura pública (STF, Tema 1.236).
- Guarda compartilhada é a regra, mas **não se aplica** quando há risco de violência doméstica (Lei 14.713/2023).

## Sucessões
Legítima de 50%. Cônjuge concorre com descendentes conforme o regime (art. 1.829); companheiro tem os mesmos direitos sucessórios do cônjuge (STF, Tema 809).`,
    maisCai: ["Defeitos do negócio jurídico", "Prescrição e decadência", "Responsabilidade civil", "Contratos em espécie", "Usucapião", "Família e sucessões"],
    pegadinhas: [
      "Pessoa com deficiência não é incapaz só pela deficiência.",
      "Lesão e estado de perigo anulam o negócio; não o tornam nulo.",
      "Companheiro e cônjuge têm o mesmo regime sucessório (Tema 809).",
      "Usucapião familiar exige abandono do lar pelo ex-cônjuge e imóvel urbano de até 250 m².",
    ],
    mapa: `Civil
  Parte geral
    Incapazes: menores de 16
    Defeitos: anuláveis em 4 anos
    Simulação: nula
  Prescrição
    Geral: 10 anos
    Reparação: 3 anos
  Obrigações
    Correção: IPCA
    Juros: Selic − IPCA
  Contratos
    Vício redibitório: 30 dias / 1 ano
    Onerosidade excessiva
  Reais
    Usucapião: prazos
  Família
    Comunhão parcial
    Maiores de 70: Tema 1.236
    Guarda compartilhada
  Sucessões
    Legítima: 50%
    Cônjuge = companheiro`,
    atualizacoes: [
      { t: "Correção monetária pelo IPCA e juros legais pela Selic menos IPCA quando não houver taxa contratada.", base: "CC, arts. 389 e 406 (Lei 14.905/2024)" },
      { t: "Separação obrigatória de bens para maiores de 70 anos pode ser afastada por escritura pública.", base: "STF, Tema 1.236 (2024)" },
      { t: "Guarda compartilhada não é fixada quando há elementos de risco de violência doméstica ou familiar.", base: "CC, art. 1.584, §2º (Lei 14.713/2023)" },
    ],
  },
  {
    d: "direito-eca",
    bloco: "complementar",
    leis: ["lei-8069-eca"],
    foco: "Medidas socioeducativas, internação, remissão, adoção e Conselho Tutelar.",
    resumo: `## Conceitos
**Criança**: até 12 anos incompletos (só medidas de proteção). **Adolescente**: de 12 a 18 anos (medidas socioeducativas). Excepcionalmente, o ECA se aplica até os **21 anos**.

## Medidas socioeducativas (art. 112)
Advertência, obrigação de reparar o dano, **prestação de serviços** (até 6 meses), **liberdade assistida** (mínimo de 6 meses), semiliberdade e **internação**.

## Internação
- Só em ato infracional com **violência ou grave ameaça**, **reiteração** em infrações graves ou **descumprimento reiterado** de medida anterior (esta, até 3 meses).
- Prazo máximo de **3 anos**, reavaliação a cada **6 meses**, liberação compulsória aos **21 anos**.
- **Internação provisória**: máximo de **45 dias**.

## Remissão
- Antes do processo, pelo **MP**: exclusão do processo (depende de homologação judicial).
- Depois de iniciado, pelo **juiz**: suspensão ou extinção.
- Não implica reconhecimento de responsabilidade nem gera antecedentes.

## Adoção
Adotante com **18 anos** ou mais e **16 anos** mais velho que o adotado. Vedada a adoção por ascendentes e irmãos. Estágio de convivência de até **90 dias** (nacional). É irrevogável.

## Conselho Tutelar
Órgão **autônomo e não jurisdicional**; mandato de **4 anos**; ao menos um por município.

## Proteção contra a violência
Escuta especializada e depoimento especial (Lei 13.431/2017). Intimidação sistemática (**bullying**) e cyberbullying são crime (CP, art. 146-A, Lei 14.811/2024).`,
    maisCai: ["Medidas socioeducativas", "Hipóteses e prazos da internação", "Remissão", "Adoção", "Conselho Tutelar"],
    pegadinhas: [
      "Criança que pratica ato infracional recebe medida de proteção, nunca socioeducativa.",
      "Internação por descumprimento de medida anterior dura no máximo 3 meses.",
      "Ascendentes e irmãos não podem adotar.",
    ],
    mapa: `ECA
  Conceitos
    Criança: até 12
    Adolescente: 12 a 18
  Medidas
    Advertência
    Reparação do dano
    PSC: até 6 meses
    LA: mínimo 6 meses
    Semiliberdade
    Internação
  Internação
    Violência, reiteração, descumprimento
    Máximo 3 anos
    Provisória: 45 dias
  Remissão
    MP: exclusão
    Juiz: suspensão ou extinção
  Adoção
    18 anos e 16 de diferença
    Irrevogável
  Conselho Tutelar
    Mandato de 4 anos`,
    atualizacoes: [
      { t: "Intimidação sistemática (bullying e cyberbullying) virou crime e o ECA recebeu novas regras de proteção.", base: "Lei 14.811/2024; CP, art. 146-A" },
    ],
  },
  {
    d: "direito-consumidor",
    bloco: "complementar",
    leis: ["lei-8078-consumidor"],
    foco: "Fato × vício do produto, prazos, práticas e cláusulas abusivas, inversão do ônus e superendividamento.",
    resumo: `## Quem é consumidor
Destinatário final (**teoria finalista mitigada**: inclui a empresa vulnerável). Por equiparação: a coletividade, as **vítimas do evento** (art. 17) e os expostos às práticas comerciais (art. 29).

## Fato × vício
| | Fato do produto (acidente) | Vício do produto |
|---|---|---|
| O que é | Defeito que causa dano à segurança | Produto impróprio ou com valor diminuído |
| Comerciante | Responde só nas hipóteses do art. 13 | Responde solidariamente |
| Prazo | **Prescrição de 5 anos** (art. 27) | **Decadência**: 30 dias (não durável) ou 90 dias (durável) |

Fornecedor tem **30 dias** para sanar o vício; depois, o consumidor escolhe troca, restituição ou abatimento.

## Proteção contratual
- **Arrependimento** em **7 dias** nas compras fora do estabelecimento (art. 49).
- Práticas abusivas (art. 39): venda casada, envio sem solicitação (amostra grátis).
- Cláusulas abusivas são **nulas** (art. 51).

## Processo
- **Inversão do ônus da prova** a critério do juiz (art. 6º, VIII) quando verossímil a alegação ou hipossuficiente o consumidor.
- Desconsideração pela **teoria menor** (art. 28, §5º).

## Superendividamento (Lei 14.181/2021)
Preservação do **mínimo existencial** e repactuação de dívidas com todos os credores.

## Súmulas
CDC se aplica a bancos (297) e a planos de saúde, salvo autogestão (608). Não se aplica à previdência complementar fechada (563). Negativação exige comunicação prévia (art. 43, §2º); com inscrição legítima anterior, não há dano moral (385).`,
    maisCai: ["Fato × vício e prazos", "Responsabilidade do comerciante", "Direito de arrependimento", "Práticas e cláusulas abusivas", "Banco de dados e súmulas"],
    pegadinhas: [
      "Prazo de 30/90 dias é decadencial (vício); 5 anos é prescricional (fato).",
      "No fato do produto o comerciante não responde sempre: só nas hipóteses do art. 13.",
      "Arrependimento de 7 dias não vale para compra dentro da loja.",
    ],
    mapa: `Consumidor
  Conceitos
    Finalismo mitigado
    Bystander (art. 17)
  Fato do produto
    Segurança
    Prescrição: 5 anos
    Comerciante: art. 13
  Vício
    30 / 90 dias
    30 dias para sanar
  Contratos
    Arrependimento: 7 dias
    Cláusulas nulas (art. 51)
  Processo
    Inversão do ônus
    Teoria menor
  Superendividamento
    Mínimo existencial`,
    atualizacoes: [
      { t: "Superendividamento: o conceito de mínimo existencial e a repactuação em bloco das dívidas continuam em alta nas provas.", base: "Lei 14.181/2021" },
    ],
  },
  {
    d: "direito-empresarial",
    bloco: "complementar",
    leis: ["lei-11101-falencia", "lei-7357-cheque", "lei-10406-codigo-civil"],
    foco: "Empresário e sociedades, títulos de crédito, falência e recuperação, propriedade industrial.",
    resumo: `## Empresário
Exerce **atividade econômica organizada** (art. 966). Profissão intelectual não é empresa, salvo elemento de empresa. A EIRELI deixou de existir: hoje há a **sociedade limitada unipessoal**.

## Sociedades
- **Limitada**: responsabilidade limitada ao valor das quotas, mas todos respondem solidariamente pela integralização do capital.
- **S.A.** (Lei 6.404/1976): capital dividido em ações.
- **Desconsideração** (CC, art. 50): abuso por **desvio de finalidade** ou **confusão patrimonial** (teoria maior).

## Títulos de crédito
- **Aval** garante o título; **fiança** garante contrato.
- Aval de pessoa casada exige outorga do cônjuge, salvo separação absoluta (CC, 1.647, III).
- **Cheque**: apresentação em 30 dias (mesma praça) ou 60 dias (praças diferentes); execução prescreve em **6 meses** após o fim do prazo de apresentação.

## Falência e recuperação (Lei 11.101/2005, com a Lei 14.112/2020)
- Recuperação judicial: plano em **60 dias**; **stay period** de 180 dias, prorrogável uma vez.
- Classificação dos créditos: trabalhistas (até 150 salários mínimos) → garantia real → tributários → quirografários.
- Recuperação extrajudicial: aprovada por mais da metade dos créditos de cada espécie.

## Propriedade industrial (Lei 9.279/1996)
Patente de invenção: **20 anos**; modelo de utilidade: **15 anos**, contados do depósito. Marca: **10 anos**, prorrogáveis. O STF derrubou o prazo mínimo de vigência das patentes (ADI 5.529).`,
    maisCai: ["Conceito de empresário", "Sociedade limitada", "Títulos de crédito e cheque", "Recuperação judicial", "Falência: classificação dos créditos", "Propriedade industrial"],
    pegadinhas: [
      "Aval é para títulos; fiança é para contratos.",
      "Prazo de patente conta do depósito, não da concessão.",
      "Profissional liberal (médico, advogado) não é empresário, em regra.",
    ],
    mapa: `Empresarial
  Empresário
    Art. 966
    Limitada unipessoal
  Sociedades
    Limitada
    S.A.
    Desconsideração: art. 50
  Títulos
    Aval × fiança
    Cheque: 30/60 dias, 6 meses
  Falência e RJ
    Plano: 60 dias
    Stay: 180 dias
    Ordem dos créditos
  Propriedade industrial
    Invenção: 20 anos
    Modelo: 15 anos
    Marca: 10 anos`,
    atualizacoes: [
      { t: "Sociedade limitada unipessoal substituiu a EIRELI.", base: "Lei 14.195/2021" },
    ],
  },
];
