# Roadmap — UniHub

> Plano de execução para equipe de estudantes da UNIT, em ciclos quinzenais e gestão ágil híbrida Scrum/Kanban.
> Referências: [requisitos](requisitos.md) (fonte do escopo), [arquitetura](arquitetura.md), [API](api.md) e [modelo de dados](modelo-de-dados.md).

## 1. Premissas de planejamento

- **Fundação pronta (Fase 0).** O repositório já entrega a base do MVP descrita em [arquitetura](arquitetura.md) e [API](api.md). O roadmap parte dessa base e não reexecuta o que já está implementado.
- **Ciclos quinzenais.** As sprints S1 a S6 somam aproximadamente 12 semanas. A Fase 3 pode avançar para S7+ sem prejuízo do plano, conforme a capacidade real do time.
- **Priorização pelo levantamento.** A ordem de execução segue a criticidade dos requisitos (Essencial > Importante > Desejável) e as dependências técnicas, sempre com vínculo explícito a RF/RN/RNF.
- **Escopo fechado.** Nenhuma funcionalidade fora do levantamento entra no plano. WhatsApp, Magister/Júpiter, Ligas Acadêmicas, gamificação/certificados e comercialização SaaS permanecem fora (ver §6).
- **Equipe de estudantes com dedicação parcial.** O escopo de cada sprint é ajustado à capacidade disponível, com buffer para janelas de provas; não há premissa de velocidade fixa.
- **Stakeholders e dependências externas.** COPEX, docentes/coordenadores, Setor de Carreiras e discentes participam de homologações e testes; essas validações são dependências de agenda, não trabalho do time.
- **Status adotado:** `Pronto` (entregue na fundação), `Parcial` (funciona com limitações ou só na API) e `Pendente` (não iniciado).

### 1.1 Definição de pronto (DoD) padrão

Uma entrega só é considerada pronta quando:

1. Rastreia explicitamente os RF/RN/RNF atendidos em [requisitos](requisitos.md).
2. Inclui testes automatizados (unitários e/ou de integração) ou protocolo de teste documentado para requisitos não automatizáveis (usabilidade, acessibilidade, disponibilidade).
3. Passa no pipeline de CI (build do backend e do frontend) e na revisão de outro membro do time.
4. Mantém [api.md](api.md) e [modelo-de-dados.md](modelo-de-dados.md) atualizados quando houver mudança de contrato.
5. Não expõe segredos no repositório; configuração por variáveis de ambiente e documentada.
6. Critérios de aceite validados por quem solicitou (COPEX, docentes ou Setor de Carreiras, quando aplicável).

Verificações contínuas em todas as sprints: RNF02 (Mobile First a partir de 360 px), RNF09 (decomposição da compatibilidade na tela de detalhes) e RNF11 (testes unitários e de integração).

## 2. Estado atual — Fase 0 (fundação entregue)

A fundação operacional está pronta para execução local (H2 em dev/testes, PostgreSQL 15 em produção, migrações Flyway, CI e `docker-compose`), com os fluxos essenciais de ponta a ponta e adaptadores de desenvolvimento para dependências externas.

