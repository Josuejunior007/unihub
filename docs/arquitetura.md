# Arquitetura — UniHub

## 1. Contexto

O UniHub é uma SPA + API REST para centralizar oportunidades acadêmicas da UNIT e recomendá-las por compatibilidade ponderada. O escopo do MVP cobre: autenticação por CPF, perfil dinâmico do aluno, motor de compatibilidade, ciclo de vida de oportunidades com homologação pelo COPEX, inscrições/cancelamentos, avaliação de candidatos, notificações multicanal (central, push web, e-mail, Telegram) e métricas institucionais. O assistente *UniHub Copilot* entra como adaptador plugável (stub no MVP).

```mermaid
flowchart LR
  SPA[React SPA\nVite + TS + Tailwind] -->|HTTPS + JWT| API[Spring Boot 3 API]
  API --> PG[(PostgreSQL 15)]
  API -. roadmap .-> RD[(Redis)]
  API --> PUSH[FCM]
  API --> MAIL[Brevo API]
  API --> TG[Telegram Bot API]
  API --> LLM[LLM API\nDeepSeek]
```

## 2. Backend (Java 21 · Spring Boot 3)

Pacote raiz `br.edu.unit.unihub`.

```
br.edu.unit.unihub
├── config        SecurityConfig, JwtProperties, AppProperties, WebConfig
├── security      JwtService, JwtAuthenticationFilter, UsuarioAutenticado
├── domain        entidades JPA + enums + repositórios? (enums ficam em domain/enums)
├── repository    interfaces Spring Data JPA
├── matching      CompatibilidadeService + records (motor puro, sem Spring)
├── service       regras de negócio (Auth, Perfil, Oportunidade, Inscricao, Copex, Notificacao, Metrica, Copilot, Token)
├── integration   portas e adaptadores externos (EmailSender, TelegramSender, PushSender, CopilotClient)
└── web           controllers REST, DTOs (records), GlobalExceptionHandler
```

Camadas: controller (DTO/HTTP) → service (transações/regras) → repository (JPA). O `matching` é um componente puro (sem dependências de framework) para ser testável isoladamente.

### Decisões principais

| # | Decisão | Justificativa |
|---|---|---|
| ADR-01 | Produção usa migração Flyway (`V1__schema.sql`) + `ddl-auto: validate`; dev/testes usam `create-drop` em H2 descartável | schema de produção versionado e validado; testes rápidos sem infraestrutura |
| ADR-02 | JWT HS256 stateless (8 h), sem sessão em Redis no MVP | simples; Redis entra quando houver revogação/blacklist |
| ADR-03 | Senhas com BCrypt(10); CPF normalizado (11 dígitos) e mascarado nos DTOs | RNF06/LGPD |
| ADR-04 | Compatibilidade calculada sob demanda (leitura), nunca persistida | garante RF04: recálculo automático ao alterar perfil ou vaga |
| ADR-05 | Notificações via portas (`EmailSender`, `PushSender`, `TelegramSender`) com adaptadores *dev* ativos por padrão | time roda sem chaves de terceiros; produção troca por bean condicional |
| ADR-06 | Copilot atrás de `CopilotClient` com dois adaptadores: `DeepSeekCopilotClient` (API DeepSeek, opt-in) e `StubCopilotClient` (padrão) | desbloqueia RF28/RF29 sem custo em dev/CI; RAG de editais entra no roadmap |
| ADR-07 | Versão homologada da vaga guardada como JSON (`versao_homologada`) | RN11/RN12 sem modelagem de versionamento completa |
| ADR-08 | H2 (modo PostgreSQL) nos testes/dev; Postgres 15 em produção | CI sem infraestrutura; mesma migração Flyway |

## 3. Segurança e acesso

- `POST /auth/registro` público; e-mail de confirmação com token aleatório (SHA-256 persistido, TTL 24 h).
- Login: CPF + senha; bloqueios de status (`PENDENTE_EMAIL`, `PENDENTE_APROVACAO`, `REJEITADO`, `INATIVO`) com códigos distintos.
- RBAC: `ALUNO` (perfil, inscrições), `PROFESSOR`/`CARREIRAS` (gestão das próprias vagas), `COPEX` (homologação, contas, métricas). Regras de posse verificadas no service (RN07/RN08).
- Mascaramento de CPF: `***.***.***-XX`. Nenhum token JWT contém CPF/e-mail.
- CORS restrito a `unihub.cors.origins` (dev: `http://localhost:5173`).
- Recuperação de senha: resposta genérica 202 (anti-enumeração), token single-use (TTL 30 min).

## 4. Motor de compatibilidade (RF04 · RN02 · RN15)

Pesos: Curso 30 · Habilidades 25 · Áreas 20 · Período 10 · Horários 10 · Experiências 5.

Um critério **só entra no denominador se exigido pela vaga**:

