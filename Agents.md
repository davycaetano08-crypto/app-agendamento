# AGENTS.md — Development Guidelines

## 1. Project Overview

This repository contains the development of a multi-tenant SaaS platform for septic tank cleaning companies.

this is just a test

The platform is designed to manage:

- Companies and organizations.
- Administrators and employees.
- Customers and customer addresses.
- Vehicles and operational availability.
- Services and appointments.
- Recurring appointments.
- Employee schedules and availability.
- Service execution and completion records.
- Customer signatures.
- Internal communication.
- Notifications and reminders.
- SaaS administration and subscriptions.

The application must prioritize operational simplicity, data integrity, security, and scalability.

### 1.1. Core Development Principles

All development work MUST follow these principles:

1. **Multi-tenancy from day one:** every organization must have strictly isolated data.
2. **Security by default:** authorization and validation must happen on the backend, never exclusively in the frontend.
3. **Test before integration:** no feature is considered complete without appropriate tests.
4. **Incremental development:** implement the project in small, independently testable increments.
5. **Maintainability:** prefer readable, modular, and well-documented code.
6. **No premature complexity:** do not implement features outside the current development stage unless explicitly required.
7. **Data integrity:** preserve historical records and avoid destructive operations.
8. **Traceability:** important operational changes must be auditable.
9. **Mobile usability:** employee-facing interfaces must work well on mobile devices.
10. **Explicit decisions:** never silently introduce new business rules that contradict the product specification.

---

# 2. Technology Stack

Use the following stack unless a documented architectural decision (ADR) justifies a change.

## Frontend

- React
- TypeScript
- Vite
- Responsive web design
- PWA support
- A consistent component library and design system

## Backend

- Node.js
- TypeScript
- NestJS
- REST API
- DTO-based input validation
- Modular architecture organized by business domain

## Database

- PostgreSQL
- UUID primary keys
- Database migrations
- Tenant isolation
- Appropriate indexes and constraints

## Background Processing

- Redis
- BullMQ
- Independent worker processes

## Infrastructure

- Vercel or equivalent frontend hosting.
- Managed PostgreSQL, such as Supabase.
- Dedicated backend hosting.
- Managed Redis.
- Private object storage when required.

Infrastructure choices must be documented and must support reliable background processing.

---

# 3. Repository Organization

Keep frontend, backend, infrastructure, and documentation logically separated.

Recommended structure:

```text
/
├── apps/
│   ├── web/
│   │   ├── src/
│   │   ├── public/
│   │   └── tests/
│   │
│   └── api/
│       ├── src/
│       │   ├── modules/
│       │   ├── common/
│       │   ├── config/
│       │   └── database/
│       └── tests/
│
├── workers/
│   └── notifications/
│
├── packages/
│   ├── shared/
│   ├── validation/
│   └── types/
│
├── infrastructure/
│
├── docs/
│   ├── architecture/
│   ├── decisions/
│   ├── api/
│   └── development/
│
├── scripts/
├── .github/
│   └── workflows/
│
├── AGENTS.md
├── README.md
└── package.json
```

This structure is a starting point. It may be adjusted as the project evolves, provided that separation of responsibilities is maintained.

Do not create unnecessary abstractions or packages for functionality that does not justify them.

---

# 4. Git Workflow and Branch Management

## 4.1. General Rules

All development work MUST happen in dedicated branches.

Never develop directly on `main`.

The `main` branch must always represent a stable and tested version of the application.

Use the following branch structure:

- `main`: stable production-ready code.
- `develop`: integration branch for completed development tasks.
- `feature/*`: new features.
- `fix/*`: bug fixes.
- `hotfix/*`: urgent production fixes.
- `refactor/*`: internal restructuring without intended behavior changes.
- `test/*`: dedicated test infrastructure or test improvements.
- `docs/*`: documentation changes.

## 4.2. Branch Naming

Use descriptive names in English.

Examples:

```text
feature/tenant-registration
feature/customer-management
feature/appointment-scheduling
feature/employee-availability

fix/appointment-overlap-validation
fix/tenant-data-isolation

refactor/notification-service
test/appointment-module

docs/api-authentication
```

Use lowercase words separated by hyphens.

## 4.3. Task Workflow

For every new task:

1. Inspect the current repository state.
2. Read the relevant documentation and existing implementation.
3. Identify the affected modules and dependencies.
4. Check the current branch and working tree.
5. Create a dedicated branch from the latest `develop`.
6. Implement the requested functionality.
7. Write or update automated tests.
8. Run all relevant tests.
9. Run linting, formatting, and type checking.
10. Review the changes.
11. Commit the changes using the commit conventions.
12. Open a Pull Request targeting `develop`.

Never overwrite unrelated user changes.

Never discard uncommitted work without explicit authorization.

If the working tree contains unexpected changes, investigate before proceeding.

## 4.4. Pull Requests

Every feature or fix must be integrated through a Pull Request.

A Pull Request must contain:

- Summary of the changes.
- Reason for the changes.
- Affected modules.
- Database migration information, if applicable.
- Tests implemented.
- Test execution results.
- Potential risks.
- Screenshots for relevant UI changes.

Before merging, verify:

- All required tests pass.
- Type checking passes.
- Linting passes.
- No unresolved merge conflicts remain.
- No secrets or credentials are included.
- No unrelated files were modified.

Do not merge a Pull Request if required checks are failing.

The development agent must not bypass branch protections or CI checks.

## 4.5. Commit Convention

Use Conventional Commits.

Examples:

```text
feat(auth): implement organization registration
feat(customers): add customer address management
feat(appointments): implement recurring appointments

fix(vehicles): prevent overlapping vehicle assignments

refactor(notifications): separate delivery providers

test(appointments): add scheduling conflict tests

docs(architecture): document tenant isolation
```

Keep commits focused and avoid mixing unrelated changes.

## 4.6. Integration Flow

The expected integration flow is:

```text
main
  |
  └── develop
        |
        ├── feature/tenant-registration
        ├── feature/customer-management
        ├── feature/appointment-scheduling
        └── fix/appointment-conflicts
```

After integration testing, `develop` may be merged into `main` through a release Pull Request.

Production releases must use tested and versioned commits.

---

# 5. Development Process

## 5.1. Before Starting a Task

The agent MUST:

1. Read this AGENTS.md file.
2. Read the relevant product specification.
3. Inspect the existing implementation.
4. Identify dependencies and affected components.
5. Verify whether database changes are necessary.
6. Identify required tests.
7. Create a task branch.

Do not assume that a feature does not exist before inspecting the repository.

Do not recreate existing functionality unnecessarily.

## 5.2. During Implementation

Follow these rules:

- Use TypeScript strict mode.
- Avoid `any` unless there is a documented technical reason.
- Keep functions focused and reasonably small.
- Separate business logic from presentation logic.
- Keep controllers thin.
- Put business rules in appropriate services or domain modules.
- Validate all external input.
- Use DTOs and explicit schemas.
- Handle errors consistently.
- Use database transactions when multiple related operations must succeed together.
- Avoid duplicated business rules.
- Avoid unnecessary dependencies.
- Do not hardcode secrets, credentials, tokens, or environment-specific values.
- Never expose internal database details unnecessarily through API responses.

Do not use mock data as a substitute for actual backend functionality in production code.

Mocks are allowed in isolated tests.

## 5.3. Database Changes

All database schema modifications MUST use version-controlled migrations.

Never modify the production database schema manually.

Rules:

- Use UUIDs for primary keys.
- Add appropriate foreign keys.
- Add indexes for frequent queries.
- Add database constraints for critical invariants.
- Include `tenant_id` in organization-owned entities.
- Ensure tenant-aware uniqueness constraints.
- Preserve historical data.
- Use transactions for multi-step operations.
- Avoid destructive migrations without explicit justification.

