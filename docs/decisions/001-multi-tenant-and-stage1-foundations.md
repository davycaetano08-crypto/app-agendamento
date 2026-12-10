# ADR 001 — Multi-tenant foundations and Stage 1 scope

- **Status:** Accepted (initial)
- **Date:** 2026-12-09

## Context
The product requires strict multi-tenant isolation from day one (specsheet + AGENTS.md). Stage 1 delivers organization registration, auth basics, roles, and suspension foundations.

## Decision (Stage 1 initial)
- Use PostgreSQL with a shared schema; tenant-scoped tables include `organization_id` (UUID). Isolation enforced in application layer and tested; RLS may be added later.
- Authentication: email + password, JWT access tokens (short-lived) and refresh tokens (stored/rotated strategy to be refined in implementation). Passwords hashed with Argon2id when implemented.
- Organizations (`organizations`) are the tenant root. Users may belong to an organization via membership (`organization_members`) with role (`admin` | `employee`). Superadmin is separate (foundation only in Stage 1).
- CNPJ validated (format + check digits) on organization registration; uniqueness enforced at DB level.
- API authorization checks derive organization from authenticated context; never trust client-supplied `tenant_id` for authorization.

## Consequences
- All new tenant-owned entities must include `organization_id` and indexes.
- Stage 1 tests must include cross-tenant access attempts for protected endpoints.
- Some flows (full email verification provider, full 2FA) may be stubbed with TODOs if required infra is not ready, but must be documented.

## Alternatives considered
- Schema-per-tenant: rejected for MVP complexity.
- Session cookies only: rejected in favor of API-friendly JWT for future mobile/PWA needs (can evolve).
