# Contrato de API — UniHub v1

> Fonte da verdade para o backend (`backend/`) e o frontend (`frontend/`).
> Base URL local: `http://localhost:8081/api/v1` · Frontend em dev usa proxy `/api` → `http://localhost:8081`.

## Convenções

- JSON UTF-8, campos em `camelCase`.
- Datas puras (`prazoInscricao`) em `YYYY-MM-DD`; instantes (timestamps) em ISO-8601 UTC (`2026-12-20T18:30:00Z`).
- Identificadores são UUID em string.
- Autenticação: header `Authorization: Bearer <jwt>` (exceto endpoints marcados **público**).
- Paginação: `?page=0&size=20` → `{ "content": [], "page": 0, "size": 20, "totalElements": 0, "totalPages": 0 }`.
- Erros seguem o formato abaixo; `codigo` é estável para o frontend tratar:

```json
{
  "status": 409,
  "codigo": "INSCRICAO_DUPLICADA",
  "mensagem": "Você já possui uma inscrição ativa nesta oportunidade.",
  "detalhes": []
}
```

Códigos de erro previstos: `VALIDACAO`, `NAO_AUTENTICADO`, `SEM_PERMISSAO`, `NAO_ENCONTRADO`, `CONFLITO`, `REGRA_NEGOCIO`, `EMAIL_NAO_CONFIRMADO`, `AGUARDANDO_APROVACAO`, `CONTA_INATIVA`, `PERFIL_INCOMPLETO`, `PRAZO_ENCERRADO`, `INSCRICAO_DUPLICADA`, `JA_AVALIADA`, `ESTADO_INVALIDO`.

Papéis: `ALUNO`, `PROFESSOR`, `COPEX`, `CARREIRAS`. Endpoints administrativos exigem `COPEX`; gestão de vaga exige ser o autor (`PROFESSOR` ou `CARREIRAS`).

---

## Enums

| Enum | Valores |
|---|---|
| `Role` | `ALUNO`, `PROFESSOR`, `COPEX`, `CARREIRAS` |
| `StatusUsuario` | `PENDENTE_EMAIL`, `PENDENTE_APROVACAO`, `ATIVO`, `REJEITADO`, `INATIVO` |
| `TipoOportunidade` | `INICIACAO_CIENTIFICA`, `PROJETO_EXTENSAO`, `PROJETO_INTEGRADO`, `MONITORIA`, `CARREIRA` |
| `StatusOportunidade` | `RASCUNHO`, `EM_ANALISE`, `DEVOLVIDA`, `PUBLICADA`, `ENCERRADA` |
| `StatusInscricao` | `ENVIADA`, `EM_ANALISE`, `SELECIONADO`, `NAO_SELECIONADO`, `CANCELADA` |
| `Turno` | `MANHA`, `TARDE`, `NOITE`, `INTEGRAL` |
| `Curso` | `ENGENHARIA_COMPUTACAO`, `CIENCIA_COMPUTACAO`, `SISTEMAS_INFORMACAO`, `ENGENHARIA_CIVIL`, `ENGENHARIA_PRODUCAO`, `ADMINISTRACAO`, `CIENCIAS_CONTABEIS`, `DIREITO`, `MEDICINA`, `ENFERMAGEM`, `FISIOTERAPIA`, `PSICOLOGIA`, `ARQUITETURA_URBANISMO`, `DESIGN`, `PUBLICIDADE_PROPAGANDA`, `PEDAGOGIA`, `EDUCACAO_FISICA`, `BIOMEDICINA`, `FARMACIA`, `OUTRO` |
| `AreaInteresse` | `TECNOLOGIA`, `SAUDE`, `ENGENHARIA`, `GESTAO`, `EDUCACAO`, `ARTES_DESIGN`, `JURIDICA`, `CIENCIAS_SOCIAIS`, `CIENCIAS_BIOLOGICAS`, `OUTRA` |
| `Experiencia` | `INICIACAO_CIENTIFICA`, `PROJETO_EXTENSAO`, `MONITORIA`, `ESTAGIO`, `EMPRESA_JUNIOR`, `VOLUNTARIADO`, `PUBLICACAO_CIENTIFICA`, `OUTRA` |
| `SlotHorario` | `SEG_MANHA` … `SAB_NOITE` (dia × período: `SEG|TER|QUA|QUI|SEX|SAB` × `MANHA|TARDE|NOITE`) |
| `CanalNotificacao` | `CENTRAL`, `PUSH`, `EMAIL`, `TELEGRAM` |
| `FaixaCompatibilidade` | `ALTA`, `MEDIA`, `BAIXA` |