Every migration must be tested.

If a migration is irreversible, document the reason and recovery procedure.

## 5.4. Multi-Tenant Isolation

Multi-tenant isolation is a critical security requirement.

Every organization-owned operation MUST be scoped to the authenticated user's organization.

Rules:

1. Never trust a `tenant_id` supplied by the frontend without authorization checks.
2. Derive the active organization from the authenticated context.
3. Validate resource ownership before reading or modifying records.
4. Enforce tenant isolation at the database level whenever possible.
5. Test attempts to access another organization's data.
6. Prevent cross-tenant references between related records.
7. Keep integration credentials isolated by organization.

Never use an unrestricted database query for tenant-owned data.

For PostgreSQL, evaluate Row Level Security as an additional protection layer.

Background workers must also enforce tenant isolation.

A valid user from one organization must never be able to retrieve or modify records from another organization by changing an identifier in an API request.

## 5.5. API Development

Use consistent REST conventions.

Examples:

```text
POST   /organizations
GET    /customers
POST   /customers
GET    /customers/:id
PATCH  /customers/:id
DELETE /customers/:id

GET    /appointments
POST   /appointments
GET    /appointments/:id
PATCH  /appointments/:id

POST   /appointments/:id/start
POST   /appointments/:id/pause
POST   /appointments/:id/resume
POST   /appointments/:id/complete
POST   /appointments/:id/request-reschedule
POST   /appointments/:id/request-cancellation
```

Rules:

- Use appropriate HTTP status codes.
- Validate request parameters and bodies.
- Return consistent error structures.
- Apply pagination to potentially large collections.
- Apply authorization to every protected endpoint.
- Document endpoints and important business rules.
- Avoid exposing internal stack traces.

Use OpenAPI/Swagger documentation for the API.

## 5.6. Frontend Development

Rules:

- Use reusable components.
- Keep pages focused on specific responsibilities.
- Use shared validation schemas when practical.
- Handle loading, empty, success, and error states.
- Provide useful form validation messages.
- Prevent accidental duplicate submissions.
- Respect backend permissions.
- Never assume frontend validation is sufficient for security.
- Make all employee-facing workflows mobile-friendly.
- Ensure accessibility for forms and interactive components.

Do not create placeholder controls that appear functional but have no implementation.

If a feature is not yet implemented, indicate that clearly.

---

# 6. Testing Requirements

Testing is mandatory.

A feature is not complete merely because the interface works manually.

## 6.1. Required Test Types

Use the following test categories:

### Unit Tests

Test individual functions, services, validators, and business rules.

Examples:

- CNPJ validation.
- CPF validation.
- Appointment duration calculations.
- Recurrence calculations.
- Permission checks.
- Notification scheduling.

### Integration Tests

Test interactions between application modules and infrastructure.

Examples:

- API and database operations.
- Authentication and authorization.
- Tenant isolation.
- Appointment creation.
- Database transactions.
- Notification job processing.

### End-to-End Tests

Test complete user workflows.

Examples:

- Company registration.
- Employee login.
- Appointment creation.
- Starting and completing a service.
- Reagendamento approval.
- Customer import.

### Security Tests

Test:

- Cross-tenant access.
- Unauthorized API access.
- Privilege escalation.
- Invalid authentication.
- Input validation.
- Exposure of sensitive information.

### Frontend Tests

Test:

- Form validation.
- Navigation.
- Role-based visibility.
- Loading and error states.
- Responsive behavior.
- Critical user interactions.

## 6.2. Testing Rules

For every new feature:

1. Write tests for the expected behavior.
2. Write tests for invalid input.
3. Write tests for permission restrictions.
4. Write tests for relevant edge cases.
5. Execute the tests.
6. Fix failures.
7. Execute the relevant test suite again.

Do not disable, delete, or weaken existing tests merely to make a build pass.