| Módulo | Cobertura | Situação | Observações |
|---|---|---|---|
| Autenticação por CPF e JWT | RF01, RF26, RF27; RN16, RN17 | Pronto | Registro, confirmação de e-mail, login, recuperação/redefinição de senha, estados de conta e RBAC (`ALUNO`, `PROFESSOR`, `COPEX`, `CARREIRAS`). |
| Perfil dinâmico do aluno | RF02, RF03 | Pronto | Curso, período, turno, habilidades, áreas de interesse, horários, experiências e e-mail de contato, com edição a qualquer momento. |
| Motor de compatibilidade | RF04; RN01, RN02, RN15; RNF09 (backend) | Pronto | Pesos, normalização e faixas do levantamento; decomposição por critério; recálculo sob demanda; exemplo de 82,5% coberto por teste unitário. |
| Ciclo de vida de oportunidades e homologação COPEX | RF15–RF18, RF21, RF22, RF25; RN03–RN05, RN11–RN14 | Pronto | Rascunho, em análise, devolvida, publicada e encerrada; parecer de devolução; versão homologada em revisão; encerramento automático às 23h59; vagas de Carreiras publicadas diretamente. |
| Inscrições, cancelamento e seleção | RF09, RF10, RF19, RF20, RF24; RN06–RN08, RN13 | Pronto | Inscrição direta com dados do perfil, histórico de status, cancelamento com justificativa (≥ 15 caracteres), parecer de seleção e notificação de resultado. |
| Notificações | RF11–RF14; RN09, RN10 | Parcial | Central de notificações, preferências por canal/tipo e fluxo de vínculo do Telegram implementados; envios reais por Brevo, FCM e Telegram ainda usam adaptadores de desenvolvimento. |
| Métricas ao COPEX | RF23 | Parcial | Painel básico de acessos, conversão de inscrições, distribuição por curso/turno e por faixa de compatibilidade; matrizes de relatórios a homologar com o COPEX. |
| SPA React (fluxos essenciais) | RF01–RF25 | Pronto | Login, cadastro, recuperação de senha, home, busca, detalhe, inscrições, perfil, notificações e painéis do docente e do COPEX. |
| UniHub Copilot | RF28, RF29; RN18; RNF13 | Integração DeepSeek (opt-in) | Contratos de API prontos com adaptador DeepSeek (`deepseek-flash`) e stub determinístico; higienização de PII/CPF implementada; RAG de editais, streaming e avaliação de qualidade ainda não implementados. |
| Infraestrutura local e CI | RNF06 (parcial), RNF11 | Pronto | Flyway, perfis de execução, `docker-compose` com PostgreSQL 15 e Redis provisionado, CI do backend e do frontend. |
| Deploy e operação | RNF05, RNF10 | Pendente | Não há ambiente em nuvem publicado; backup, monitoramento e homologação cross-browser pendentes. |
| Acessibilidade e LGPD | RNF07, RNF08 | Pendente | Mascaramento de CPF e tokens seguros já implementados; auditoria WCAG 2.2 AA, consentimento explícito e canal de revogação/exclusão pendentes. |

### 2.1 Lacunas entre a fundação e o levantamento

| Tema | Exigência do levantamento | Situação na fundação | Encaminhamento |
|---|---|---|---|
| Redis | Sessões e cache do motor de recomendação (§8 de requisitos) | JWT stateless; Redis apenas provisionado no `docker-compose` | Fase 2: cache de recomendação; decisão sobre sessão registrada em ADR. |
| Copilot | RF28/RF29 com IA contextual e RAG | Adaptador DeepSeek (sem RAG) | Fase 2: RAG de editais + citação de fontes. |
| Canais de notificação | RF11/RF12/RF14 com envio real e RNF04 (≤ 1 h) | Adaptadores de desenvolvimento registram em log/central | Fase 1: Brevo, FCM e Telegram reais. |
| Relatórios | RF23 e matrizes de visualização homologadas | Métricas básicas na API e painel inicial | Fase 2: relatórios avançados após homologação do COPEX. |
| Taxa de conversão | RF23 cita "taxas de conversão de inscrições" sem fórmula | Contrato define inscrições ÷ alunos ativos | Validar definição com o COPEX na Fase 2. |
| E-mail como canal | RF12/RF13 preveem e-mail de notificação; §8 restringe o Brevo a 300 e-mails/dia "exclusivamente" para validação de cadastros e recuperação de senha | Adaptador de e-mail único para todos os fluxos | Fase 1: priorizar central/push/Telegram; e-mail apenas em fluxos críticos e com controle de cota. |
| Aviso de prazo (RF14) | Notificar alunos compatíveis e não inscritos sobre a proximidade do encerramento | Descrição do job diário associa o encerramento da vaga à notificação, sem detalhar a janela de aviso anterior ao prazo | Fase 1: definir e testar a janela de aviso antes do encerramento, com registro na central. |
| Vagas de Carreiras | RF25 exige parâmetros de compatibilidade | Contrato e validação alinhados na fundação: `CARREIRA` também exige ao menos um critério de compatibilidade | Resolvido; resta homologar os critérios com o Setor de Carreiras na Fase 1. |
| Ativação de conta | RF26/RN17 indicam ativação imediata do perfil Aluno e confirmação de e-mail institucional para professor/carreiras | Fundação exige confirmação de e-mail para todos os perfis (status `PENDENTE_EMAIL`) | Fase 1: validar com o COPEX; se mantida a exigência, documentá-la como salvaguarda e ajustar o texto do fluxo de cadastro. |
| Recuperação de senha | RF27 admite link **ou** código temporário (OTP) | Fundação implementa token por link; não há OTP por código | Fase 1: link atende a alternativa do RF27; OTP fica registrado como melhoria opcional, sem novo requisito. |
| Telas do levantamento | Matriz T01–T23 | Fluxos essenciais implementados sem mapeamento 1:1 documentado | Fase 1: consolidar matriz tela × rota junto ao inventário de RFs. |
| Catálogos | Cursos, áreas e experiências como catálogos do domínio | Enums fixos no código | Fase 3: tabelas configuráveis (RNF12). |

