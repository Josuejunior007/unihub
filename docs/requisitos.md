# Requisitos — UniHub

> Transcrição estruturada do entregável **UniHub — Levantamento de Requisitos** (UNIT), extraído para `.dsh-tmp/unihub_pdf.txt`.
> Documentos de implementação correlatos: [arquitetura](arquitetura.md), [API](api.md), [modelo de dados](modelo-de-dados.md) e [roadmap](roadmap.md).

## 1. Visão geral e proposta do produto

O UniHub é uma plataforma web (SPA + API REST) desenvolvida para centralizar a divulgação de oportunidades acadêmicas da UNIT e recomendar vagas de forma personalizada com base no perfil de cada estudante.

A proposta responde diretamente às três dores levantadas em entrevistas com o corpo discente:

| Dor levantada | Resposta do produto |
|---|---|
| Dispersão excessiva das informações | Centralização das oportunidades em um único catálogo com busca, filtros e detalhes padronizados (RF05, RF06, RF07). |
| Perda recorrente de prazos | Recomendações na área inicial, destaque de encerramento iminente, alertas proativos e avisos de proximidade de prazo (RF05, RF08, RF11, RF14). |
| Ausência de mecanismos automatizados de recomendação direcionada | Motor de compatibilidade calculado sobre o perfil do aluno e ordenação decrescente por aderência (RF04, RF05; §6). |

**Escopo de submissão e processo seletivo integrado:** Iniciação Científica, Projeto de Extensão, Projeto Integrado e Monitoria. As vagas originadas pelo Setor de Carreiras funcionam estritamente como canal de divulgação externa direcionada. As Ligas Acadêmicas permanecem fora do escopo da plataforma.

## 2. Atores e responsabilidades

| Ator / Papel | Responsabilidades |
|---|---|
| Aluno | Mantém o perfil dinâmico atualizado, explora oportunidades recomendadas e abertas, interage com o assistente inteligente (UniHub Copilot), realiza inscrições e gerencia suas candidaturas. |
| Professor / Coordenador | Elabora e submete vagas acadêmicas (com suporte de IA opcional), acompanha o ciclo de vida das publicações e avalia os candidatos inscritos. |
| Setor de Carreiras | Divulga oportunidades de estágio e emprego externas; não realiza gestão de inscrições nem processos seletivos dentro do sistema. |
| COPEX | Realiza a governança institucional: validação prévia de cadastros docentes/setoriais, homologação técnica e publicação de editais/vagas, além de acompanhamento analítico por relatórios. |
| Serviços Externos | Plataformas integradas de mensageria (Brevo para e-mail transacional, Telegram Bot API, Firebase Cloud Messaging) e modelo de linguagem para inteligência contextual. |

## 3. Escopo de oportunidades

| Tipo / Origem | Gestão no UniHub | Inscrição no UniHub |
|---|---|---|
| Iniciação Científica | Cadastro estruturado, homologação do COPEX, publicação e seleção de inscritos. | Sim |
| Projeto de Extensão | Cadastro estruturado, homologação do COPEX, publicação e seleção de inscritos. | Sim |
| Projeto Integrado | Cadastro estruturado, homologação do COPEX, publicação e seleção de inscritos. | Sim |
| Monitoria | Cadastro estruturado, homologação do COPEX, publicação e seleção de inscritos. | Sim |
| Vaga de Carreiras (estágio/emprego externa) | Cadastro pelo Setor de Carreiras com parâmetros de compatibilidade; publicação imediata, sem chancela do COPEX (RN14). | Não. Candidatura externa, com orientações exibidas na plataforma. |
| Liga Acadêmica | Fora do escopo do sistema. | Não |

## 4. Requisitos funcionais

A plataforma é composta por **29 requisitos funcionais (RF01 a RF29)**, categorizados por domínio de aplicação e classificados por nível de criticidade para o MVP: **Essencial** (18), **Importante** (10) e **Desejável** (1). A coluna *Origem* preserva o rastreamento do levantamento (Diagrama, Documentos, Entrevistas, Equipe, Roteiro, Proposta); trechos ilegíveis na extração do PDF são indicados com reticências e completados apenas quando o próprio documento os evidencia.