Do not claim that tests passed unless they were actually executed.

If a test cannot be executed, explain why and identify the remaining verification work.

## 6.3. Required Checks Before Pull Requests

Every Pull Request must pass the applicable checks:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

If the repository uses different commands, document and use the actual project scripts.

Database integration tests and end-to-end tests must also run when affected by the change.

---

# 7. Development Stages and Mandatory Testing

Implementation must follow the project stages defined in the product specification.

Each stage must have its own completion criteria.

Do not begin the next major stage until the current stage has passed its required tests.

## Stage 0 — Foundation and Technical Planning

### Implementation

- Repository setup.
- Frontend and backend initialization.
- TypeScript configuration.
- Environment configuration.
- Database connection.
- Migration system.
- CI pipeline.
- Initial architecture documentation.

### Mandatory Tests

- Frontend starts successfully.
- Backend starts successfully.
- Database connection works.
- Migrations execute successfully.
- Environment variables are validated.
- Type checking passes.
- Linting passes.
- Initial CI pipeline passes.

### Completion Criteria

The development environment must be reproducible and documented.

---

## Stage 1 — SaaS, Authentication and Organizations

### Implementation

- Organization registration.
- Administrator registration.
- CNPJ validation.
- E-mail verification.
- Authentication.
- Password recovery.
- Session management.
- User management.
- Role-based permissions.
- Superadministrator foundation.
- Organization suspension.

### Mandatory Tests

- Valid organization registration.
- Duplicate CNPJ rejection.
- Invalid CNPJ rejection.
- E-mail verification flow.
- Expired verification token rejection.
- Successful login.
- Invalid credentials rejection.
- Password recovery.
- Session expiration.
- Administrator permissions.
- Employee permissions.
- Suspended organization restrictions.
- Cross-tenant access attempts.

### Critical Security Test

Create at least two organizations.

Verify that:

- Organization A cannot retrieve Organization B's data.
- Organization A cannot modify Organization B's data.
- Organization A cannot reference Organization B's resources.
- Changing resource IDs or request parameters cannot bypass tenant isolation.

### Completion Criteria

Multiple organizations must be able to use the application independently, with verified tenant isolation.

---

## Stage 2 — Operational Registries

### Implementation

- Customer management.
- Customer addresses.
- CPF/CNPJ validation.
- Duplicate detection.
- Customer import.
- Vehicle management.
- Service catalog.
- Business hours.
- Employee availability.
- Recurring unavailability.

### Mandatory Tests

- Customer creation.
- CPF and CNPJ validation.
- Duplicate customer detection.
- Multiple customer addresses.
- Address preservation in historical records.
- Customer deactivation.
- Controlled deletion.
- Vehicle creation.
- Duplicate vehicle plate rejection within an organization.
- Vehicle status validation.
- Service catalog creation.
- Custom service creation.
- Employee availability registration.
- Recurring unavailability.
- Customer import validation.
- Import preview.
- Import duplicate handling.
- Import failure reporting.
- Cross-tenant registry isolation.

### Completion Criteria

Administrators must be able to manage all operational resources required for scheduling.

---

## Stage 3 — Scheduling and Service Management

### Implementation

- Appointment creation.
- Customer and address selection.
- Service selection.
- Duration calculation.
- Employee assignment.
- Multiple employees per appointment.
- Optional vehicle assignment.
- Calendar views.
- Scheduling conflict validation.
- Business hours validation.
- Appointment editing.
- Rescheduling requests.
- Cancellation requests.
- Approval workflows.
- Audit history.

### Mandatory Tests

- Appointment creation with one employee.
- Appointment creation with multiple employees.
- Appointment creation without a vehicle.
- Appointment creation with a vehicle.
- Default service duration.
- Custom service duration.
- Appointment end-time calculation.
- Employee schedule conflict detection.
- Multiple employee conflict detection.
- Vehicle conflict detection.
- Business hours restrictions.
- Employee unavailability restrictions.
- Authorized exceptions.
- Appointment editing.
- Historical change tracking.
- Rescheduling approval.
- Rescheduling rejection.
- Cancellation approval.
- Cancellation rejection.
- Alert invalidation after cancellation.