## 3. Fases de execução

### Fase 1 — MVP operacional (S1–S2)

**Objetivo:** transformar a fundação local em um MVP operacional publicado, com canais de notificação reais, usabilidade validada, acessibilidade e conformidade com a LGPD.

**Entregáveis por requisito:**

- Integrações reais de e-mail (Brevo), push web (FCM) e Telegram Bot API (`/start`, vinculação e revogação), preservando preferências e central obrigatória — RF11, RF12, RF13, RF14; RN09, RN10; RNF04.
- Deploy em nuvem (AWS ou Google Cloud): SPA, API e PostgreSQL 15 em produção, HTTPS/TLS 1.3, segredos fora do código, rotina de backup e publicação contínua — RNF05 (base), RNF06.
- Teste de usabilidade controlado com docentes e coordenadores, medindo o cadastro de vaga em no máximo 5 minutos — RNF01; amostragem de validação discente/docente — RNF11.
- Auditoria e correção de acessibilidade conforme WCAG 2.2 AA — RNF08.
- LGPD: consentimento explícito no cadastro, finalidade estrita, minimização de dados e canal de revogação/exclusão — RNF07.
- Ajustes de contrato e rastreabilidade identificados na fundação (§2.1), sem criar requisitos novos.

**Critérios de aceite:**

1. Alerta de nova vaga compatível (≥ 60%) é emitido em até 1 hora por push, e-mail e Telegram quando habilitados, com registro compulsório na central (RNF04; RN09/RN15) e emissão apenas para alunos ativos com perfil completo.
2. Vínculo do Telegram ocorre por `/start`, é revogável a qualquer tempo e deixa de enviar após a revogação (RN10).
3. Aviso de proximidade de encerramento (RF14) é disparado antes do prazo para alunos compatíveis e não inscritos, com registro na central.
4. E-mails de confirmação de cadastro e recuperação de senha chegam em produção, e o consumo do Brevo é monitorado contra a cota de 300/dia.
5. Ambiente de produção acessível por HTTPS/TLS 1.3, com PostgreSQL 15, backup testado e pipeline de deploy documentado.
6. Protocolo de teste de usabilidade aplicado, com evidência registrada de conclusão do cadastro de vaga em ≤ 5 minutos (RNF01).
7. Correções de acessibilidade WCAG 2.2 AA aplicadas às telas dos fluxos essenciais; pendências remanescentes registradas com justificativa.
8. Consentimento LGPD registrado no cadastro e canal de revogação/exclusão disponível e testado (RNF07).

**Riscos e dependências:**

