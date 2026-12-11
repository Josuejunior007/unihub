# UniHub

Estudantes que atuaram no desenvolvimento:
- José Fellype Da Silva Gomes 
- José Rafael Do Nascimento Filho 
- Josué Severino Do Nascimento Junior 
- Lucas Emanuel Pereira Costa 
- Luiz Augusto Bezerra Filho

Professores que auxiliaram no desenvolvimento:
- Diogenes Carvalho Matias
- Jonathan da Silva Bandeira

Plataforma web da UNIT para **centralizar oportunidades acadêmicas** (iniciação científica, extensão, projeto integrado, monitoria e vagas de estágio/emprego do Setor de Carreiras) e **recomendar oportunidades por compatibilidade** com o perfil do estudante.

Implementação da fundação do sistema a partir do entregável de levantamento de requisitos: [`docs/requisitos.md`](docs/requisitos.md).

## Estado atual

| Módulo | Situação |
|---|---|
| API Spring Boot 3.5 · Java 21 | ✅ compila · 16 testes verdes (`mvn test`) |
| Autenticação por CPF + JWT, confirmação de e-mail e recuperação de senha | ✅ |
| Perfil dinâmico + motor de compatibilidade ponderado (30/25/20/10/10/5) | ✅ com testes do exemplo 82,5% |
| Ciclo da vaga: rascunho → análise → homologação COPEX, devolução e encerramento | ✅ |
| Inscrições, cancelamento com justificativa (≥ 15 caracteres) e avaliação | ✅ |
| Notificações central + push/e-mail/Telegram (adaptadores de desenvolvimento) | ✅ integrações reais na Fase 1 |
| Métricas do COPEX | ✅ |
| UniHub Copilot | ✅ API DeepSeek (`deepseek-flash`) automática quando há chave · stub como fallback |
| SPA React + TypeScript + Tailwind | ✅ build verificado · fluxos essenciais |
| Flyway + `ddl-auto: validate` (PostgreSQL 15) | ✅ validado por teste |
| Docker Compose + GitHub Actions | ✅ |

## Estrutura

```
backend/      API Spring Boot 3 (Java 21) — fonte da verdade: docs/api.md
frontend/     SPA React + Vite + TypeScript + Tailwind
docs/         requisitos, arquitetura, modelo de dados, contrato de API e roadmap
infra/        docker-compose (PostgreSQL 15 + Redis 7)
scripts/      utilitários de desenvolvimento
.github/      pipeline de CI
```

## Pré-requisitos

- **JDK 21** (o Maven não é obrigatório: use o wrapper `./mvnw` / `mvnw.cmd`).
- **Node.js 20+** e npm.
- **Docker** (opcional, apenas para PostgreSQL/Redis em produção ou validação local).

## Rodando o backend

```powershell
cd backend
.\mvnw.cmd spring-boot:run        # Windows
./mvnw spring-boot:run            # Linux/macOS
```

- API: <http://localhost:8081/api/v1>
- Health: <http://localhost:8081/actuator/health>
- H2 console (dev): <http://localhost:8081/h2-console> — JDBC `jdbc:h2:mem:unihub`, usuário `sa`, senha vazia.

> A porta padrão é **8081** para evitar conflito com serviços que já usam a 8080 (comum no Windows). Ajuste com `PORT` (backend) e `VITE_API_PROXY_TARGET` (frontend).

O perfil `dev` (padrão) cria dados de demonstração automaticamente.

### UniHub Copilot com IA (opcional)

O provedor é escolhido automaticamente: **se `DEEPSEEK_API_KEY` estiver definida, usa a IA**; sem chave, cai no adaptador determinístico (`stub`), que não faz chamadas externas. Para ligar a IA basta uma variável:

```powershell
$env:DEEPSEEK_API_KEY = "sk-..."     # https://platform.deepseek.com/api_keys
.\mvnw.cmd spring-boot:run
```

Para conferir o modo ativo: `GET http://localhost:8081/actuator/info` → `{"copilot":{"modo":"deepseek","modelo":"deepseek-flash"}}`.

