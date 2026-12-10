import type { ResumoOAB } from "./tipos";

/** Ética, Filosofia, Direitos Humanos, Internacional, Constitucional, Administrativo. */
export const RESUMOS_A: ResumoOAB[] = [
  {
    d: "etica-oab",
    bloco: "garantia",
    leis: ["lei-8906-estatuto-oab"],
    foco: "Letra do Estatuto, do Regulamento Geral e do Código de Ética. É a disciplina mais previsível da prova: a meta é 7 de 8.",
    resumo: `## Como a FGV cobra
Casos curtos com um advogado, um estagiário ou uma sociedade de advogados. A resposta quase sempre está **num artigo do Estatuto (Lei 8.906/1994)**, do **Regulamento Geral** ou do **Código de Ética e Disciplina (2015)**. Pelo edital, ao menos **15% da prova** trata de Estatuto, Regulamento, Código de Ética, Direitos Humanos e Filosofia do Direito.

## Inscrição e atividade
- Requisitos (art. 8º): capacidade civil, diploma, título de eleitor e quitação militar, **aprovação no Exame**, não exercer atividade incompatível, idoneidade moral e compromisso.
- **Estagiário** pratica atos em conjunto com advogado; sozinho, só carga e devolução de autos, certidões e petições de juntada.
- **Incompatibilidade (art. 28)**: proibição total, inclusive em causa própria (ex.: magistrados, membros do MP, policiais de qualquer natureza, militares da ativa, chefes do Executivo).
- **Impedimento (art. 30)**: proibição parcial (ex.: servidor contra a Fazenda que o remunera).

## Prerrogativas (art. 7º)
Inviolabilidade do escritório (busca só por decisão motivada e com representante da OAB), comunicação reservada com o cliente preso, **sala de Estado-Maior** antes do trânsito em julgado, exame de autos mesmo sem procuração (salvo sigilo). Violar prerrogativa é crime (art. 7º-B).

## Honorários
Contratuais, **sucumbenciais** (pertencem ao advogado, art. 23) e arbitrados. Natureza alimentar. Prescrição da cobrança: **5 anos** (art. 25).

## Sociedade de advogados
Registro no **Conselho Seccional** (não na Junta Comercial). Admite **sociedade unipessoal**. Vedadas atividades estranhas à advocacia e nome fantasia.

## Infrações e sanções
- Sanções (art. 35): **censura, suspensão, exclusão e multa**.
- Suspensão de 30 dias a 12 meses; exclusão exige **2/3 do Conselho Seccional** (ex.: 3 suspensões).
- Prescrição da pretensão punitiva: **5 anos** da constatação oficial do fato; **intercorrente de 3 anos** com o processo parado.
- Processo disciplinar é **sigiloso** até o fim; recurso em **15 dias**.

## Publicidade e sigilo
Publicidade **informativa, discreta e sóbria**; vedada a captação de clientela e a mercantilização (Provimento 205/2021 regula o marketing digital). Sigilo é dever e direito; cede só em grave ameaça à vida ou à honra, ou em defesa própria.`,
    maisCai: [
      "Incompatibilidade × impedimento (arts. 28 a 30)",
      "Prerrogativas do art. 7º e a busca no escritório",
      "Honorários sucumbenciais e contrato de honorários",
      "Sociedade de advogados e sociedade unipessoal",
      "Sanções disciplinares e prescrição (arts. 35 a 43)",
      "Publicidade e Provimento 205/2021",
    ],
    pegadinhas: [
      "Sociedade de advogados se registra na OAB, nunca na Junta Comercial.",
      "Incompatibilidade proíbe advogar até em causa própria; impedimento, não.",
      "Honorários de sucumbência são do advogado, mesmo empregado, e não da parte.",
      "Renunciando ao mandato, o advogado continua responsável por 10 dias, salvo substituição antes.",
      "Exclusão não é decidida por maioria simples: exige 2/3 do Conselho Seccional.",
    ],
    mapa: `Ética OAB
  Inscrição
    Requisitos do art. 8º
    Estagiário: atos com advogado
  Limites
    Incompatibilidade: total
    Impedimento: parcial
  Prerrogativas (art. 7º)
    Escritório inviolável
    Sala de Estado-Maior
    Violação é crime (7º-B)
  Honorários
    Contratuais, sucumbenciais, arbitrados
    Prescrição: 5 anos
  Sociedade
    Registro no Conselho Seccional
    Unipessoal permitida
  Disciplina
    Censura, suspensão, exclusão, multa
    Prescrição: 5 anos / intercorrente 3
  Publicidade
    Informativa e sóbria
    Provimento 205/2021`,
    atualizacoes: [
      { t: "Lei 14.365/2022 alterou o Estatuto: honorários, prerrogativas e atuação do advogado. Continua sendo a base das questões recentes.", base: "Lei 14.365/2022" },
      { t: "Marketing jurídico digital (conteúdo informativo e impulsionamento sem captação) segue o Provimento 205/2021.", base: "Provimento CFOAB 205/2021" },
    ],
  },
  {
    d: "filosofia-direito",
    bloco: "garantia",
    leis: [],
    foco: "Duas questões que cobram o pensamento central de cada autor. Associe o autor à ideia-chave.",
    resumo: `## Estratégia
A FGV apresenta um caso e pergunta qual autor explicaria a solução. Basta dominar **a ideia central de cada pensador**.

## Antiguidade
- **Aristóteles**: justiça **distributiva** (proporcional ao mérito) e **corretiva** (igualdade aritmética nas trocas); **equidade** corrige a lei geral no caso concreto.

## Modernidade
- **Hobbes**: estado de natureza é guerra de todos contra todos; contrato cria o soberano absoluto.
- **Locke**: direitos naturais (vida, liberdade, propriedade); governo limitado e direito de resistência.
- **Rousseau**: vontade geral e soberania popular.
- **Kant**: **imperativo categórico**; a pessoa é fim em si mesma (base da dignidade).

## Positivismo e pós-positivismo
- **Kelsen**: Teoria Pura; ordenamento escalonado; **norma fundamental** pressuposta.
- **Hart**: regras primárias e secundárias; **regra de reconhecimento**; textura aberta.
- **Bobbio**: teoria do ordenamento; antinomias resolvidas pelos critérios **hierárquico, cronológico e da especialidade**.
- **Dworkin**: **princípios × regras**; direito como integridade; o juiz Hércules e a resposta correta.
- **Alexy**: princípios são **mandamentos de otimização**; colisão resolvida por **ponderação** (proporcionalidade).
- **Rawls**: **véu da ignorância**; princípios da liberdade igual e da diferença.
- **Habermas**: agir comunicativo; legitimidade pelo procedimento discursivo.
- **Miguel Reale**: teoria **tridimensional** (fato, valor e norma).`,
    maisCai: ["Dworkin: princípios e integridade", "Alexy: ponderação", "Kelsen e Hart", "Aristóteles: justiça e equidade", "Rawls: véu da ignorância", "Bobbio: antinomias"],
    pegadinhas: [
      "Ponderação é de Alexy; integridade e 'juiz Hércules' são de Dworkin.",
      "Regra de reconhecimento é de Hart; norma fundamental é de Kelsen.",
      "Equidade em Aristóteles corrige a lei, não a substitui por vontade do juiz.",
    ],
    mapa: `Filosofia do Direito
  Antigos
    Aristóteles: distributiva, corretiva, equidade
  Contratualistas
    Hobbes: soberano absoluto
    Locke: direitos naturais
    Rousseau: vontade geral
  Kant
    Imperativo categórico
    Dignidade
  Positivistas
    Kelsen: norma fundamental
    Hart: regra de reconhecimento
    Bobbio: antinomias
  Pós-positivistas
    Dworkin: princípios e integridade
    Alexy: ponderação
    Rawls: véu da ignorância
    Habermas: agir comunicativo
  Brasil
    Reale: fato, valor, norma`,
    atualizacoes: [],
  },
  {
    d: "direitos-humanos",
    bloco: "garantia",
    leis: ["constituicao-federal"],
    foco: "Sistema interamericano, status dos tratados no Brasil e casos do Brasil na Corte IDH.",
    resumo: `## Tratados de direitos humanos no Brasil
- Aprovados pelo rito do **art. 5º, §3º** (3/5, dois turnos, nas duas Casas): **equivalentes a emenda constitucional**. Ex.: Convenção sobre os Direitos das Pessoas com Deficiência, Tratado de Marraqueche, Convenção Interamericana contra o Racismo.
- Demais tratados de DH: **status supralegal** (RE 466.343). Por isso é vedada a prisão do depositário infiel (**Súmula Vinculante 25**).
- **Controle de convencionalidade**: compatibilidade das leis com os tratados.

## Sistema interamericano
- **Comissão IDH**: recebe petições de qualquer pessoa ou ONG, exige esgotamento dos recursos internos (com exceções) e prazo de 6 meses.
- **Corte IDH**: só **Estados e Comissão** levam casos à Corte; o Brasil reconheceu a jurisdição em **1998**; sentenças são obrigatórias e inapeláveis.
- Casos do Brasil: **Ximenes Lopes** (primeira condenação), **Gomes Lund (Araguaia)**, **Favela Nova Brasília**, **Herzog**. O caso **Maria da Penha** foi decidido pela **Comissão**.

## Sistema global
Declaração Universal (1948), Pactos de 1966 (civis e políticos; econômicos, sociais e culturais), Conselho de Direitos Humanos e Revisão Periódica Universal.

## No direito interno
- **Incidente de deslocamento de competência** (CF, art. 109, §5º): o PGR pede ao **STJ** que grave violação de DH vá para a Justiça Federal.
- Características dos DH: universalidade, indivisibilidade, interdependência, vedação do retrocesso.`,
    maisCai: ["Status dos tratados (5º, §3º × supralegal)", "Comissão × Corte IDH", "Casos do Brasil", "Incidente de deslocamento de competência", "Controle de convencionalidade"],
    pegadinhas: [
      "Indivíduo não peticiona diretamente à Corte IDH: vai à Comissão.",
      "Maria da Penha foi um caso da Comissão, não sentença da Corte.",
      "O IDC é pedido pelo PGR e decidido pelo STJ, não pelo STF.",
    ],
    mapa: `Direitos Humanos
  Tratados no Brasil
    Rito do 5º §3º: emenda
    Demais: supralegais
    SV 25: depositário infiel
  Interamericano
    Comissão: petições
    Corte: Estados e Comissão
    Brasil desde 1998
  Casos do Brasil
    Ximenes Lopes
    Araguaia
    Favela Nova Brasília
    Herzog
  Global
    DUDH 1948
    Pactos 1966
  Direito interno
    IDC: PGR → STJ`,
    atualizacoes: [],
  },
  {
    d: "direito-internacional",
    bloco: "complementar",
    leis: ["lindb"],
    foco: "LINDB (arts. 7º a 17), homologação de sentença estrangeira, Lei de Migração e tratados.",
    resumo: `## Direito internacional privado (LINDB)
- **Domicílio** da pessoa rege começo e fim da personalidade, nome, capacidade e direitos de família (art. 7º).
- **Bens**: lei do país onde estão situados (art. 8º).
- **Obrigações**: lei do país em que se constituírem (art. 9º).
- **Sucessão**: lei do domicílio do falecido; mas bens de estrangeiro no Brasil seguem a lei **mais favorável** ao cônjuge ou filhos brasileiros (art. 10, §1º; CF, 5º, XXXI).
- Não se aplica lei estrangeira que ofenda soberania, ordem pública e bons costumes (art. 17).

## Cooperação jurídica
- **Homologação de sentença estrangeira** e **exequatur de carta rogatória**: **STJ** (CF, 105, I, i; CPC, 960 a 965).
- Sentença estrangeira de divórcio consensual simples dispensa homologação (CPC, 961, §5º).

## Tratados
Negociação e assinatura (Presidente) → **referendo do Congresso** (CF, 49, I) → ratificação → promulgação por decreto. Convenção de Viena de 1969.

## Lei de Migração (13.445/2017)
- **Deportação**: situação migratória irregular.
- **Expulsão**: crime com sentença transitada (ex.: genocídio, crime comum doloso com pena privativa de liberdade).
- **Extradição**: pedido de Estado estrangeiro, julgado pelo **STF**. Brasileiro **nato nunca**; naturalizado só por crime comum anterior à naturalização ou tráfico de drogas.

## Imunidade de jurisdição
Atos de **império** são imunes; atos de **gestão** (ex.: contratos trabalhistas) podem ser julgados no Brasil.`,
    maisCai: ["LINDB: elementos de conexão", "Homologação no STJ", "Extradição × expulsão × deportação", "Incorporação de tratados", "Imunidade de jurisdição"],
    pegadinhas: [
      "Homologação de sentença estrangeira é no STJ; extradição é no STF.",
      "Estado estrangeiro não tem imunidade em reclamação trabalhista (ato de gestão).",
      "Capacidade civil segue a lei do domicílio, não a da nacionalidade.",
    ],
    mapa: `Direito Internacional
  LINDB
    Pessoa: domicílio
    Bens: situação
    Obrigações: constituição
    Sucessão: domicílio do falecido
  Cooperação
    Homologação: STJ
    Carta rogatória: STJ
  Tratados
    Assinatura → Congresso → ratificação → decreto
  Migração
    Deportação: irregular
    Expulsão: crime
    Extradição: STF
  Imunidade
    Império: imune
    Gestão: não`,
    atualizacoes: [],
  },
  {
    d: "direito-constitucional",
    bloco: "nucleo",
    leis: ["constituicao-federal", "lei-9868-adi-adc", "lei-9882-adpf", "lei-12016-mandado-seguranca"],
    foco: "Controle de constitucionalidade, direitos fundamentais, organização dos Poderes e processo legislativo.",
    resumo: `## Controle de constitucionalidade
- **ADI, ADC, ADO e ADPF** no STF. Legitimados do **art. 103**; exigem **pertinência temática** governador, Mesa de Assembleia, confederação sindical e entidade de classe nacional.
- **ADPF** é subsidiária (cabe contra lei municipal e norma anterior à CF).
- Efeitos: em regra **erga omnes, vinculantes e ex tunc**; modulação por **2/3** do STF.
- Controle difuso: **cláusula de reserva de plenário** (art. 97; SV 10).

## Remédios
**HC** (liberdade de locomoção, gratuito), **MS** (direito líquido e certo, 120 dias), **MI** (falta de norma), **HD** (informações pessoais, exige recusa administrativa), **ação popular** (cidadão, isento de custas salvo má-fé).

## Nacionalidade e direitos políticos
- Natos (art. 12, I) e naturalizados; cargos privativos de nato (art. 12, §3º).
- Perda da nacionalidade a pedido (EC 131/2023 alterou o art. 12, §4º).
- Inelegibilidades: analfabetos e inalistáveis; reflexa do cônjuge e parentes (art. 14, §7º).

## Processo legislativo
- **EC**: proposta de 1/3 da Câmara ou do Senado, do Presidente ou de mais da metade das Assembleias; **3/5 em dois turnos** nas duas Casas; cláusulas pétreas (art. 60, §4º).
- **Medida provisória**: 60 + 60 dias; tranca a pauta após 45 dias; vedações do art. 62, §1º.
- Lei complementar: maioria absoluta. Lei ordinária: maioria simples.

## Poderes
- **CPI**: 1/3 dos membros, fato determinado e prazo certo; não decreta prisão (salvo flagrante) nem interceptação telefônica.
- **Súmula vinculante**: 2/3 do STF; reclamação contra o descumprimento.
- Quinto constitucional: advogados com mais de 10 anos de prática e membros do MP.`,
    maisCai: ["Controle concentrado (legitimados, efeitos)", "Remédios constitucionais", "Nacionalidade", "Processo legislativo e MP", "CPI", "Competências dos entes"],
    pegadinhas: [
      "Partido político com representação no Congresso não precisa de pertinência temática.",
      "CPI não pode decretar interceptação telefônica, mas pode quebrar sigilo bancário e fiscal.",
      "MS não substitui ação de cobrança (Súmula 269 STF) nem ataca lei em tese (Súmula 266 STF).",
      "Habeas data exige prova da recusa administrativa.",
    ],
    mapa: `Constitucional
  Controle
    ADI / ADC / ADO / ADPF
    Art. 103: legitimados
    Modulação: 2/3
    Reserva de plenário
  Remédios
    HC, MS, MI, HD
    Ação popular
  Nacionalidade
    Natos e naturalizados
    Cargos de nato
  Processo legislativo
    EC: 3/5, dois turnos
    MP: 60 + 60
    LC: maioria absoluta
  Poderes
    CPI: 1/3, fato, prazo
    Súmula vinculante: 2/3`,
    atualizacoes: [
      { t: "EC 131/2023: a perda da nacionalidade brasileira deixou de ocorrer pela simples aquisição de outra; só a pedido expresso ou cancelamento da naturalização.", base: "CF, art. 12, §4º" },
      { t: "EC 132/2023 (Reforma Tributária) mudou o Sistema Tributário Nacional na Constituição e cria IBS, CBS e Imposto Seletivo.", base: "CF, arts. 153, 156-A e 195" },
    ],
  },
  {
    d: "direito-administrativo",
    bloco: "nucleo",
    leis: ["lei-14133-licitacoes", "lei-8429-improbidade", "lei-9784-processo-administrativo"],
    foco: "Atos administrativos, Lei 14.133/2021, improbidade (Lei 14.230/2021) e responsabilidade civil do Estado.",
    resumo: `## Organização
Administração direta e indireta: **autarquias** e **fundações públicas** (direito público), **empresas públicas** e **sociedades de economia mista** (direito privado). Agências reguladoras são autarquias especiais.

## Atos administrativos
- Atributos: presunção de legitimidade, imperatividade, autoexecutoriedade, tipicidade.
- **Anulação** (ilegalidade, efeito ex tunc) × **revogação** (conveniência, ex nunc, só pela própria Administração). Súmula 473 STF.
- A Administração decai em **5 anos** do direito de anular atos favoráveis, salvo má-fé (Lei 9.784, art. 54).

## Licitações (Lei 14.133/2021)
- Modalidades: **pregão, concorrência, concurso, leilão e diálogo competitivo**. Tomada de preços e convite não existem mais.
- É a **única** lei geral; a Lei 8.666/1993 foi revogada.
- Contratação direta: **dispensa** (rol do art. 75) e **inexigibilidade** (inviabilidade de competição, art. 74).

## Improbidade (Lei 8.429/1992, com a Lei 14.230/2021)
- Exige **dolo**; não existe mais improbidade culposa.
- Prescrição de **8 anos**; legitimidade do MP (o STF restabeleceu também a da pessoa jurídica lesada).
- STF, Tema 1.199: a lei nova **não retroage** para condenações transitadas em julgado.

## Responsabilidade civil
**Objetiva** (CF, 37, §6º), por risco administrativo; ação contra o ente, não contra o agente (Tema 940 STF); regresso contra o agente com dolo ou culpa. Prazo de **5 anos** contra a Fazenda.

## Servidores e bens
- Estabilidade após **3 anos** e avaliação especial de desempenho.
- Bens públicos não são usucapíveis.

## Intervenção na propriedade
Desapropriação (indenização prévia, justa e em dinheiro), requisição (perigo iminente, indenização posterior se houver dano), servidão, tombamento, ocupação temporária e limitação administrativa.`,
    maisCai: ["Lei 14.133/2021: modalidades e contratação direta", "Improbidade após a Lei 14.230/2021", "Responsabilidade civil do Estado", "Anulação × revogação", "Intervenção na propriedade", "Agentes públicos"],
    pegadinhas: [
      "Revogação nunca é feita pelo Judiciário sobre atos de outro Poder.",
      "Improbidade culposa não existe mais desde 2021.",
      "Requisição: indenização só posterior e se houver dano."
    ],
    mapa: `Administrativo
  Organização
    Direta
    Autarquias e fundações
    Estatais
  Atos
    Atributos (PATI)
    Anulação × revogação
    Decadência: 5 anos
  Licitações (14.133)
    Pregão, concorrência, concurso, leilão, diálogo
    Dispensa e inexigibilidade
  Improbidade
    Só dolosa
    Prescrição: 8 anos
  Responsabilidade
    Objetiva (37, §6º)
    Regresso: dolo ou culpa
  Propriedade
    Desapropriação
    Requisição, servidão, tombamento`,
    atualizacoes: [
      { t: "A Lei 14.133/2021 é a única lei geral de licitações desde 30/12/2023; questões sobre tomada de preços e convite tratam de institutos extintos.", base: "Lei 14.133/2021, art. 193" },
      { t: "Improbidade: dolo obrigatório, prescrição de 8 anos e irretroatividade para condenações transitadas (STF, Tema 1.199).", base: "Lei 14.230/2021" },
    ],
  },
];