### 4.1 Acesso, perfil e match

| Código | Descrição | Prioridade | Origem |
|---|---|---|---|
| RF01 | Autenticar o usuário com CPF vinculado à conta e senha, direcionando-o à área específica do seu perfil. | Essencial | Diagrama, Equipe |
| RF02 | Solicitar ao aluno, no primeiro acesso, o preenchimento do perfil: curso, período, turno, habilidades, interesses, horários disponíveis, experiências prévias e e-mail de contato. | Essencial | Documentos, Roteiro; e-mail… |
| RF03 | Permitir que o aluno consulte e edite suas informações de perfil a qualquer momento. | Essencial | Documentos |
| RF04 | Calcular o índice de compatibilidade com base nos critérios estabelecidos no levantamento (ver §6), recalculando automaticamente quando houver alteração no perfil ou na vaga. | Essencial | Documentos, Equipe |
| RF26 | Permitir o autocadastro de usuários via CPF, nome completo, e-mail e senha (ativando o perfil Aluno imediatamente), exigindo confirmação de e-mail institucional e aprovação do COPEX para ativação de perfis de Professor/Coordenador e Setor de Carreiras. | Essencial | Equipe, Proposta |
| RF27 | Permitir a recuperação de acesso à conta por meio de link ou código temporário (OTP) enviado ao e-mail cadastrado. | Essencial | Equipe, Proposta |

### 4.2 Descoberta e inscrição

| Código | Descrição | Prioridade | Origem |
|---|---|---|---|
| RF05 | Exibir na tela inicial do aluno as vagas recomendadas, ordenadas de forma decrescente pelo índice de compatibilidade. | Essencial | Documentos, Entrevistas |
| RF06 | Disponibilizar busca por palavras-chave e filtros combinados de oportunidades publicadas por tipo, curso de destino e prazo limite. | Essencial | Entrevistas, Diagrama |
| RF07 | Exibir detalhes da oportunidade: tipo, descrição, docente/setor responsável, requisitos, número de vagas, prazo de vigência, edital anexo e compatibilidade calculada; para vagas de Carreiras, apresentar instrução de candidatura externa. | Essencial | Diagrama, Equipe |
| RF08 | Destacar na área inicial as oportunidades com encerramento de inscrições iminente. | Importante | Entrevistas |
| RF09 | Permitir a inscrição direta no UniHub, sem necessidade de anexar documentos externos, reaproveitando os dados dinâmicos do perfil do aluno. | Essencial | Documentos, Equipe |
| RF10 | Listar o histórico de inscrições do estudante com seus respectivos status: enviada, em análise, selecionado, não selecionado ou cancelada. | Importante | Diagrama, Equipe |
| RF24 | Permitir que o aluno cancele uma inscrição ativa dentro do prazo regulamentar, exigindo o preenchimento obrigatório de justificativa textual. | Essencial | Equipe |

### 4.3 Notificações

| Código | Descrição | Prioridade | Origem |
|---|---|---|---|
| RF11 | Emitir alerta proativo aos discentes que possuam compatibilidade calculada igual ou superior a 60% no momento da publicação de nova vaga. | Essencial | Documentos; percentual: Proposta |
| RF12 | Transmitir notificações através de canais push web, e-mail e Telegram, mantendo histórico centralizado no painel do usuário com link direto para a oportunidade. | Essencial | Equipe, Diagrama; Telegram: Proposta |
| RF13 | Disponibilizar preferências de notificação para o aluno: ativar/desativar push, e-mail e Telegram, vincular conta do Telegram via bot e selecionar tipos de oportunidade de interesse. | Importante | Roteiro, Diagrama, Equipe |
| RF14 | Notificar estudantes com compatibilidade apta (≥ 60%) e ainda não inscritos sobre a proximidade do encerramento de prazos. | Importante | Entrevistas |

### 4.4 Gestão de oportunidades e seleção

