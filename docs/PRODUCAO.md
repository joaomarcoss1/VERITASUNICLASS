# Veritas UniClass — checklist de produção (500 alunos)

Revisado em dezembro de 2026. Itens marcados com **[código]** já estão no repositório; os demais dependem de configuração nos painéis (Supabase, Vercel, jurídico).

## 1. Banco de dados (Supabase)

- [ ] Rodar `supabase/fase-8-producao.sql` no SQL Editor (depois das fases 2 a 7). Pode rodar mais de uma vez.
  - Estatística por alternativa deixa de varrer todas as respostas (de ~36 ms para ~1 ms com 500 mil respostas, sem crescer com a base).
  - Índices para a rotina de domínio por assunto (pg_cron, a cada minuto), revisões, simulados e sessões.
  - Exclusão de conta (LGPD): libera a cascata nas tabelas de histórico só quando a conta do aluno é apagada.
- [ ] **Plano Pro** do Supabase. Motivos: o plano gratuito pausa o projeto após 7 dias sem uso, não tem backup diário e tem 500 MB de banco. Estimativa: 500 alunos × 50 questões/dia ≈ 25 mil respostas/dia ≈ 10–15 MB/dia com índices e tabelas agregadas, ou seja, o limite gratuito acaba em 1 a 2 meses.
- [ ] Conferir em Database → Extensions que **pg_cron** está ativo (rotina `vu-topic-mastery`).
- [ ] Ativar backups diários (incluídos no Pro) e testar uma restauração antes do lançamento.
- [ ] **Revogar a chave secreta** (`sb_secret_…`) que foi colada em uma conversa anterior: Project Settings → API Keys → revogar e gerar outra. A plataforma não usa essa chave.

## 2. E-mail de cadastro e login

- [ ] **Configurar SMTP próprio** (Authentication → Emails → SMTP Settings) com um provedor transacional (Resend, Brevo, Amazon SES, Postmark). O e-mail padrão do Supabase serve só para testes: tem limite de poucos envios por hora e entrega apenas para os membros da equipe do projeto. Sem SMTP próprio, alunos não recebem confirmação de cadastro, link de acesso nem redefinição de senha.
- [ ] Remetente com domínio próprio, com SPF, DKIM e DMARC configurados no DNS.
- [ ] Authentication → Rate Limits: ajustar o limite de e-mails por hora ao volume esperado (500 cadastros na primeira semana).
- [ ] Authentication → URL Configuration: *Site URL* = URL de produção; *Redirect URLs* inclui `https://<domínio>/auth/callback`.
- [ ] Authentication → Passwords: ativar proteção contra senhas vazadas e tamanho mínimo de 8 caracteres.

## 3. Hospedagem (Vercel)

- [ ] **Plano Pro**: o plano Hobby é só para uso não comercial.
- [ ] Domínio próprio. Ao trocar, atualizar `NEXT_PUBLIC_SITE_URL` na Vercel e as URLs do item 2.
- [ ] Monitor de disponibilidade (UptimeRobot, Better Stack ou o da Vercel) em `GET /api/saude`. **[código]** Responde 503 quando o banco ou a autenticação falham.
- [ ] Limite de gastos (Spend Management) e alertas de uso.
- [x] **[código]** Em produção, se faltarem as variáveis do Supabase, o site responde 503 ("em manutenção") em vez de abrir o modo demonstração sem login.
- [x] **[código]** Páginas de erro (404, erro de página e erro global) com código para o suporte.

## 4. Segurança

- [x] **[código]** Next.js 15.5.29, zod 4.6.7 e postcss 8.5.23: `npm audit` sem vulnerabilidades.
- [x] **[código]** Cabeçalhos: HSTS, COOP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy.
- [x] **[código]** Simulado: no máximo 120 respostas por envio (limite de entrada).
- [x] RLS ativo em todas as tabelas; gabarito corrigido no servidor; painel administrativo exige verificação em duas etapas.
- [ ] Criar as contas de administrador e professor e ativar a verificação em duas etapas antes do lançamento.

## 5. LGPD e jurídico

- [x] **[código]** Configurações → Privacidade: "Exportar meus dados" (JSON completo) e "Excluir minha conta" (definitiva). Exige a fase 8.
- [ ] Revisar **Termos de Uso** e **Política de Privacidade** com assessoria jurídica. As páginas ainda exibem o aviso "Minuta"; retire-o só depois da revisão.
- [ ] Nomear o encarregado (DPO) e publicar o canal de contato na Política de Privacidade.
- [ ] Certificados: definir razão social, CNPJ, responsável que assina e critérios de emissão (pendente desde a etapa anterior).

## 6. Conteúdo

- [x] **[código]** Questões inéditas aparecem como "Inédita Veritas · estilo FGV/Cebraspe/FCC"; só as provas oficiais (ENEM/INEP) aparecem como "Prova".
- [x] **[código]** Removidas as frases "comentadas/revisadas por professor", porque o material ainda não passou por essa revisão.
- [ ] Revisão por professores das apostilas, dos resumos OAB 2026 e de uma amostra das questões por disciplina. Depois disso, a frase sobre revisão pode voltar.
- [ ] Vincular os vídeos das aulas no painel (Admin → Vídeos).

## 7. Teste de fumaça depois de cada publicação

1. `GET /api/saude` → `ok: true`.
2. Criar uma conta nova com um e-mail real → receber a confirmação → concluir o onboarding.
3. Responder 3 questões (uma com "Chutei") → aparece a estatística por alternativa → a questão chutada entra em Revisão.
4. Concluir uma aula → aparece em "Hoje".
5. Fazer um simulado curto → ver o resultado em Desempenho.
6. Configurações → Exportar meus dados → baixar o JSON.
7. Excluir a conta de teste → o login deixa de funcionar.