---

## Catálogos

### `GET /catalogos` — público

Retorna listas `{ valor, rotulo }` para montar selects no frontend (evita duplicar enums).

```json
{
  "cursos": [{ "valor": "ENGENHARIA_COMPUTACAO", "rotulo": "Engenharia da Computação" }],
  "areasInteresse": [{ "valor": "TECNOLOGIA", "rotulo": "Tecnologia" }],
  "experiencias": [{ "valor": "MONITORIA", "rotulo": "Monitoria" }],
  "slotsHorario": [{ "valor": "SEG_NOITE", "rotulo": "Segunda · Noite" }],
  "turnos": [{ "valor": "NOITE", "rotulo": "Noite" }],
  "tiposOportunidade": [{ "valor": "MONITORIA", "rotulo": "Monitoria" }]
}
```

---

## Autenticação

### `POST /auth/registro` — público

```json
{ "cpf": "123.456.789-09", "nomeCompleto": "Maria Souza", "email": "maria@unit.br", "senha": "Senha@123", "role": "ALUNO" }
```

Resposta `201`:

```json
{
  "usuario": { "id": "…", "nomeCompleto": "Maria Souza", "email": "maria@unit.br", "cpfMascarado": "***.***.***-09", "role": "ALUNO", "status": "PENDENTE_EMAIL", "emailConfirmado": false, "criadoEm": "2026-12-04T16:00:00Z" },
  "mensagem": "Cadastro criado. Confirme seu e-mail para ativar a conta."
}
```

Regras: CPF válido e único (440/422); senha ≥ 8 caracteres; `role` padrão `ALUNO`. `PROFESSOR`/`CARREIRAS` exigem e-mail de domínio institucional (config `unihub.institucional.dominios`) e ficam `PENDENTE_APROVACAO` após confirmar e-mail. Envia e-mail de confirmação.

### `POST /auth/login` — público

```json
{ "cpf": "123.456.789-09", "senha": "Senha@123" }
```