| Código | Descrição | Prioridade | Origem |
|---|---|---|---|
| RF15 | Permitir ao docente e coordenador o cadastro estruturado de oportunidades: tipo, título, descrição, requisitos (cursos, períodos, habilidades, áreas, horários, experiências), quantitativo de vagas, prazo e edital oficial. | Essencial | Documentos |
| RF16 | Permitir salvar rascunhos, pré-visualizar a exibição final e encaminhar a vaga acadêmica para homologação junto ao COPEX. | Importante | Diagrama |
| RF17 | Disponibilizar painel de gestão ao responsável listando suas oportunidades pelas fases: rascunho, em análise, devolvida, publicada ou encerrada. | Importante | Diagrama |
| RF18 | Permitir ao responsável a edição ou o encerramento antecipado de oportunidades de sua autoria. | Essencial | Diagrama |
| RF25 | Permitir ao Setor de Carreiras o cadastro de vagas de divulgação contendo os parâmetros de compatibilidade e orientações para candidatura externa. | Essencial | Equipe; requisitos: Proposta |
| RF19 | Apresentar ao responsável a listagem de discentes inscritos com nome, curso, período, percentual de compatibilidade e justificativas de eventuais cancelamentos. | Importante | Diagrama; justificativas: Proposta |
| RF20 | Permitir a visualização do perfil detalhado do candidato, registro formal do parecer de seleção e notificação automática do resultado ao aluno. | Importante | Diagrama; aviso: Proposta |

### 4.5 Validação e métricas

| Código | Descrição | Prioridade | Origem |
|---|---|---|---|
| RF21 | Disponibilizar ao COPEX painel de pendências unificado com a fila de aprovação de oportunidades acadêmicas e a fila de validação de contas institucionais. | Essencial | Diagrama, Equipe |
| RF22 | Permitir ao COPEX aprovar e publicar oportunidades (bem como aprovar perfis institucionais) ou devolvê-los com justificativa formal de ajuste. | Essencial | Diagrama; justificativa: Proposta |
| RF23 | Disponibilizar relatórios analíticos de engajamento ao COPEX: acessos, taxas de conversão de inscrições e distribuição demográfica de alcance por curso e turno. | Importante | Documentos, Diagrama |

### 4.6 Assistente de Inteligência Artificial (UniHub Copilot)

| Código | Descrição | Prioridade | Origem |
|---|---|---|---|
| RF28 | Fornecer assistente virtual inteligente contextual para esclarecer dúvidas de usabilidade do sistema, resumir editais anexos em PDF, interpretar requisitos e sugerir adequações no perfil do estudante para vagas específicas. | Importante | Equipe, Proposta |
| RF29 | Disponibilizar funcionalidade de apoio ao docente para geração assistida ou estruturação de descrições e requisitos de vagas a partir de tópicos-chave informados. | Desejável | Proposta |

## 5. Regras de negócio

