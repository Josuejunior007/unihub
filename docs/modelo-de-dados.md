# Modelo de dados — UniHub

Banco principal: **PostgreSQL 15** (dev/testes: H2 em modo PostgreSQL). Schema versionado por Flyway (`backend/src/main/resources/db/migration`). Nomes em `snake_case`; identificadores `uuid`; instantes em `timestamptz`.

## Diagrama

```mermaid
erDiagram
  USUARIOS ||--o| PERFIS_ALUNO : possui
  USUARIOS ||--o{ OPORTUNIDADES : cria
  USUARIOS ||--o{ INSCRICOES : realiza
  USUARIOS ||--o| PREFERENCIAS_NOTIFICACAO : configura
  USUARIOS ||--o{ NOTIFICACOES : recebe
  USUARIOS ||--o{ TOKENS_ACESSO : gera
  USUARIOS ||--o{ ACESSOS : registra
  OPORTUNIDADES ||--o{ INSCRICOES : recebe
```

## Tabelas

### `usuarios`
| Coluna | Tipo | Restrições |
|---|---|---|
| id | uuid | PK |
| cpf | varchar(11) | NOT NULL, UNIQUE (somente dígitos) |
| nome_completo | varchar(150) | NOT NULL |
| email | varchar(180) | NOT NULL, UNIQUE |
| senha_hash | varchar(100) | NOT NULL (BCrypt) |
| role | varchar(20) | NOT NULL (`Role`) |
| status | varchar(25) | NOT NULL (`StatusUsuario`) |
| email_confirmado | boolean | NOT NULL default false |
| criado_em / atualizado_em | timestamptz | NOT NULL |

### `perfis_aluno`
| Coluna | Tipo | Restrições |
|---|---|---|
| id | uuid | PK |
| usuario_id | uuid | NOT NULL, UNIQUE, FK → usuarios |
| curso | varchar(40) | NOT NULL (`Curso`) |
| periodo | int | NOT NULL, 1–12 |
| turno | varchar(10) | NOT NULL (`Turno`) |
| email_contato | varchar(180) | |
| atualizado_em | timestamptz | NOT NULL |

Coleções (PK composta `perfil_id + valor`): `perfil_habilidades`, `perfil_areas`, `perfil_horarios`, `perfil_experiencias` (o valor é o enum/string correspondente).

### `oportunidades`
| Coluna | Tipo | Restrições |
|---|---|---|
| id | uuid | PK |
| tipo | varchar(30) | NOT NULL (`TipoOportunidade`) |
| titulo | varchar(160) | NOT NULL |
| descricao | text | NOT NULL |
| periodo_min / periodo_max | int | nullable (critério exigido quando definidos) |
| vagas | int | NOT NULL, ≥ 1 |
| prazo_inscricao | date | NOT NULL |
| edital_url | varchar(500) | |
| orientacoes_candidatura_externa | text | obrigatório para `CARREIRA` |
| status | varchar(20) | NOT NULL (`StatusOportunidade`) |
| responsavel_id | uuid | NOT NULL, FK → usuarios |
| parecer_copex | text | parecer de devolução |
| versao_homologada | text | JSON da última versão aprovada (RN12) |
| criado_em / atualizado_em | timestamptz | NOT NULL |
| publicado_em / encerrado_em | timestamptz | |

Coleções: `oportunidade_cursos`, `oportunidade_habilidades`, `oportunidade_areas`, `oportunidade_horarios`, `oportunidade_experiencias`.

Índice: `(status, prazo_inscricao)` para listagens e job de encerramento.

### `inscricoes`
| Coluna | Tipo | Restrições |
|---|---|---|
| id | uuid | PK |
| oportunidade_id | uuid | NOT NULL, FK |
| aluno_id | uuid | NOT NULL, FK → usuarios |
| status | varchar(20) | NOT NULL (`StatusInscricao`) |
| justificativa_cancelamento | varchar(500) | |
| parecer_avaliacao | varchar(500) | |
| avaliador_id | uuid | FK → usuarios (nullable) |
| criado_em / atualizado_em | timestamptz | NOT NULL |
| cancelada_em / avaliada_em | timestamptz | |

Índice: `(aluno_id, oportunidade_id)`. A unicidade "uma inscrição ativa por vaga" (RN06) é garantida no service (canceladas permitem nova submissão).

### `notificacoes`
| Coluna | Tipo | Restrições |
|---|---|---|
| id | uuid | PK |
| usuario_id | uuid | NOT NULL, FK |
| titulo | varchar(160) | NOT NULL |
| mensagem | text | NOT NULL |
| link | varchar(300) | |
| canal | varchar(20) | NOT NULL (`CanalNotificacao`) |
| lida | boolean | NOT NULL default false |
| criada_em | timestamptz | NOT NULL |

Índice: `(usuario_id, criada_em desc)`.

### `preferencias_notificacao`
| Coluna | Tipo | Restrições |
|---|---|---|
| id | uuid | PK |
| usuario_id | uuid | NOT NULL, UNIQUE, FK |
| push / email / telegram | boolean | NOT NULL default true |
| telegram_chat_id | varchar(40) | |

Coleção `preferencia_tipos` (`preferencia_id`, `valor`): tipos de oportunidade de interesse.

### `tokens_acesso`
| Coluna | Tipo | Restrições |
|---|---|---|
| id | uuid | PK |
| usuario_id | uuid | NOT NULL, FK |
| tipo | varchar(30) | `CONFIRMACAO_EMAIL` / `RECUPERACAO_SENHA` |
| hash | varchar(64) | NOT NULL, UNIQUE (SHA-256 do token) |
| expira_em | timestamptz | NOT NULL |
| usado_em | timestamptz | |
| criado_em | timestamptz | NOT NULL |

### `acessos`
| Coluna | Tipo | Restrições |
|---|---|---|
| id | uuid | PK |
| usuario_id | uuid | NOT NULL, FK |
| em | timestamptz | NOT NULL (registro de login para RF23) |

## Regras de integridade relevantes

- CPF único na base inteira (RN16); validação de dígitos verificadores na entrada.
- Perfil 1:1 com usuário `ALUNO`.
- Inscrição exige vaga `PUBLICADA` e aluno `ATIVO` com perfil completo.
- Avaliação/parecer restritos ao autor da vaga (RN07/RN08).
- Exclusão/anonimização de dados prevista para LGPD (backlog; hoje `INATIVO` preserva histórico).