`200`:

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9…",
  "expiraEm": "2026-12-05T00:00:00Z",
  "usuario": { "id": "…", "nomeCompleto": "Maria Souza", "email": "maria@unit.br", "cpfMascarado": "***.***.***-09", "role": "ALUNO", "status": "ATIVO", "emailConfirmado": true, "criadoEm": "…" }
}
```

Erros: `401` credenciais inválidas (`NAO_AUTENTICADO`); `403` com `EMAIL_NAO_CONFIRMADO`, `AGUARDANDO_APROVACAO` ou `CONTA_INATIVA`.

### `GET /auth/me` — autenticado

`200`:

```json
{
  "usuario": { "id": "…", "nomeCompleto": "…", "email": "…", "cpfMascarado": "***.***.***-09", "role": "ALUNO", "status": "ATIVO", "emailConfirmado": true, "criadoEm": "…" },
  "perfil": { "id": "…", "curso": "ENGENHARIA_COMPUTACAO", "periodo": 4, "turno": "NOITE", "habilidades": ["JAVA"], "areasInteresse": ["TECNOLOGIA"], "horariosDisponiveis": ["SEG_NOITE"], "experiencias": ["MONITORIA"], "emailContato": "maria@unit.br", "atualizadoEm": "…" }
}
```

`perfil` é `null` se o aluno ainda não preencheu o perfil dinâmico.

### `POST /auth/confirmar-email` — público

```json
{ "token": "abc123…" }
```

`204`. Ativa `ALUNO` (→ `ATIVO`) ou leva `PROFESSOR`/`CARREIRAS` a `PENDENTE_APROVACAO`.

### `POST /auth/recuperar-senha` — público

```json
{ "email": "maria@unit.br" }
```

`202` `{ "mensagem": "Se o e-mail existir, enviaremos instruções." }` (sem enumeração de usuários).

### `POST /auth/redefinir-senha` — público

```json
{ "token": "abc123…", "novaSenha": "NovaSenha@123" }
```

`204`.

---

## Perfil do usuário

### `GET /perfil` — autenticado (ALUNO)

`200` com o objeto `perfil` acima; `404` se não existir.

### `PUT /perfil` — ALUNO

```json
{
  "curso": "ENGENHARIA_COMPUTACAO",
  "periodo": 4,
  "turno": "NOITE",
  "habilidades": ["JAVA", "SQL"],
  "areasInteresse": ["TECNOLOGIA"],
  "horariosDisponiveis": ["SEG_NOITE", "QUA_NOITE"],
  "experiencias": ["MONITORIA"],
  "emailContato": "maria@unit.br"
}
```

`200` com o perfil salvo (upsert). Mudanças disparam recálculo de compatibilidade **on read** (ver arquitetura).

### `PUT /usuarios/me` — autenticado

```json
{ "nomeCompleto": "Maria Souza Lima", "emailContato": "maria2@unit.br" }
```

### `PUT /usuarios/me/senha` — autenticado

```json
{ "senhaAtual": "Senha@123", "novaSenha": "NovaSenha@456" }
```

---

## Oportunidades

### `GET /oportunidades` — autenticado

Query: `tipo`, `curso`, `q` (palavra-chave em título/descrição), `prazoAte` (YYYY-MM-DD), `page`, `size`.

Retorna apenas `PUBLICADA` (ou a versão homologada de vagas em revalidação). Itens:

```json
{
  "id": "…", "tipo": "MONITORIA", "titulo": "Monitoria de Algoritmos",
  "responsavelNome": "Prof. João", "cursosElegiveis": ["ENGENHARIA_COMPUTACAO"],
  "prazoInscricao": "2026-12-20", "vagas": 3, "status": "PUBLICADA",
  "inscricaoAberta": true, "encerramentoIminente": true,
  "compatibilidade": { "percentual": 82.5, "faixa": "ALTA" }
}
```

`compatibilidade` é `null` para não-alunos ou aluno sem perfil.

### `GET /oportunidades/recomendadas` — ALUNO

Query: `limite` (padrão 20). Mesmos itens de `GET /oportunidades`, ordenados por `compatibilidade.percentual` desc; apenas `compatibilidade ≥ 0` (todas) e `inscricaoAberta`.

### `GET /oportunidades/{id}` — autenticado

```json
{
  "id": "…", "tipo": "MONITORIA", "titulo": "…", "descricao": "…",
  "responsavelNome": "Prof. João", "vagas": 3, "prazoInscricao": "2026-12-20",
  "editalUrl": "https://…/edital.pdf", "orientacoesCandidaturaExterna": null,
  "status": "PUBLICADA", "inscricaoAberta": true, "encerramentoIminente": true,
  "requisitos": {
    "cursosElegiveis": ["ENGENHARIA_COMPUTACAO"],
    "habilidadesExigidas": ["JAVA", "ALGORITMOS"],
    "areasEixos": ["TECNOLOGIA"],
    "periodoMin": 2, "periodoMax": 6,
    "horariosExigidos": ["SEG_NOITE"],
    "experienciasExigidas": []
  },
  "compatibilidade": {
    "percentual": 82.5, "faixa": "ALTA",
    "criterios": [
      { "criterio": "CURSO", "exigido": true, "pesoMaximo": 30, "pontosObtidos": 30, "atendido": true, "detalhe": "Curso compatível" },
      { "criterio": "HABILIDADES", "exigido": true, "pesoMaximo": 25, "pontosObtidos": 25, "atendido": true, "detalhe": "2 de 2 habilidades atendidas" }
    ]
  },
  "jaInscrito": false, "inscricaoId": null
}
```

Notas: para `CARREIRA`, `requisitos` traz os parâmetros de compatibilidade exigidos pelo RF25 (ao menos um critério); a candidatura é externa (`orientacoesCandidaturaExterna`). `jaInscrito`/`inscricaoId` só para `ALUNO`. Para o autor, o endpoint retorna também `parecerCopex` e `versaoHomologada: true|false`.

### Gestão (autor)

- `GET /oportunidades/minhas` → lista de resumos (todos os status, inclusive rascunhos).
- `POST /oportunidades` → `201` com detalhe. Body:

```json
{
  "tipo": "MONITORIA", "titulo": "Monitoria de Algoritmos", "descricao": "…",
  "requisitos": { "cursosElegiveis": ["ENGENHARIA_COMPUTACAO"], "habilidadesExigidas": ["JAVA"], "areasEixos": ["TECNOLOGIA"], "periodoMin": 2, "periodoMax": 6, "horariosExigidos": ["SEG_NOITE"], "experienciasExigidas": [] },
  "vagas": 3, "prazoInscricao": "2026-12-20", "editalUrl": "https://…/edital.pdf",
  "orientacoesCandidaturaExterna": null
}
```

Validação: ao menos um critério de requisitos configurado; `vagas ≥ 1`; prazo futuro; `CARREIRA` exige `orientacoesCandidaturaExterna` e é publicada imediatamente (RN14). Demais nascem `RASCUNHO`.

- `PUT /oportunidades/{id}` → autor; `RASCUNHO`/`DEVOLVIDA` editam direto; `PUBLICADA` gera revisão (`EM_ANALISE`, versão homologada segue visível — RN11/RN12); `EM_ANALISE`/`ENCERRADA` → `409 ESTADO_INVALIDO`.
- `POST /oportunidades/{id}/submeter` → autor; `RASCUNHO`/`DEVOLVIDA` → `EM_ANALISE`.
- `POST /oportunidades/{id}/encerrar` → autor; encerra antecipadamente (`ENCERRADA`).
- `GET /oportunidades/{id}/inscritos` → autor; lista `CandidatoInscricao`:

```json
{
  "inscricaoId": "…", "status": "ENVIADA", "criadaEm": "…",
  "aluno": { "id": "…", "nome": "Maria Souza", "curso": "ENGENHARIA_COMPUTACAO", "periodo": 4, "turno": "NOITE", "email": "maria@unit.br" },
  "compatibilidade": { "percentual": 82.5, "faixa": "ALTA" },
  "justificativaCancelamento": null
}
```

- `POST /oportunidades/{id}/inscricoes` → ALUNO; cria inscrição (`201`, `InscricaoResumo`). Exige perfil preenchido (`422 PERFIL_INCOMPLETO`), vaga aberta (`409 PRAZO_ENCERRADO`), sem inscrição ativa (`409 INSCRICAO_DUPLICADA`).

---

## Inscrições do aluno

### `GET /inscricoes/minhas` — ALUNO

```json
[
  { "id": "…", "oportunidadeId": "…", "oportunidadeTitulo": "Monitoria de Algoritmos", "tipo": "MONITORIA", "status": "ENVIADA", "criadaEm": "…", "atualizadaEm": "…", "justificativaCancelamento": null, "parecer": null }
]
```

### `POST /inscricoes/{id}/cancelar` — ALUNO (dono)

```json
{ "justificativa": "Conflito de horário com a disciplina." }
```

`200` com `InscricaoResumo`. Regras: justificativa ≥ 15 caracteres (RN13), apenas antes da homologação do resultado, inscrição ativa.

### `POST /inscricoes/{id}/avaliar` — autor da vaga

```json
{ "status": "SELECIONADO", "parecer": "Desempenho consistente nas etapas." }
```

`200` com `InscricaoResumo`. `status` ∈ `EM_ANALISE|SELECIONADO|NAO_SELECIONADO`. Gera notificação automática ao aluno (RF20).

---

## COPEX

### `GET /copex/pendencias` — COPEX

```json
{ "oportunidades": [ /* resumos EM_ANALISE */ ], "contas": [ /* usuários PENDENTE_APROVACAO */ ] }
```

### `POST /copex/oportunidades/{id}/aprovar` — COPEX

`200` com detalhe; publica (RN03), captura versão homologada e dispara notificações aos alunos com compatibilidade ≥ 60% (RF11/RN15).

### `POST /copex/oportunidades/{id}/devolver` — COPEX

```json
{ "justificativa": "Ajustar o prazo de inscrições e o quantitativo de vagas." }
```

`200`; status `DEVOLVIDA` com parecer (RN04).

### `POST /copex/contas/{id}/aprovar` / `POST /copex/contas/{id}/rejeitar` — COPEX

`rejeitar` aceita `{ "justificativa": "…" }`. Retornam `Usuario`.

### `GET /copex/metricas` — COPEX

```json
{
  "totalAlunosAtivos": 120, "totalVagasPublicadas": 15, "totalInscricoes": 87,
  "totalCancelamentos": 5, "totalAcessos": 430, "taxaConversaoPercentual": 72.5,
  "inscricoesPorTipo": { "MONITORIA": 30 },
  "distribuicaoPorCurso": [{ "chave": "ENGENHARIA_COMPUTACAO", "total": 40 }],
  "distribuicaoPorTurno": [{ "chave": "NOITE", "total": 60 }],
  "distribuicaoCompatibilidade": [{ "faixa": "ALTA", "total": 20 }]
}
```

`taxaConversaoPercentual = totalInscricoes ÷ totalAlunosAtivos × 100` (premissa documentada).

---

## Notificações

### `GET /notificacoes?page=0&size=20` — autenticado

Página de `Notificacao`:

```json
{ "id": "…", "titulo": "Nova monitoria compatível com você", "mensagem": "…", "link": "/oportunidades/…", "canal": "CENTRAL", "lida": false, "criadaEm": "…" }
```

### `POST /notificacoes/{id}/ler` — dono · `204`

### `GET /notificacoes/nao-lidas/contagem` — autenticado · `{ "total": 3 }`

### `GET /notificacoes/preferencias` / `PUT /notificacoes/preferencias`

```json
{ "push": true, "email": true, "telegram": false, "tiposInteresse": ["MONITORIA"], "telegramVinculado": false }
```

### `POST /notificacoes/telegram/vincular` — `{ "chatId": "123456" }` · `200` `TelegramStatus`

### `DELETE /notificacoes/telegram/vinculo` · `204`

### `GET /notificacoes/telegram/status` · `{ "vinculado": true, "chatIdMascarado": "***1234" }`

> Em ambiente de desenvolvimento os envios reais são substituídos por adaptadores que registram em log/central (`UNIHUB_EMAIL_PROVIDER=dev`).

---

## UniHub Copilot (IA)

### `POST /copilot/mensagens` — autenticado

```json
{ "mensagem": "Quais são os pré-requisitos desta vaga?", "oportunidadeId": "…" }
```

```json
{ "resposta": "…", "fontes": ["Edital oficial"], "requerHumano": false }
```

### `POST /oportunidades/assistente-descricao` — PROFESSOR/CARREIRAS/COPEX

```json
{ "topicos": "monitoria de algoritmos, java, segunda à noite" }
```

```json
{ "descricaoSugerida": "…", "requisitosSugeridos": { "habilidades": ["JAVA"], "areasEixos": ["TECNOLOGIA"] } }
```

> O adaptador é plugável por `UNIHUB_COPILOT_PROVEDOR`: `stub` (padrão, determinístico e sem chamadas externas) ou `deepseek` (respostas geradas pela API da DeepSeek e restritas aos metadados da vaga — RN18; exige `DEEPSEEK_API_KEY`). CPF/e-mail/telefone são mascarados antes do envio à API externa (RNF13). O pipeline RAG de editais em PDF segue no roadmap (Fase 2).