| Código | Regra de negócio | Origem |
|---|---|---|
| RN01 | A ausência de compatibilidade total não impede a submissão de inscrição pelo aluno em vagas abertas. | Documentos |
| RN02 | O cálculo de match serve exclusivamente como instrumento de recomendação e triagem, nunca como critério eliminatório automatizado. | Documentos, Proposta |
| RN03 | Vagas acadêmicas submetidas só se tornam visíveis aos estudantes após homologação explícita do COPEX. | Diagrama |
| RN04 | Vagas devolvidas retornam ao status de rascunho com o parecer do COPEX e demandam nova submissão após edição. | Diagrama, Proposta |
| RN05 | O encerramento das inscrições ocorre automaticamente às 23h59 da data final estabelecida para a vaga. | Proposta |
| RN06 | O discente pode manter apenas uma inscrição ativa por oportunidade; caso cancele, é permitida nova submissão enquanto o prazo estiver vigente. | Proposta |
| RN07 | O gerenciamento, encerramento e consulta a inscritos são restritos exclusivamente ao usuário responsável pela criação da vaga. | Proposta |
| RN08 | O acesso aos dados e perfil dos candidatos é concedido apenas aos avaliadores vinculados diretamente àquela oportunidade específica. | Proposta |
| RN09 | As transmissões por push, e-mail e Telegram subordinam-se às preferências salvas do usuário; os registros na central do sistema são compulsórios. | Proposta |
| RN10 | O envio via Telegram requer vinculação ativa iniciada pelo próprio aluno via comando `/start` ao bot, podendo ser revogada a qualquer tempo. | Proposta |
| RN11 | Qualquer alteração estrutural em oportunidade já publicada remove sua visibilidade pública e demanda revalidação do COPEX. | Equipe |
| RN12 | Durante a tramitação da revisão de uma vaga alterada, a versão originalmente homologada permanece em exibição aos estudantes. | Proposta |
| RN13 | A solicitação de cancelamento de inscrição exige justificativa com no mínimo 15 caracteres e só é aceita antes da homologação do resultado. | Equipe; limite: Proposta |
| RN14 | Vagas institucionais do Setor de Carreiras são publicadas imediatamente, sem chancela do COPEX e sem captação de inscrições na plataforma. | Equipe |
| RN15 | O disparo proativo de novas oportunidades é restrito aos perfis discentes com índice de compatibilidade apurado igual ou superior a 60%. | Proposta |
| RN16 | Cada identificador individual (CPF) possui estritamente uma única conta cadastrada na base de dados. | Proposta |
| RN17 | Perfis de Professor/Coordenador e Setor de Carreiras exigem domínio de e-mail institucional confirmado e liberação manual pelo COPEX. | Equipe, Proposta |
| RN18 | O assistente virtual (UniHub Copilot) deve restringir respostas regulamentares aos editais e metadados oficiais, declarando limitações quando for exigido suporte humano. | Proposta |

## 6. Critérios de compatibilidade

O cálculo da compatibilidade entre o discente e a oportunidade é determinado pela correspondência com os requisitos exigidos no cadastro da vaga, ponderados segundo a tabela abaixo.

| Critério | Peso ponderado | Condição de correspondência |
|---|---:|---|
| Curso | 30 | O curso do aluno coincide com os cursos elegíveis da vaga |
| Habilidades | 25 | Proporção de habilidades atendidas pelo aluno em relação às solicitadas |
| Áreas de Interesse | 20 | Correspondência entre as áreas de interesse do aluno e os eixos da vaga |
| Período | 10 | O período letivo atual do discente está dentro da faixa aceita pela oportunidade |
| Horários | 10 | Disponibilidade de horários do aluno cobre integralmente a carga da vaga |
| Experiências | 5 | O aluno possui histórico de atuação prévia alinhado aos pré-requisitos |

**Fórmula de compatibilidade normalizada:**

```
Compatibilidade (%) = (Pontos Obtidos ÷ Soma dos Pesos dos Critérios Exigidos) × 100
```

**Classificação das faixas de aderência:**

| Faixa | Intervalo |
|---|---|
| Alta | compatibilidade igual ou superior a 80% |
| Média | compatibilidade igual ou superior a 60% e inferior a 80% |
| Baixa | compatibilidade inferior a 60% |

**Exemplo de cálculo:** uma vaga define os 6 critérios como requisitos obrigatórios (soma dos pesos = 100). O discente possui equivalência em curso (30), áreas (20), período (10) e horários (10); atende a 2 das 4 habilidades demandadas (50% de 25 = 12,5) e não possui experiência prévia (0). O cálculo resulta em `30 + 20 + 10 + 10 + 12,5 + 0 = 82,5%`, classificando a oportunidade na faixa **Alta**.

**Observações operacionais:**

- O turno do aluno não compõe a pontuação, atuando apenas como metadado de consulta e filtro.
- O peso atribuído ao critério Experiências (5 pontos) foi intencionalmente calibrado em nível reduzido para fomentar o ingresso de estudantes nos ciclos iniciais de formação acadêmica.

**Nota de implementação (alinhamento com o repositório):** o motor em `docs/arquitetura.md` §4 aplica a fórmula apenas sobre os critérios exigidos pela vaga, arredonda para uma casa decimal (`HALF_UP`) e mantém as faixas `ALTA ≥ 80`, `MEDIA ≥ 60`, `BAIXA < 60`; o exemplo de 82,5% está coberto por teste unitário.

