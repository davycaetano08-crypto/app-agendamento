# Agendamento Clientes (SaaS)

Plataforma multi-tenant para empresas de limpeza de fossas (MVP em etapas).

## Estrutura

- `apps/web`: React + TypeScript (Vite)
- `apps/api`: NestJS + TypeScript (API)
- `workers/notifications`: processamento assíncrono (a implementar)
- `packages/*`: shared/types/validation (a expandir)
- `docs/*`: documentação

## Requisitos

- Node.js (LTS)
- npm (workspaces)

## Instalação

```bash
npm install
```

## Comandos (raiz)

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

### Windows (observação)

Se os scripts da raiz falharem ao chamar `npm` em subprocessos, use `npm.cmd` no PowerShell/CMD ou garanta que `C:\Program Files\nodejs` está no `PATH`. Alternativamente, rode por workspace:

```bash
npm.cmd run lint -w @app/api
npm.cmd run lint -w @app/web
```

## Desenvolvimento

- API: `cd apps/api && npm run start:dev`
- Web: `cd apps/web && npm run dev`

## Status

- Etapa 0 (fundação): estrutura inicial criada; lint/typecheck/build básicos ok nos workspaces (validado localmente).
- Próxima: Etapa 1 (SaaS, autenticação e organizações) conforme `Agents.md` e `specsheet-inicial.md`.