### Edge Cases

Test appointments that:

- Start at the same time.
- End exactly when another appointment begins.
- Partially overlap.
- Cross midnight.
- Occur during employee unavailability.
- Use an inactive vehicle.

### Completion Criteria

The administrator must be able to manage the complete scheduling workflow without compromising resource availability or historical integrity.

---

## Stage 4 — Field Service Execution

### Implementation

- Employee dashboard.
- Assigned service list.
- Service details.
- GPS/map navigation links.
- Start service.
- Pause service.
- Resume service.
- Complete service.
- Final observations.
- Customer signature.
- Missing signature justification.
- Actual execution timestamps.
- Administrative reopening.

### Mandatory Tests

- Employee sees assigned services only.
- Employee cannot access another employee's services.
- Service start changes its status.
- Start timestamp is recorded.
- Service pause is recorded.
- Service resume is recorded.
- Multiple pause/resume cycles.
- Effective execution time calculation.
- Service completion.
- Completion observations.
- Signature collection.
- Completion without signature requires justification.
- Missing justification rejection.
- Historical preservation after completion.
- Employee cannot edit completed services.
- Administrator can reopen completed services.
- Reopening preserves previous completion records.

### Frontend Tests

- Mobile employee dashboard.
- Signature input on touch devices.
- Service action buttons.
- Network and error states.
- Prevention of duplicate completion submissions.

### Completion Criteria

An employee must be able to execute and document a service entirely through a mobile browser.

---

## Stage 5 — Recurrence and Notifications

### Implementation

- Recurrence rules.
- Next occurrence calculation.
- Administrator confirmation.
- Internal notifications.
- Notification preferences.
- Web Push.
- WhatsApp integration.
- Background worker.
- Retry mechanism.
- Idempotency.

### Mandatory Tests

- Recurrence based on originally scheduled date.
- Administrator adjustment of next occurrence.
- No new occurrence without confirmation.
- Notification only after occurrence confirmation.
- Administrator notification for pending recurrence.
- Correct alert intervals.
- Correct recipients.
- Employee notification restrictions.
- Push preference handling.
- Disabled channel handling.
- WhatsApp connection status.
- Integration token isolation.
- Retry behavior.
- Three-attempt limit.
- Failed delivery handling.
- Independent channel failure handling.
- Duplicate notification prevention.
- Worker recovery after interruption.
- Rescheduled appointment alert recalculation.
- Canceled appointment alert invalidation.

### Critical Reliability Tests

Simulate:

- Redis interruption.
- Worker restart.
- Provider timeout.
- Invalid integration credentials.
- Repeated job execution.

Ensure that retrying jobs does not create duplicate notifications.

### Completion Criteria

Notification processing must be reliable, traceable, tenant-aware, and resistant to duplicate execution.

---

## Stage 6 — Dashboard, Search and Communication

### Implementation

- Administrative dashboard.
- Operational indicators.
- Global search.
- Advanced filters.
- Internal comments.
- Notification events.
- Interactive onboarding.

### Mandatory Tests

- Dashboard service counts.
- Pending approval counts.
- Employee availability indicators.
- Search by customer name.
- Search by CPF/CNPJ.
- Search by phone.
- Search by vehicle plate.
- Search by employee.
- Combined search filters.
- Role-based search restrictions.
- Internal comment creation.
- Comment history.
- Comment notification.
- Unauthorized comment access.
- Onboarding progress persistence.
- Skipping onboarding steps.
- Resuming onboarding.

### Completion Criteria

Administrators must have a complete operational overview and users must be able to locate information efficiently.

---

## Stage 7 — SaaS Administration and Support

### Implementation

