# Academia Veritas UniClass

Plataforma de cursos preparatórios, banco de questões comentadas, simulados e rotina de estudos para concursos — com a identidade visual oficial **Veritas Group** e uma extensão de paleta pensada para a área acadêmica.

> **Fase 1 — Fundação** (esta entrega): design system, login/cadastro, onboarding, painel do aluno, navegação, modelo de dados completo com RLS, triggers de agregação e seeds. Os demais módulos aparecem na navegação com o estado "chega na Fase X".

## Rodando no seu computador

**Jeito mais fácil:** instale o [Node.js LTS](https://nodejs.org) (20 ou mais novo), baixe o projeto e dê dois cliques em **`INICIAR-WINDOWS.bat`** (Windows) ou rode **`./iniciar.sh`** (Mac/Linux). Ele confere o Node, instala as dependências na primeira vez e abre `http://localhost:3000/inicio`.

Pelo terminal:

```bash
npm install
npm run dev
```

Problemas comuns:
- **"node não é reconhecido"** → o Node.js não está instalado (ou feche e abra o terminal depois de instalar).
- **"Could not read package.json"** → o comando foi rodado fora da pasta do projeto; entre nela com `cd veritasuniclass`.
- **Porta 3000 em uso** → rode `npx next dev -p 3001` e abra `http://localhost:3001/inicio`.

Sem variáveis do Supabase o app abre em **modo demonstração** (aluno fictício com 60 dias de histórico, nada é gravado). Para usar contas reais, copie `.env.example` para `.env.local` e preencha.

### Banco (Supabase)

```bash
supabase db reset   # aplica supabase/migrations/* e supabase/seed.sql
```

Aluno de demonstração local: `demo@veritas.local` / `veritas123`.

Testes de segurança do banco (RLS, correção de resposta no servidor, append-only, isolamento entre alunos) rodam num Postgres 16 comum:

```bash
PGHOST=localhost PGUSER=postgres supabase/tests/run.sh
```

### Verificação

```bash
npm run verify   # lint + typecheck + testes + build
```

## Estrutura

| Caminho | O quê |
|---|---|
| `src/app/(public)` | Landing, termos, privacidade |
| `src/app/(auth)` | Login (senha, Google, link mágico), cadastro com LGPD, recuperação |
| `src/app/onboarding` | Objetivo → disponibilidade → diagnóstico → rotina gerada |
| `src/app/(aluno)` | Painel (7 blocos) e módulos |
| `src/app/admin` | Área administrativa (RBAC + 2FA obrigatório) |
| `src/lib/services` | Regras de negócio puras e testadas: ciclo de estudos, streak/escudos, XP/níveis, índice de domínio, missão do dia |
| `src/lib/design/tokens.ts` | Paleta oficial + extensão acadêmica, com teste de contraste WCAG AA |
| `supabase/migrations` | Schema completo (seção 9), RLS, triggers e RPCs |

Detalhes de design: [`docs/design-system.md`](docs/design-system.md). Decisões e pendências: [`docs/fase-1.md`](docs/fase-1.md).

## Fase 2 — plataforma de estudos

Acervo em `src/conteudo/dados/` (questões comentadas, cursos, aulas com apostila e mapa mental).
Para gravar o progresso dos alunos no banco, rode `supabase/fase-2.sql` no SQL Editor do Supabase
(gerado por `node scripts/gerar-sql-conteudo.mjs`; pode ser executado mais de uma vez).
Sem esse passo a plataforma funciona do mesmo jeito, guardando o progresso num cookie do navegador.

## Fase 3 — ENEM oficial, importador e videoaulas

- **2.689 questões do ENEM 2009–2023** (INEP) com gabarito oficial e imagens, em `src/conteudo/dados/enem.json` (fonte: API pública enem.dev). Filtros por origem, ano e banca no Banco de Questões; simulados ENEM por área e por dia de prova (90 questões).
- **`supabase/fase-3.sql`** (rode depois da fase 2): disciplinas do ENEM, índice das provas com gabarito (para registrar respostas, estatísticas e simulados no banco), importador `importar_questoes`, vídeos das aulas (`definir_video_aula` / `videos_das_aulas`). Gerado por `node scripts/gerar-sql-conteudo.mjs` a partir de `supabase/fase-3-funcoes.sql`.
- **Painel `/admin`** (papéis professor/revisor/admin + 2FA em `/configuracoes/seguranca`): importar questões em JSON/CSV, vincular vídeos do YouTube por aula ou playlist inteira por curso.
- **YouTube**: funciona sem chave (oEmbed para validar vídeos e feed RSS para os 15 últimos vídeos de uma playlist). Opcional: `YOUTUBE_API_KEY` na Vercel para playlists com até 200 vídeos.

## Lei Seca
`/lei-seca` reúne o texto vigente de 33 normas (CF/88, códigos, CLT, Estatuto da OAB, leis previdenciárias e outras), com sumário, busca e marcação de partes lidas. Fonte: Congresso Nacional / Câmara dos Deputados — portal normas.leg.br (licença CC BY 4.0); texto compilado sem valor oficial. Para atualizar: `scripts/lei-seca/baixar.py` e `scripts/lei-seca/normalizar.py`.

## Fase 4 — trilhas OAB e INSS
- **OAB 1ª fase**: curso com as 17 disciplinas da prova (28 aulas com apostila e mapa mental), 148 questões inéditas comentadas no estilo FGV e **simulado completo de 80 questões em 5h**, distribuídas como no exame.
- **INSS — Técnico do Seguro Social**: curso de seguridade, custeio, benefícios, ética e Lei 8.112 (11 aulas), 153 itens certo/errado inéditos no estilo Cebraspe e **simulado de 120 itens em 3h30** com a regra "um erro anula um acerto".
- As questões são inéditas, escritas para treino (não são de provas oficiais). Distribuição de questões por disciplina em `src/lib/catalog.ts` (`EDITAIS`) — confira o edital vigente.
- Banco: rode `supabase/fase-4.sql` no SQL Editor (depois das fases 2 e 3) para registrar as novas disciplinas, questões e aulas e o progresso dos alunos.