- Obtenção de contas, chaves e domínio institucional (Brevo, FCM, Telegram, nuvem) — solicitar no início da sprint; adaptadores de desenvolvimento permanecem como fallback.
- Cota de 300 e-mails/dia do Brevo não cobre notificação massiva: manter central, push e Telegram como canais primários e e-mail restrito a fluxos críticos.
- Push web no iOS/iPadOS exige versão 16.4+ e aplicação adicionada à Tela de Início: documentar no onboarding e comunicar limitação.
- Validação jurídica/institucional da LGPD pode ter prazo externo ao time; entregar o mínimo exigido (consentimento, finalidade, exclusão) e registrar pendências.
- Agenda de docentes/coordenadores para o teste de usabilidade e para a auditoria de acessibilidade.

### Fase 2 — Piloto departamental (S3–S4)

**Objetivo:** operar o UniHub em um departamento piloto com o Copilot baseado em editais reais, relatórios homologados e infraestrutura observável e endurecida.

**Entregáveis por requisito:**

- Pipeline RAG de editais institucionais em PDF (parsing, vetorização e citação de fontes) integrado ao DeepSeek para o Copilot — RF28; RNF13; RN18; resposta com streaming em até 5 segundos e higienização de PII/CPF antes da API externa.
- Apoio ao docente para geração assistida de descrições e requisitos a partir de tópicos-chave — RF29.
- Relatórios analíticos avançados, com acessos, conversão e distribuição demográfica por curso e turno para o COPEX — RF23; matrizes de visualização homologadas com o COPEX antes da implementação.
- Redis para cache do motor de recomendação (e decisão registrada sobre sessão, mantendo o JWT quando não houver requisito que exija estado) — restrição técnica da §8.
- Observabilidade: p95 ≤ 3 segundos sob carga nominal (RNF03), índice de disponibilidade mensal de 99,0% (RNF05), métricas, logs e alertas.
- Hardening de segurança: revisão de RBAC, proteção contra abuso, cabeçalhos e segredos, dependências sem vulnerabilidades críticas (RNF06); homologação nas duas versões mais recentes de Chrome, Firefox, Edge e Safari (RNF10); ampliação da cobertura de testes (RNF11).

**Critérios de aceite:**

1. Copilot responde a perguntas sobre editais reais citando as fontes oficiais, declara limitação e encaminha para suporte humano quando necessário (RN18), com início de resposta em ≤ 5 segundos (RNF13).
2. Dados pessoais e CPF são removidos/anonimizados antes do tráfego para a API de inferência; teste automatizado comprova a higienização (RNF13).
3. Geração assistida de descrição/requisitos está disponível no painel do docente e reduz o esforço de cadastro (RF29).
4. Painel de relatórios entrega acessos, conversão e distribuição por curso e turno com definições validadas pelo COPEX (RF23).
5. p95 de carregamento das telas do MVP medido em ≤ 3 segundos sob carga nominal (RNF03) e disponibilidade mensal acompanhada com meta de 99,0% (RNF05).
6. Piloto do departamento operando com alunos e docentes reais, acompanhado pelo COPEX.

**Riscos e dependências:**

- Qualidade dos editais: PDFs heterogêneos ou digitalizados exigem OCR e curadoria; iniciar por um conjunto de editais-piloto e medir a qualidade das respostas.
- Custo e latência do LLM: aplicar cache, limites de uso e fallback para o fluxo sem IA.
- Alucinação e risco regulatório: manter RN18 como barreira, com citação de fontes e revisão humana das respostas do Copilot.
- Dependência de homologação das matrizes de relatórios pelo COPEX e de definição da taxa de conversão (§2.1).
- Redis exige decisão arquitetural registrada (ADR) para não conflitar com o JWT stateless.
- Carga nominal precisa ser definida para medição de p95 e disponibilidade.

### Fase 3 — Expansão multicampi (S5–S6, com continuidade em S7+)

**Objetivo:** tornar a plataforma configurável e isolada por campus, preparada para operar além do departamento piloto sem refatoração do núcleo.

