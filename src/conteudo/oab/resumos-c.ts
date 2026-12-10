import type { ResumoOAB } from "./tipos";

/** Processo Civil, Penal, Processo Penal, Trabalho, Processo do Trabalho. */
export const RESUMOS_C: ResumoOAB[] = [
  {
    d: "processo-civil",
    bloco: "nucleo",
    leis: ["lei-13105-codigo-processo-civil"],
    foco: "Prazos, tutelas provisórias, recursos e cumprimento de sentença. Saber o prazo e o recurso cabível resolve metade das questões.",
    resumo: `## Normas fundamentais
Contraditório substancial e **vedação da decisão surpresa** (arts. 9º e 10). Prazos processuais contam em **dias úteis** (art. 219). Fazenda Pública, MP e Defensoria têm **prazo em dobro**.

## Competência
Foro de eleição precisa ter **pertinência** com o domicílio das partes ou o local da obrigação; ajuizar em foro aleatório é prática abusiva (art. 63, §§1º e 5º, Lei 14.879/2024).

## Tutelas provisórias
- **Urgência** (probabilidade do direito + perigo de dano): antecipada ou cautelar.
- A tutela **antecipada antecedente** se **estabiliza** se o réu não recorrer (art. 304).
- **Evidência** (art. 311): dispensa o perigo.

## Procedimento comum
Audiência de conciliação (art. 334) → **contestação em 15 dias**. Reconvenção na própria contestação.

## Recursos
| Recurso | Prazo |
|---|---|
| Apelação | 15 dias |
| Agravo de instrumento (rol do art. 1.015, taxatividade mitigada) | 15 dias |
| Embargos de declaração (interrompem o prazo) | 5 dias |
| REsp e RE | 15 dias |

## Cumprimento de sentença
Intimado, o devedor paga em **15 dias**; não pagando, multa de 10% + honorários de 10% (art. 523). Impugnação em 15 dias, independentemente de penhora.

## Execução de título extrajudicial
Citado, paga em **3 dias**; **embargos em 15 dias**, sem necessidade de garantia (art. 914).

## Precedentes
Juízes e tribunais observam súmulas vinculantes, decisões em controle concentrado, IRDR, IAC e repetitivos (art. 927).`,
    maisCai: ["Prazos e contagem", "Tutela provisória e estabilização", "Recursos cabíveis", "Cumprimento de sentença", "Competência", "Precedentes e IRDR"],
    pegadinhas: [
      "Embargos de declaração interrompem (não suspendem) o prazo dos outros recursos.",
      "Só a tutela antecipada antecedente se estabiliza; a cautelar, não.",
      "Embargos à execução não exigem penhora.",
      "Prazos processuais do CPC são em dias úteis; prazos materiais, não.",
    ],
    mapa: `Processo Civil
  Normas fundamentais
    Vedação da decisão surpresa
    Dias úteis
  Competência
    Foro de eleição com pertinência
  Tutelas
    Urgência: antecipada / cautelar
    Estabilização (art. 304)
    Evidência
  Procedimento
    Audiência do art. 334
    Contestação: 15 dias
  Recursos
    Apelação: 15
    Agravo: 15
    Embargos de declaração: 5
  Execução
    Cumprimento: 15 dias + 10% + 10%
    Embargos: 15 dias`,
    atualizacoes: [
      { t: "Foro de eleição deve ter relação com o domicílio das partes ou com o local da obrigação; ação em foro aleatório permite declinação de ofício.", base: "CPC, art. 63 (Lei 14.879/2024)" },
    ],
  },
  {
    d: "direito-penal",
    bloco: "nucleo",
    leis: ["codigo-penal", "lei-11343-drogas", "lei-8072-crimes-hediondos"],
    foco: "Teoria do crime, iter criminis, concurso de pessoas, penas e prescrição, e crimes em espécie com as leis recentes.",
    resumo: `## Aplicação da lei penal
Tempo do crime: **atividade** (art. 4º). Lugar: **ubiquidade** (art. 6º). Lei mais benéfica retroage.

## Teoria do crime
Fato típico → ilicitude → culpabilidade.
- **Erro de tipo** essencial exclui o dolo (inevitável: exclui também a culpa).
- **Erro de proibição** inevitável isenta de pena; evitável reduz de 1/6 a 1/3.

## Iter criminis
- **Tentativa**: redução de 1/3 a 2/3.
- **Desistência voluntária** e **arrependimento eficaz**: responde só pelos atos já praticados.
- **Arrependimento posterior**: crime sem violência ou grave ameaça, reparação até o **recebimento** da denúncia; redução de 1/3 a 2/3.

## Penas
- Dosimetria em **três fases** (art. 68).
- Regime inicial: acima de 8 anos, fechado; acima de 4 até 8 (não reincidente), semiaberto; até 4 (não reincidente), aberto.
- Substituição por restritivas de direitos (art. 44): pena até **4 anos**, sem violência ou grave ameaça, ou crime culposo.

## Crimes e leis recentes
- **Feminicídio** é crime autônomo (art. 121-A), pena de **20 a 40 anos** (Lei 14.994/2024).
- **Intimidação sistemática** (bullying) é crime (art. 146-A, Lei 14.811/2024).
- Estelionato: em regra, ação pública **condicionada à representação** (art. 171, §5º).
- Porte de **maconha** para consumo próprio é ilícito administrativo, sem natureza penal; presume-se usuário quem porta até **40 g ou 6 plantas fêmeas** (STF, RE 635.659).

## Extinção da punibilidade
Morte, anistia, graça e indulto, abolitio criminis, prescrição, decadência, perempção, renúncia e perdão aceito (art. 107).`,
    maisCai: ["Erro de tipo × erro de proibição", "Tentativa, desistência e arrependimento", "Concurso de pessoas", "Dosimetria e regimes", "Prescrição", "Crimes contra a pessoa e o patrimônio"],
    pegadinhas: [
      "Arrependimento posterior vai até o recebimento (não o oferecimento) da denúncia.",
      "Desistência voluntária não reduz pena: afasta a tentativa.",
      "Feminicídio não é mais qualificadora do homicídio: é o art. 121-A.",
      "Erro de proibição evitável reduz a pena; não exclui o dolo.",
    ],
    mapa: `Penal
  Lei penal
    Tempo: atividade
    Lugar: ubiquidade
  Crime
    Fato típico, ilicitude, culpabilidade
    Erro de tipo × proibição
  Iter criminis
    Tentativa: 1/3 a 2/3
    Desistência e arrependimento eficaz
    Arrependimento posterior
  Penas
    Três fases
    Regimes: 8 / 4
    Substituição: até 4 anos
  Novidades
    Feminicídio: art. 121-A
    Bullying: art. 146-A
    Maconha: RE 635.659`,
    atualizacoes: [
      { t: "Feminicídio passou a ser crime autônomo, com pena de 20 a 40 anos.", base: "CP, art. 121-A (Lei 14.994/2024)" },
      { t: "Bullying e cyberbullying tipificados como intimidação sistemática.", base: "CP, art. 146-A (Lei 14.811/2024)" },
      { t: "Porte de maconha para uso pessoal: ilícito administrativo, com presunção de uso até 40 g ou 6 plantas fêmeas.", base: "STF, RE 635.659 (Tema 506)" },
      { t: "Restrição da saída temporária e exame criminológico para progressão de regime.", base: "LEP (Lei 14.843/2024)" },
    ],
  },
  {
    d: "processo-penal",
    bloco: "nucleo",
    leis: ["codigo-processo-penal", "lei-9099-juizados"],
    foco: "Inquérito, ação penal, ANPP, prisões, Júri e recursos com prazos.",
    resumo: `## Inquérito
Prazo de **10 dias** (preso) ou **30 dias** (solto). Arquivamento: o MP arquiva e comunica a vítima, o investigado e a autoridade policial, com revisão na instância do próprio MP (STF, ADIs do pacote anticrime).

## Ação penal
Pública incondicionada, condicionada à representação e privada. Prazo decadencial de **6 meses** para queixa e representação, contado do conhecimento da autoria.

## Acordo de não persecução penal (art. 28-A)
Infração sem violência ou grave ameaça, pena mínima **inferior a 4 anos** e **confissão formal**. Não cabe em violência doméstica ou contra a mulher, nem para reincidente.

## Prisões
- Flagrante: **audiência de custódia em 24 horas**.
- **Preventiva**: não pode ser decretada de ofício; revisão da necessidade a cada **90 dias** (art. 316, parágrafo único).
- **Temporária**: 5 + 5 dias; 30 + 30 nos crimes hediondos.

## Juiz das garantias
Obrigatório (STF, 2023); atua até o **oferecimento da denúncia**.

## Procedimento comum
Resposta à acusação em **10 dias**; **absolvição sumária** (art. 397).

## Júri
- Primeira fase: pronúncia (cabe **RESE**), impronúncia e absolvição sumária (cabe **apelação**), desclassificação.
- Soberania dos veredictos: a condenação pelo Júri pode ser executada **imediatamente** (STF, Tema 1.068).

## Recursos
| Recurso | Prazo |
|---|---|
| Apelação | 5 dias (+ 8 para razões) |
| RESE | 5 dias |
| Embargos de declaração | 2 dias |
| Embargos infringentes (só da defesa) | 10 dias |
| Revisão criminal | A qualquer tempo, só a favor do réu |`,
    maisCai: ["ANPP", "Prisão preventiva e temporária", "Ação penal e prazos decadenciais", "Júri", "Recursos e prazos", "Provas e cadeia de custódia"],
    pegadinhas: [
      "Embargos de declaração no CPP: 2 dias (no CPC são 5).",
      "Pronúncia → RESE; impronúncia e absolvição sumária → apelação.",
      "Juiz não decreta preventiva de ofício desde a Lei 13.964/2019.",
      "Revisão criminal nunca é contra o réu.",
    ],
    mapa: `Processo Penal
  Inquérito
    10 dias preso / 30 solto
    Arquivamento pelo MP
  Ação penal
    Pública e privada
    Decadência: 6 meses
  ANPP
    Pena mínima < 4
    Confissão
  Prisões
    Custódia em 24h
    Preventiva: revisão em 90 dias
    Temporária: 5+5 / 30+30
  Júri
    Pronúncia: RESE
    Impronúncia: apelação
    Execução imediata
  Recursos
    Apelação: 5
    RESE: 5
    Embargos de declaração: 2`,
    atualizacoes: [
      { t: "Juiz das garantias obrigatório; competência vai até o oferecimento da denúncia.", base: "STF, ADIs 6.298, 6.299, 6.300 e 6.305 (2023)" },
      { t: "Condenação pelo Tribunal do Júri admite execução imediata da pena.", base: "STF, Tema 1.068 (2024)" },
    ],
  },
  {
    d: "direito-trabalho",
    bloco: "nucleo",
    leis: ["clt"],
    foco: "Reforma trabalhista, jornada, férias, rescisão, estabilidades e terceirização.",
    resumo: `## Relação de emprego
Pessoa física, **pessoalidade, não eventualidade, onerosidade e subordinação** (art. 3º). Terceirização é lícita inclusive na atividade-fim (STF, ADPF 324); o tomador responde **subsidiariamente**.

## Jornada
- 8 horas diárias e 44 semanais; hora extra com adicional mínimo de **50%**.
- Banco de horas: acordo individual escrito (compensação em 6 meses) ou coletivo (1 ano).
- **12×36** por acordo individual escrito.
- Supressão do intervalo intrajornada: paga-se **só o tempo suprimido**, com natureza **indenizatória**.
- Teletrabalho por produção ou por jornada (Lei 14.442/2022).

## Férias
30 dias após 12 meses; podem ser divididas em **até 3 períodos**, um com pelo menos 14 dias e os demais com pelo menos 5.

## Extinção do contrato
- Sem justa causa: aviso prévio (**30 dias + 3 por ano**, até 90), multa de **40% do FGTS**, saque e seguro-desemprego.
- **Acordo (art. 484-A)**: metade do aviso indenizado, multa de 20%, saque de 80% do FGTS, sem seguro-desemprego.

## Estabilidades
Gestante (da confirmação da gravidez até 5 meses após o parto, mesmo em contrato por prazo determinado), membro da CIPA, acidentado (12 meses após o auxílio por acidente), dirigente sindical.

## Equiparação salarial (art. 461)
Mesmo empregador e mesmo estabelecimento; diferença de até **4 anos** no emprego e **2 anos** na função. Lei 14.611/2023 reforçou a igualdade salarial entre mulheres e homens.

## Negociado × legislado
Convenção e acordo coletivo prevalecem sobre a lei nos temas do art. 611-A, mas não podem tratar dos direitos do art. 611-B (ex.: FGTS, 13º, salário mínimo).`,
    maisCai: ["Jornada e horas extras", "Rescisão e verbas", "Estabilidades", "Férias", "Equiparação salarial", "Negociado × legislado"],
    pegadinhas: [
      "Gestante tem estabilidade mesmo se a gravidez é descoberta no aviso prévio.",
      "Intervalo suprimido parcialmente gera pagamento só do tempo suprimido (reforma).",
      "No acordo do art. 484-A não há seguro-desemprego.",
      "Equiparação exige o mesmo estabelecimento desde a reforma de 2017.",
    ],
    mapa: `Trabalho
  Emprego
    Requisitos do art. 3º
    Terceirização: subsidiária
  Jornada
    8h / 44h
    Extra: +50%
    Banco de horas: 6 meses / 1 ano
    12×36
  Férias
    Até 3 períodos (14 + 5 + 5)
  Rescisão
    Aviso: 30 + 3/ano
    FGTS: 40%
    Acordo: 20% e 80%
  Estabilidades
    Gestante, CIPA, acidente, sindical
  Negociado
    611-A × 611-B`,
    atualizacoes: [
      { t: "Igualdade salarial entre mulheres e homens, com relatórios de transparência e multa por discriminação.", base: "Lei 14.611/2023" },
      { t: "Teletrabalho por jornada ou por produção, com regras de controle de jornada.", base: "CLT, art. 75-B (Lei 14.442/2022)" },
    ],
  },
  {
    d: "processo-trabalho",
    bloco: "nucleo",
    leis: ["clt"],
    foco: "Prazos de 8 dias, audiência, revelia, depósito recursal, honorários e execução.",
    resumo: `## Competência e prescrição
Justiça do Trabalho julga as ações oriundas da **relação de trabalho** (CF, art. 114). Prescrição de **5 anos**, até o limite de **2 anos** após o fim do contrato; prescrição intercorrente de 2 anos (art. 11-A).

## Petição inicial e audiência
- Pedido **certo, determinado e com indicação do valor** (art. 840, §1º).
- Ausência do reclamante: **arquivamento**. Ausência do reclamado: **revelia**, mas a contestação apresentada pelo advogado presente é recebida (art. 844, §5º).
- Preposto **não precisa ser empregado** (art. 843, §3º).

## Custas, gratuidade e honorários
- Custas de 2%.
- Gratuidade para quem recebe até **40% do teto do RGPS**.
- Honorários de sucumbência de **5% a 15%** (art. 791-A). O STF vedou a cobrança do beneficiário da gratuidade com créditos obtidos no processo (ADI 5.766): a dívida fica sob condição suspensiva.

## Recursos
| Recurso | Prazo |
|---|---|
| Recurso ordinário, de revista, agravo de petição, agravo de instrumento | 8 dias |
| Embargos de declaração | 5 dias |

- **Depósito recursal**: isentos os beneficiários da gratuidade, as entidades filantrópicas e as empresas em recuperação judicial; **metade** para entidades sem fins lucrativos, empregador doméstico, MEI, ME e EPP.
- Recurso de revista exige **transcendência** (art. 896-A).

## Procedimentos
**Sumaríssimo**: até 40 salários mínimos, até 2 testemunhas por parte, sem citação por edital.

## Execução
Embargos à execução em **5 dias** após a garantia do juízo (art. 884).

## Acordo extrajudicial
Homologação em jurisdição voluntária, com **advogados distintos** para as partes (art. 855-B).`,
    maisCai: ["Prazos recursais (8 dias)", "Depósito recursal", "Revelia e arquivamento", "Honorários e gratuidade", "Procedimento sumaríssimo", "Execução"],
    pegadinhas: [
      "Recursos trabalhistas: 8 dias (embargos de declaração: 5).",
      "Embargos à execução trabalhista: 5 dias, com garantia do juízo.",
      "Na homologação de acordo extrajudicial, cada parte tem advogado próprio.",
      "Empresa em recuperação judicial é isenta do depósito recursal.",
    ],
    mapa: `Processo do Trabalho
  Competência
    Relação de trabalho
  Prescrição
    5 anos / 2 após o fim
    Intercorrente: 2 anos
  Audiência
    Reclamante ausente: arquivamento
    Reclamado ausente: revelia
    Preposto não empregado
  Custos
    Custas: 2%
    Honorários: 5% a 15%
    Gratuidade: 40% do teto
  Recursos
    8 dias
    Embargos de declaração: 5
    Depósito recursal
  Execução
    Embargos: 5 dias
  Sumaríssimo
    Até 40 salários mínimos`,
    atualizacoes: [
      { t: "Beneficiário da gratuidade não paga honorários com créditos do processo; a cobrança fica suspensa por 2 anos.", base: "STF, ADI 5.766" },
    ],
  },
];