- Superadministrator dashboard.
- Organization management.
- Configurable suspension.
- Usage metrics.
- Subscription foundation.
- Support access authorization.
- Temporary support sessions.
- Support ticket management.
- Subscription management foundation.

### Mandatory Tests

- Organization listing.
- Organization suspension.
- Full access blocking.
- Operational access blocking.
- Organization reactivation.
- Support access authorization.
- Support session expiration.
- Support access audit.
- Support access isolation.
- Support ticket creation.
- Ticket status updates.
- Ticket history.
- Subscription state management.
- Superadministrator permission restrictions.

### Critical Security Tests

Verify that support access:

- Cannot be initiated without authorization.
- Cannot continue after expiration.
- Is associated with the correct organization.
- Is fully auditable.
- Cannot silently bypass tenant isolation.

### Completion Criteria

The SaaS operator must be able to manage organizations and provide controlled support.

---

## Stage 8 — Security, Reliability and Release

### Implementation

- Comprehensive security review.
- Backup automation.
- Recovery procedures.
- Monitoring.
- Error tracking.
- Performance optimization.
- Production configuration.
- LGPD review.
- Operational documentation.

### Mandatory Tests

- Full unit test suite.
- Full integration test suite.
- End-to-end critical workflows.
- Tenant isolation regression tests.
- Authorization regression tests.
- Authentication security tests.
- Database migration tests.
- Backup verification.
- Database restoration test.
- Worker recovery test.
- Load testing.
- Mobile responsiveness.
- Accessibility review.
- Production build verification.

### Completion Criteria

The application must be stable, monitored, recoverable, and ready for use by participating companies.

---

# 8. Test Automation and Continuous Integration

Configure CI to run automatically for every Pull Request.

Minimum pipeline:

1. Dependency installation.
2. Formatting validation.
3. Linting.
4. Type checking.
5. Unit tests.
6. Integration tests where applicable.
7. Build validation.
8. Security and dependency checks.

End-to-end tests should run for critical workflows and before releases.

Recommended tools:

- Jest or Vitest for unit tests.
- Supertest for backend integration tests.
- Playwright for end-to-end tests.
- React Testing Library for frontend tests.
- ESLint for linting.
- Prettier for formatting.
- TypeScript compiler for type checking.

The exact tool selection may be adjusted to the existing repository.

CI must use isolated test databases and must never run destructive tests against production data.

---

# 9. Code Review Standards

Before completing a task, review the implementation for:

- Correctness.
- Security.
- Tenant isolation.
- Authorization.
- Data consistency.
- Performance.
- Error handling.
- Test coverage.
- Maintainability.
- Unnecessary dependencies.
- Compliance with the product specification.

Ask the following questions:

1. Does the implementation follow the established architecture?
2. Are all inputs validated?
3. Are permissions enforced on the backend?
4. Can another tenant access this resource?
5. Are relevant edge cases covered?
6. Are database changes reversible or documented?
7. Are historical records preserved?
8. Are tests sufficient?
9. Are logs free of sensitive data?
10. Does the implementation introduce scope beyond the current stage?

If any critical question cannot be answered satisfactorily, the task must not be considered complete.

---

# 10. Documentation Requirements

Update documentation whenever implementation changes affect:

- Architecture.
- Database schema.
- API contracts.
- Business rules.
- Authentication.
- Permissions.
- Integrations.
- Infrastructure.
- Deployment.
- Environment variables.

Use Architecture Decision Records (ADR) for important architectural decisions.

Recommended format:

```text
docs/decisions/
├── 001-multi-tenant-architecture.md
├── 002-authentication-strategy.md
├── 003-database-technology.md
├── 004-background-job-processing.md
└── 005-notification-architecture.md
```

Each ADR should describe:

- Context.
- Decision.
- Alternatives considered.
- Consequences.
- Date.
- Status.

Do not silently change a previously established architectural decision.

---

# 11. Environment and Secrets Management

Use environment variables for all environment-specific configuration.