| Critério | Exigido quando | Pontos |
|---|---|---|
| CURSO | `cursosElegiveis` não vazio | 30 se o curso do aluno pertence ao conjunto; senão 0 |
| HABILIDADES | `habilidadesExigidas` não vazio | `25 × (|A∩R| / |R|)` |
| AREAS | `areasEixos` não vazio | 20 se houver interseção; senão 0 |
| PERIODO | `periodoMin`/`periodoMax` definidos (default 1–12) | 10 se dentro da faixa |
| HORARIOS | `horariosExigidos` não vazio | 10 se a disponibilidade do aluno **cobre todos** os slots |
| EXPERIENCIAS | `experienciasExigidas` não vazio | `5 × (|A∩R| / |R|)` |

```
compatibilidade = (pontos obtidos ÷ soma dos pesos exigidos) × 100
```

- Arredondamento: 1 casa decimal, `HALF_UP`.
- Faixas: `ALTA ≥ 80`, `MEDIA ≥ 60`, `BAIXA < 60`.
- `turno` **não pontua** (metadado de filtro) — conforme observação da Seção 3 do levantamento.
- A vaga exige ao menos um critério no cadastro (validação de entrada).
- O percentual nunca é eliminatório (RN02): a inscrição é sempre permitida em vaga aberta (RN01).
- O detalhe por critério (`criterios[]`) alimenta a tela de transparência (RNF09).

Exemplo do documento (82,5% com 2 de 4 habilidades e sem experiência) coberto por teste unitário.

## 5. Ciclo de vida da oportunidade

```mermaid
stateDiagram-v2
  [*] --> RASCUNHO: docente cria
  RASCUNHO --> EM_ANALISE: submeter
  EM_ANALISE --> PUBLICADA: COPEX aprova
  EM_ANALISE --> DEVOLVIDA: COPEX devolve (parecer)
  DEVOLVIDA --> RASCUNHO: edição
  RASCUNHO --> EM_ANALISE: reenviar
  PUBLICADA --> EM_ANALISE: edição (RN11; versão homologada segue visível — RN12)
  PUBLICADA --> ENCERRADA: autor encerra / prazo expira 23h59 (RN05)
  RASCUNHO --> [*]
```

- `CARREIRA` (Setor de Carreiras): nasce `PUBLICADA` (RN14), não aceita inscrição no UniHub e exibe orientações externas.
- Publicação dispara notificação central (obrigatória) + canais opt-in para alunos com compatibilidade ≥ 60% (RF11/RN15/RNF04).
- Job diário (`@Scheduled`) encerra vagas vencidas e notifica alunos compatíveis não inscritos (RF14).

## 6. Notificações

Portas em `integration`: `EmailSender`, `PushSender`, `TelegramSender`, com adaptadores padrão de desenvolvimento que registram a mensagem em log e na central (`notificacoes`). Produção: habilitar `BrevoEmailSender`, `FcmPushSender`, `TelegramBotSender` via propriedade (`unihub.notificacoes.provider=prod`) e chaves de ambiente. O histórico na central é sempre gravado (RN09). Preferências por canal + tipos de interesse (RF13). Telegram exige vínculo `/start` (RN10), revogável.

## 7. Dados e ambientes

| Ambiente | Banco | Como |
|---|---|---|
| dev/testes | H2 em memória (`MODE=PostgreSQL`), schema `create-drop` | `./mvnw spring-boot:run` (perfil `dev` com seed demo) |
| produção | PostgreSQL 15 + Flyway (`V1__schema.sql`) + `ddl-auto: validate` | `infra/docker-compose.yml` + perfil `prod` (`SPRING_PROFILES_ACTIVE=prod`) |

> A migração V1 é verificada no build: o teste `SchemaMigrationTest` aplica Flyway sobre H2 (modo PostgreSQL) e roda o `validate` do Hibernate contra o schema resultante. O job `backend-postgres` do CI repete a verificação contra um PostgreSQL 15 real.

Redis está previsto no documento para sessão/cache do motor de recomendação; no MVP o JWT é stateless e o cache é dispensável. O `docker-compose` já provisiona o serviço para a próxima fase.

## 8. Frontend

SPA React + TypeScript + Vite + Tailwind CSS (mobile first, a partir de 360 px), React Router, `fetch` wrapper com JWT em `localStorage` (mitigação XSS documentada; evolução para cookie httpOnly). Rotas protegidas por papel. Estrutura: `src/api` (cliente tipado), `src/auth` (contexto/sessão), `src/components` (UI), `src/pages` (Login, Cadastro, RecuperarSenha, Home, Buscar, Detalhe, Inscrições, Perfil, Notificações, PainelDocente, PainelCopex).

## 9. Qualidade e entrega

- Testes: unitários do motor de compatibilidade + integração (MockMvc/H2) dos fluxos essenciais.
- CI GitHub Actions: `mvn -B verify` e `npm ci && npm run build` em cada push/PR.
- Metodologia: ciclos quinzenais, backlog por RF/RN (ver `docs/roadmap.md`).

## 10. Riscos e próximos passos

1. Integrações reais (Brevo/FCM/Telegram/LLM) exigem credenciais e contas — contratos prontos, adaptadores pendentes.
2. RAG de editais (parsing/vectorização) é o maior esforço de IA; recomendado tratar como épico separado.
3. Escalabilidade mult icampi: catálogos (cursos/áreas) como enums precisam migrar para tabelas configuráveis.
4. LGPD: registrar consentimento explícito no cadastro e rotina de exclusão de dados (backlog jurídico).
