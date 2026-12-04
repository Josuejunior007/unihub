# UniHub — Frontend

SPA React + TypeScript + Vite + Tailwind CSS do UniHub (oportunidades acadêmicas da UNIT).

## Requisitos

- Node.js 24+
- API do UniHub rodando em `http://localhost:8081` (proxy do Vite para `/api`)

## Como rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + build de produção
npm run preview  # pré-visualiza o build
```

A base da API é configurável por `VITE_API_BASE_URL` (padrão `/api/v1`, resolvido pelo proxy).
Copie `.env.example` para `.env` caso queira apontar para outro endereço.

## Credenciais demo (seed do backend)

| Perfil    | CPF              | Senha      | Redirecionamento |
|-----------|------------------|------------|------------------|
| Aluno     | 111.444.777-35   | UniHub@123 | `/`              |
| Professor | 123.456.789-09   | UniHub@123 | `/painel`        |
| COPEX     | 987.654.321-00   | UniHub@123 | `/copex`         |
| Carreiras | 555.666.777-20   | UniHub@123 | `/painel`        |

## Estrutura

```
src/
├── api/          # client fetch tipado, DTOs e endpoints por recurso
├── auth/         # AuthContext (sessão em localStorage) e RequireAuth
├── components/
│   ├── ui/       # biblioteca de componentes (Button, Input, Modal, Toast…)
│   ├── layout/   # AppShell, Header, Sidebar, BottomNav, AuthLayout
│   ├── dominio/  # badges de status, tipo e compatibilidade
│   ├── oportunidades/, perfil/, painel/, copilot/
├── hooks/        # useRequisicao, useCatalogos, useNaoLidas
├── lib/          # formatadores, CPF, validações, rótulos, erros
└── pages/        # uma página por rota
```

## Rotas

| Rota | Perfil | Descrição |
|---|---|---|
| `/login`, `/cadastro`, `/recuperar-senha`, `/redefinir-senha`, `/confirmar-email` | público | Autenticação |
| `/` | ALUNO | Home com recomendações |
| `/buscar` | autenticado | Busca com filtros e paginação |
| `/oportunidades/:id` | autenticado | Detalhe + compatibilidade + inscrição |
| `/inscricoes` | ALUNO | Histórico e cancelamento |
| `/perfil` | ALUNO | Perfil dinâmico + conta |
| `/notificacoes` | autenticado | Central + preferências |
| `/painel` | PROFESSOR, CARREIRAS | Gestão de vagas e avaliação |
| `/copex` | COPEX | Homologação, contas e métricas |
| `*` | — | 404 amigável |

Consulte `docs/api.md` (contrato REST) e `docs/arquitetura.md` para os detalhes de domínio.