- Modelo padrão `deepseek-flash`; ajuste com `DEEPSEEK_MODELO` (`deepseek-flash` ou `deepseek-v4-pro`).
- `UNIHUB_COPILOT_PROVEDOR` força o modo: `stub` (sempre determinístico) ou `deepseek` (exige a chave, falha na subida sem ela).
- A chave é lida só de ambiente e nunca é logada nem versionada. CPF, e-mail e telefone digitados no chat são mascarados antes do envio (RNF13).

### Contas demo (senha `UniHub@123`)

| Perfil | CPF | E-mail |
|---|---|---|
| Aluno | `111.444.777-35` | aluno@unit.br |
| Professor | `123.456.789-09` | prof@unit.br |
| COPEX | `987.654.321-00` | copex@unit.br |
| Setor de Carreiras | `555.666.777-20` | carreiras@unit.br |

## Rodando o frontend

```powershell
cd frontend
npm install
npm run dev
```

- SPA: <http://localhost:5173> (proxy `/api` → `http://localhost:8081`).

## Testes

```powershell
cd backend
.\mvnw.cmd test          # 16 testes: unidade do motor + integração (MockMvc/H2) + Flyway/validate

cd frontend
npm run build            # build de produção da SPA
```

## Produção (PostgreSQL)

```powershell
docker compose -f infra/docker-compose.yml up -d
$env:SPRING_PROFILES_ACTIVE = "prod"
$env:DATABASE_URL = "jdbc:postgresql://localhost:5432/unihub"
$env:DATABASE_USER = "unihub"
$env:DATABASE_PASSWORD = "unihub"
$env:UNIHUB_JWT_SECRET = "<segredo-forte-de-32+-caracteres>"
cd backend
.\mvnw.cmd spring-boot:run
```

Na primeira subida o Flyway aplica `backend/src/main/resources/db/migration/V1__schema.sql`; nas seguintes o Hibernate apenas valida o schema (`ddl-auto: validate`). Variáveis completas em [`.env.example`](.env.example).

## Documentação

- [Requisitos (transcrição do entregável)](docs/requisitos.md)
- [Arquitetura e decisões](docs/arquitetura.md)
- [Modelo de dados](docs/modelo-de-dados.md)
- [Contrato de API](docs/api.md)
- [Roadmap por fases e sprints](docs/roadmap.md)

## Decisões e limitações do MVP

- **Integrações externas** (Brevo, FCM, Telegram) usam adaptadores de desenvolvimento que registram em log e na central; os contratos estão definidos para plugar as chaves reais na Fase 1.
- **Redis** já provisionado no compose, mas o MVP usa JWT stateless; entra na Fase 2 (revogação/cache do motor).
- **Copilot** usa a API da DeepSeek (`deepseek-flash`) por padrão de configuração, com `CopilotClient` plugável: `UNIHUB_COPILOT_PROVEDOR=deepseek` (exige `DEEPSEEK_API_KEY`) ou `stub` para respostas determinísticas sem rede/custo. As respostas ficam restritas aos metadados oficiais da vaga (RN18) e CPF/e-mail/telefone são higienizados antes do envio (RNF13). RAG de editais em PDF segue na Fase 2.
- **Vaga em revalidação** (RN11/RN12): sai das listagens, mas o link direto continua exibindo a versão homologada. A listagem com a versão antiga está no backlog.
- **Segurança/LGPD**: senha BCrypt, CPF mascarado, JWT HS384 com expiração de 8 h, sem PII no token. Consentimento explícito e exclusão de dados ficam no backlog jurídico.
- **CPF obrigatório no login** (RF01), com validação dos dígitos verificadores e unicidade por conta (RN16).

## Fluxo de trabalho

1. `main` protegida; trabalhe em `feat/*` ou `fix/*` e abra PR.
2. O CI roda testes do backend, build do frontend e uma validação da API contra PostgreSQL 15 real.
3. Requisitos e contrato de API são as fontes da verdade: alterou comportamento, atualize `docs/api.md` no mesmo PR.