**Entregáveis por requisito:**

- Catálogos configuráveis de cursos, áreas de interesse, habilidades e demais opções de perfil/vaga em tabelas de domínio, substituindo enums fixos — RNF12; impacto em RF02, RF06 e RF15.
- Capacidade multi-tenant lógica por campus/unidade, com isolamento de dados, permissões (RBAC) e relatórios escopados por campus — RNF12; RF23.
- Automações de governança: encerramento por prazo (RN05), revalidação após alteração (RN11/RN12), fluxos de homologação de oportunidades e de contas (RF21/RF22) e rotina de retenção/exclusão prevista na LGPD (RNF07).
- Migração de dados do piloto e plano de rollout institucional dos campi.

**Critérios de aceite:**

1. Cursos, áreas e demais catálogos podem ser incluídos/alterados sem deploy de código, com migração Flyway aplicada sobre os dados do piloto (RNF12).
2. Isolamento entre campi comprovado por testes: usuário de um campus não acessa vagas, inscrições, candidatos ou métricas de outro; RBAC revisado.
3. Relatórios e pendências do COPEX filtram por campus/unidade, mantendo a visão consolidada para a governança (RF21–RF23).
4. Automações de encerramento e revalidação operam sem intervenção manual e sem regressão das RN03–RN05 e RN11–RN12.
5. Regressão completa dos RF01–RF29 e verificação dos RNFs executada no ambiente de homologação antes de habilitar o próximo campus.
6. Primeiro campus adicional homologado ao final de S6; rollout dos demais campi planejado para S7+.

**Riscos e dependências:**

- Catálogo oficial de cursos/áreas por campus depende da fonte institucional; validar com a UNIT antes da migração.
- Migração de enums para tabelas com dados reais do piloto exige estratégia aditiva e testes de compatibilidade.
- Vazamento de dados entre campi é o risco mais crítico da fase: exigir testes de isolamento e revisão de segurança.
- Governança multicampi (quem homologa o quê) precisa de definição formal do COPEX.
- Custo de infraestrutura cresce com a expansão; revisar a faixa orçamentária estimada (R$ 430,00 a R$ 630,00 no primeiro mês) com a TI antes de S5.
- A Fase 3 pode ultrapassar S6; o plano admite continuidade em ciclos subsequentes sem alterar o escopo.

## 4. Planejamento sprint a sprint

| Sprint | Fase | Foco | RF/RN/RNF | Definição de pronto (DoD) |
|---|---|---|---|---|
| S1 | Fase 1 | Integrações reais de notificação | RF11, RF12, RF13, RF14; RN09, RN10; RNF04 | Envios reais de e-mail, push e Telegram em homologação; preferências respeitadas e central sempre registrada; vínculo/revogação do Telegram testado; alerta de publicação emitido em ≤ 1 h e aviso de proximidade de encerramento validado (RF14); runbook de chaves e cotas documentado. |
| S2 | Fase 1 | Deploy em nuvem, usabilidade, acessibilidade e LGPD | RNF01, RNF05 (base), RNF06, RNF07, RNF08; RNF11 | Produção publicada com HTTPS/TLS 1.3 e PostgreSQL 15; backup testado; CI/CD; teste de usabilidade com evidência de ≤ 5 min; correções WCAG 2.2 AA aplicadas; consentimento e revogação/exclusão LGPD ativos. |
| S3 | Fase 2 | Copilot com RAG e DeepSeek | RF28, RF29; RN18; RNF13 | Pipeline ingestão/vectorização de editais reais; respostas com fontes e fallback humano; streaming ≤ 5 s; PII/CPF higienizados com teste automatizado; geração assistida de descrição disponível; avaliação de qualidade documentada. |
| S4 | Fase 2 | Relatórios, Redis, observabilidade e hardening; início do piloto | RF23; RNF03, RNF05, RNF06, RNF10, RNF11 | Matrizes de relatórios homologadas pelo COPEX; Redis com ADR; p95 ≤ 3 s sob carga nominal; disponibilidade e alertas monitorados; matriz cross-browser; RBAC e testes revisados; piloto departamental em operação assistida. |
| S5 | Fase 3 | Catálogos configuráveis e base multi-tenant | RNF12; RF02, RF06, RF15, RF23 (impacto) | Catálogos em tabelas configuráveis com migração Flyway dos dados do piloto; API e formulários consumindo catálogo dinâmico; modelo de escopo por campus implantado e testado. |
| S6 | Fase 3 | Isolamento multicampi, automações de governança e homologação | RNF12; RF21–RF23; RN03–RN05, RN11–RN12; RNF07 | Testes de isolamento por campus; relatórios e pendências filtrados por campus; automações de encerramento/revalidação e rotina LGPD; regressão dos RF01–RF29; primeiro campus adicional homologado. |