## 7. Requisitos não funcionais

| Código | Categoria | Descrição do requisito |
|---|---|---|
| RNF01 | Usabilidade | Em testes controlados, docentes e coordenadores devem concluir o cadastro de uma nova vaga em no máximo 5 minutos. |
| RNF02 | Responsividade | Interfaces responsivas projetadas no paradigma Mobile First, com suporte fluido a partir de resoluções de 360 px de largura. |
| RNF03 | Desempenho | O percentil 95 (p95) de tempo de resposta para carregamento das telas do MVP não deve ultrapassar 3 segundos sob carga nominal. |
| RNF04 | Notificação | Alertas de novas publicações devem ser emitidos em até 1 hora; os e-mails devem respeitar a cota diária do plano gratuito do Brevo. |
| RNF05 | Disponibilidade | O índice de disponibilidade do ambiente de homologação e produção deve manter-se em 99,0% ao longo de cada ciclo mensal. |
| RNF06 | Segurança | Comunicação integral sob HTTPS/TLS 1.3, controle de acesso baseado em papéis (RBAC), hash seguro de senhas e mascaramento de CPF. |
| RNF07 | Privacidade | Conformidade integral com a LGPD (Lei 13.709/2018): consentimento explícito, finalidade estrita, minimização e canal para revogação/exclusão. |
| RNF08 | Acessibilidade | Conformidade visual, semântica e funcional com as diretrizes internacionais WCAG 2.2 no nível AA. |
| RNF09 | Transparência | A tela de detalhes da vaga deve decompor visualmente as variáveis que formaram a pontuação final de compatibilidade. |
| RNF10 | Compatibilidade | Homologação estrita com as duas versões mais recentes dos navegadores Google Chrome, Mozilla Firefox, Microsoft Edge e Safari. |
| RNF11 | Qualidade | Cobertura sistemática por testes unitários e de integração no backend, além de validações de usabilidade com amostragem discente/docente. |
| RNF12 | Escalabilidade | Arquitetura modular dimensionada para expansão contínua do piloto departamental para todos os campi sem refatoração de código-base. |
| RNF13 | Inteligência Artificial | O Copilot deve iniciar a resposta (streaming) em até 5 segundos e garantir a higienização de PII/CPF antes do tráfego à API externa de inferência. |

## 8. Stack e restrições técnicas

| Componente | Especificação adotada |
|---|---|
| Front-end | Aplicação Web SPA desenvolvida em React.js com TailwindCSS e componentes acessíveis. |
| Back-end | Serviços em Java utilizando ecossistema Spring Boot 3, Spring Security e persistência com Hibernate/JPA. |
| Login e acesso | Autocadastro com validação por CPF, e-mail e senha no MVP. Perfis docentes e de setor exigem e-mail corporativo e validação do COPEX. |
| Banco de dados | PostgreSQL 15 como banco relacional principal; Redis reservado para controle de sessões e cache do motor de recomendação. |
| Notificações | Push Web nativo via Firebase Cloud Messaging (FCM); e-mails transacionais via API do Brevo; bot interativo via Telegram Bot API. |
| Inteligência Artificial | Integração com modelos via API (ex.: Gemini Flash) utilizando pipeline RAG com parsing e vetorização de editais institucionais em PDF. |
| Ferramentas de engenharia | Controle de versão no GitHub com GitHub Actions (CI/CD) e prototipagem no Figma. |
| Gestão do projeto | Metodologia ágil híbrida (Scrum/Kanban) em ciclos quinzenais; implantação inicial direcionada a um departamento piloto. |
| Orçamento estimado | Alocação inicial de R$ 430,00 a R$ 630,00 no primeiro mês de validação (infraestrutura em nuvem na AWS ou Google Cloud). |

### 8.1 Diretrizes de sustentabilidade de infraestrutura

