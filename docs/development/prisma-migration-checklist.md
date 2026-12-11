# Checklist de migração Prisma (dev/staging/prod)

Este checklist cobre o fluxo com Prisma 7 + Postgres (`DATABASE_URL`) e serve para evoluir o schema (inclui Stage 2).

## Antes de alterar o schema

- [ ] Confirmar que a mudança está alinhada ao produto/escopo (evitar mudanças desnecessárias).
- [ ] Revisar impacto em dados existentes: uniques, NOT NULL, remoções/renomeações.
- [ ] Garantir que `apps/api/prisma/schema.prisma` e `apps/api/prisma.config.ts` estão consistentes.
- [ ] Em equipe, sincronizar `main`/branch e rodar `npm install` na raiz se lockfile mudou.

## Desenvolvimento local

- [ ] Subir Postgres local e conferir `apps/api/.env` (`DATABASE_URL`).
- [ ] Gerar migration: `cd apps/api && npx prisma migrate dev --name <nome_descritivo>`.
- [ ] Revisar o SQL gerado em `apps/api/prisma/migrations/*/migration.sql`.
- [ ] Validar app: `npm run lint -w @app/api`, `npm run typecheck -w @app/api`, `npm run test -w @app/api`, `npm run build -w @app/api`.
- [ ] (Opcional) smoke test DB: rodar teste de integração marcado com env (ex.: `RUN_DB_TEST=1`) apenas localmente.

## Staging (recomendado antes de prod)

- [ ] Aplicar migrations: `cd apps/api && npx prisma migrate deploy` com `DATABASE_URL` de staging.
- [ ] Rodar smoke tests e fluxos críticos (auth, registros Stage 2).
- [ ] Conferir logs/erros de constraint (P2002, FK) em cenários reais.

## Produção

- [ ] **Backup** do banco (snapshot/dump) antes de qualquer migration.
- [ ] Janela/horário se a migration puder lockar tabelas grandes (ex.: `ALTER TABLE` pesado).
- [ ] Aplicar: `cd apps/api && npx prisma migrate deploy` (sem `migrate dev`).
- [ ] Validar saúde da aplicação (healthcheck, login, CRUD básicos).
- [ ] Ter plano de rollback:
  - Preferir migrations forward (nova migration corrigindo).
  - Rollback de schema nem sempre é trivial; restaurar backup é o último recurso (documentar procedimento).

## Mudanças arriscadas (atenção extra)

- [ ] **Adicionar coluna NOT NULL sem default** em tabela com dados: usar etapas (nullable -> backfill -> NOT NULL).
- [ ] **Renomear/remover** coluna/tabela: considerar expand/contract (adicionar novo, migrar dados, remover antigo em etapa posterior).
- [ ] **Novos uniques/constraints**: checar duplicatas antes (query de auditoria). Ex.: `customers (organizationId, document)`, `vehicles (organizationId, plate)`.
- [ ] **Mudança de tipo**: validar dados existentes e conversões.
- [ ] **Índices em tabelas grandes**: avaliar `CONCURRENTLY` (requer atenção no fluxo Prisma) e impacto de lock.

## Pós-migration

- [ ] Atualizar documentação (schema, decisões) se mudou regras de negócio.
- [ ] Garantir que `prisma generate` foi rodado no deploy/build se necessário (dependendo do pipeline).
- [ ] Monitorar erros nas primeiras horas (constraint violations, timeouts).

## Comandos úteis

```bash
# Validar schema
cd apps/api && npx prisma validate

# Gerar client
cd apps/api && npx prisma generate

# Dev (cria migration)
cd apps/api && npx prisma migrate dev --name <nome>

# Prod/staging (aplica pendentes)
cd apps/api && npx prisma migrate deploy
```
