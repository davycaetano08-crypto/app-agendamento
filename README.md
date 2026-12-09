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

## Comandos

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Desenvolvimento

- API: `cd apps/api && npm run start:dev`
- Web: `cd apps/web && npm run dev`

## Status

- Etapa 0 (fundação): estrutura inicial criada (em andamento).