- O Firebase Cloud Messaging e a Telegram Bot API fornecem cotas gratuitas robustas (30 mensagens/segundo no Telegram), absorvendo o volume de alertas sem custos adicionais.
- O provedor Brevo substitui integralmente a integração original do SendGrid, oferecendo 300 e-mails/dia no nível gratuito, dimensionados exclusivamente para validação institucional de cadastros e recuperação de senha.
- O suporte a Push Web no ecossistema iOS/iPadOS restringe-se a dispositivos atualizados com versão 16.4 ou superior e que tenham adicionado a aplicação web à Tela de Início.

## 9. Matriz de rastreabilidade

O levantamento referencia 23 telas (T01 a T23), cujos códigos não são discriminados individualmente no PDF.

| Caso de uso | Telas vinculadas | Requisitos funcionais |
|---|---|---|
| UC01 Fazer login e recuperar senha | T01, T21 | RF01, RF27 |
| UC02 Realizar autocadastro e validar perfil institucional | T22, T23 | RF26 |
| UC03 Manter perfil dinâmico | T02, T09 | RF02, RF03 |
| UC04 Ver oportunidades recomendadas | T03 | RF05, RF08 |
| UC05 Buscar e filtrar oportunidades | T04 | RF06 |
| UC06 Ver detalhes da oportunidade | T05 | RF07 |
| UC07 Inscrever-se na oportunidade | T06 | RF09 |
| UC08 Acompanhar inscrições | T07 | RF10 |
| UC09 Configurar notificações | T10 | RF13 |
| UC10 Cadastrar oportunidade (com apoio opcional de IA) | T12, T13 | RF15, RF16, RF29 |
| UC11 Editar ou encerrar oportunidade | T11, T12, T14 | RF17, RF18 |
| UC12 Avaliar inscritos | T15, T16 | RF19, RF20 |
| UC13 Validar contas institucionais e publicar oportunidades | T17, T18 | RF21, RF22 |
| UC14 Consultar métricas e relatórios | T19 | RF23 |
| UC15 Calcular compatibilidade | T03, T05, T15 | RF04 |
| UC16 Notificar alunos compatíveis | T08 | RF11, RF12, RF14 |
| UC17 Cancelar inscrição | T07, T20 | RF24 |
| UC18 Divulgar vaga de carreira | T12, T13 | RF25 |
| UC19 Consultar Assistente de IA (UniHub Copilot) | T03, T05, T09 | RF28 |

## 10. Fora de escopo do MVP e premissas consolidadas

### 10.1 Itens explicitamente fora do escopo do MVP

- Ligas Acadêmicas (excluídas do escopo do sistema).
- Canal de mensageria via WhatsApp (substituído por Telegram e Push Web para mitigação de custos e viabilidade de API aberta).
- Integração direta e autenticação federada com sistemas legados (Magister/Júpiter); o login via Magister permanece como evolução desejável para versões futuras.
- Mecânicas de gamificação e emissão automatizada de certificados de aproveitamento de horas.
- Comercialização da plataforma como solução de Software como Serviço (SaaS) para outras instituições de ensino superior.

### 10.2 Premissas de validação técnica e institucional consolidadas

- **Validação do canal Telegram:** as pesquisas com os estudantes apontaram receptividade e preferência clara pelo Telegram para o recebimento de oportunidades acadêmicas, garantindo o desacoplamento das mensagens acadêmicas das conversas pessoais do WhatsApp.
- **Ciclo de vida e governança de acessos:** implantação do fluxo de autocadastro com liberação imediata para estudantes e triagem de segurança em duas etapas (e-mail corporativo somado à homologação ativa do COPEX) para perfis com privilégios de cadastro de vagas.
- **Posicionamento funcional da Inteligência Artificial:** o UniHub Copilot foi estruturado estritamente para suporte resolutivo, processamento textual de editais longos e geração assistida de conteúdo, atuando sob salvaguardas de conformidade com os documentos regulatórios.
- **Próximos passos operacionais:** condução de reuniões de alinhamento com representantes do COPEX, docentes e Setor de Carreiras para homologação das matrizes de visualização de relatórios antes do início da fase piloto departamental.

## Nota de rodapé

> Transcrição do entregável UniHub — Levantamento de Requisitos; o PDF original prevalece em caso de dúvida.