**Marcos:**

- **M1 — fim de S2:** MVP operacional em produção, com notificações reais, acessibilidade e LGPD.
- **M2 — fim de S4:** piloto departamental com Copilot (RAG), relatórios homologados e observabilidade.
- **M3 — fim de S6:** capacidade multicampi validada em homologação, com plano de rollout para S7+.

## 5. Riscos transversais e dependências críticas

| Risco | Efeito | Mitigação | Fase |
|---|---|---|---|
| Contas e chaves de Brevo, FCM, Telegram, DeepSeek e domínio institucional | Bloqueiam integrações e notificações reais | Solicitar credenciais no início da fase; manter adaptadores de desenvolvimento; feature flags por ambiente | 1–2 |
| Cotas e limites gratuitos (Brevo 300 e-mails/dia; FCM; Telegram 30 mensagens/segundo; push iOS 16.4+) | Notificações incompletas ou atrasadas | Central, push e Telegram como canais primários; e-mail só em fluxos críticos; monitorar cotas e documentar limitações | 1 |
| PDFs de editais heterogêneos ou digitalizados | RAG impreciso e respostas incompletas | Curadoria de editais-piloto, OCR quando necessário e avaliação por amostra antes do piloto | 2 |
| Custo e latência do modelo de linguagem | Estouro do orçamento e experiência ruim | Cache, limites de uso, streaming e fallback sem IA | 2 |
| Dependência de homologações do COPEX (matrizes de relatórios, contas, vagas) | Atraso no piloto e na expansão | Reuniões de alinhamento e revisão quinzenal; validar relatórios antes de implementar | 1–3 |
| Janela acadêmica (provas e avaliações) reduz a capacidade do time | Sprints entregues parcialmente | Buffer por ciclo e priorização dos requisitos Essenciais | 1–3 |
| LGPD (consentimento, revogação e exclusão) com respaldo jurídico pendente | Risco institucional e jurídico | Entregar o mínimo do RNF07 e formalizar com a área responsável da UNIT | 1–3 |
| Migração de enums para catálogos com dados reais | Regressão e perda de dados | Migração aditiva via Flyway, backup e testes de compatibilidade | 3 |
| Isolamento multicampi mal implementado | Vazamento de dados entre campi | Testes automatizados de isolamento, revisão de RBAC e ambiente de homologação | 3 |
| Orçamento de infraestrutura estimado em R$ 430,00 a R$ 630,00 no primeiro mês | Custo cresce com IA e multicampi | Revisar orçamento com a TI ao fim das fases 1 e 2 | 2–3 |

## 6. Fora do roadmap

Permanecem fora do plano, por decisão explícita do levantamento (ver [requisitos](requisitos.md) §10): Ligas Acadêmicas; canal WhatsApp; integração direta ou autenticação federada com Magister/Júpiter; gamificação e emissão automatizada de certificados; comercialização da plataforma como SaaS para outras instituições.

O roadmap também não antecipa requisitos funcionais além dos RF01–RF29; as fases 1 a 3 endereçam integração, operação, qualidade, segurança e escalabilidade (RNFs e regras de negócio) necessárias para colocar o MVP em uso real.