Maintain an `.env.example` containing variable names and safe placeholder values.

Never commit:

- Database passwords.
- API keys.
- JWT secrets.
- OAuth tokens.
- WhatsApp credentials.
- Redis credentials.
- Private signing keys.
- Production configuration files containing secrets.

Validate required environment variables during application startup.

Use separate credentials and infrastructure for development, testing, staging, and production.

---

# 12. Error Handling and Observability

Implement consistent error handling across the frontend, backend, and workers.

Requirements:

- Structured application logs.
- Correlation or request IDs.
- Error tracking.
- Worker failure tracking.
- Integration failure tracking.
- Health-check endpoints.
- Database connectivity monitoring.
- Queue monitoring.

Never expose stack traces or sensitive implementation details to end users.

Logs must not contain passwords, authentication tokens, signatures, or unnecessary personal data.

---

# 13. Definition of Done

A task is considered complete only when all applicable conditions are satisfied:

- [ ] Implementation follows the product specification.
- [ ] Implementation follows the existing architecture.
- [ ] Appropriate unit tests exist.
- [ ] Appropriate integration tests exist.
- [ ] Relevant end-to-end tests exist.
- [ ] Authorization tests pass.
- [ ] Tenant isolation tests pass when applicable.
- [ ] Database migrations are included and tested.
- [ ] Linting passes.
- [ ] Type checking passes.
- [ ] Build succeeds.
- [ ] Documentation is updated.
- [ ] No secrets are exposed.
- [ ] Changes are committed in a dedicated branch.
- [ ] Pull Request is created.
- [ ] CI checks pass.

A task must not be marked complete simply because the code has been written.

---

# 14. Agent Execution Rules

When receiving a development request, follow this workflow:

1. Understand the requested task.
2. Identify the relevant development stage.
3. Read the corresponding product requirements.
4. Inspect the existing implementation.
5. Identify dependencies and risks.
6. Create a dedicated Git branch.
7. Implement the smallest complete solution.
8. Write automated tests.
9. Execute relevant tests.
10. Fix all failures.
11. Run lint, type checking, and build.
12. Review the changes.
13. Update documentation.
14. Commit the changes.
15. Open a Pull Request.
16. Report the result.

The final report must include:

- What was implemented.
- Which files or modules were affected.
- Which tests were executed.
- Whether the tests passed.
- Any known limitations.
- Database migration information.
- Branch name.
- Commit identifier.
- Pull Request status.

## 14.1. Handling Unclear Requirements

If a task is ambiguous:

- Inspect the product specification.
- Inspect existing business rules.
- Prefer the simplest implementation consistent with documented requirements.
- Do not invent new business behavior.
- Record relevant assumptions.
- Ask for clarification when the ambiguity could affect security, data integrity, architecture, or user-visible business rules.

## 14.2. Scope Control

Do not implement future-stage functionality prematurely.

Do not introduce additional business features without explicit approval.

If a requested task depends on a feature from a later stage, implement only the necessary interface or documented integration point, unless the task explicitly authorizes advancing that feature.

## 14.3. Failure Handling

If tests fail:

1. Identify the cause.
2. Fix the implementation or test.
3. Re-run the affected tests.
4. Re-run the complete relevant suite.
5. Report unresolved failures honestly.

Never hide failing tests or claim success without evidence.

If an implementation cannot be completed safely, stop before merging and report the blocker.

---

# 15. Final Development Directive

The product specification is the source of truth for business behavior.

This AGENTS.md defines how that specification must be implemented.

In case of conflict:

1. Security and data protection requirements take priority.
2. Explicitly approved product decisions take priority over assumptions.
3. The current product specification takes priority over undocumented implementation choices.
4. Existing architecture decisions must be respected unless formally revised.
5. New architectural decisions must be documented.

**The primary objective is to deliver a reliable, secure, maintainable multi-tenant SaaS platform through small, tested, and independently reviewable increments.**