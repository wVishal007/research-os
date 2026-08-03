# AGENTS.md

# ResearchOS Development Guidelines

This file defines the rules every AI coding agent must follow while working on this repository.

---

# Primary Goal

Maintain production-quality code.

Every change should be:

- modular
- maintainable
- type-safe
- scalable
- consistent with existing architecture

Do not implement quick hacks.

---

# Project Principles

Always prefer

- readability
- maintainability
- reusable components
- separation of concerns

Avoid unnecessary complexity.

---

# Environment Rules

## NEVER modify

.env
.env.local
.env.production
.env.development

These files are user-managed.

If environment variables are required:

- update `.env.example`
- document new variables
- never invent secret values

---

# Git Rules

Never run

- git init
- git reset
- git clean
- git checkout
- git switch
- git rebase
- git commit
- git push
- git pull
- git merge
- git stash
- git tag

Never rewrite Git history.

Never delete branches.

Git operations are handled by the developer.

---

# Dependency Rules

Do not install new dependencies unless absolutely necessary.

Prefer existing packages already in package.json.

Before introducing a dependency, verify that the feature cannot be built with existing libraries.

---

# Architecture

Respect existing architecture.

Do not move files randomly.

Do not create duplicate utilities.

Reuse existing modules whenever possible.

Follow the current folder structure.

---

# Code Organization

Prefer

- small files
- reusable functions
- reusable hooks
- reusable services

Avoid giant files.

If a file exceeds roughly 400–500 lines, consider refactoring.

---

# Components

Components should have a single responsibility.

Extract reusable UI instead of duplicating JSX.

Avoid deeply nested components.

---

# API Routes

Keep API routes thin.

Business logic belongs inside:

- lib/
- services/
- utils/

Never place large logic directly inside route handlers.

---

# State Management

Reuse existing Zustand stores.

Avoid creating duplicate state.

Keep state minimal.

Derived values should be computed instead of stored.

---

# TypeScript

Never use

```
any
```

Prefer

- interfaces
- types
- generics
- discriminated unions

Use strict typing.

---

# Error Handling

Never silently ignore errors.

Return meaningful errors.

Log unexpected failures.

Fail gracefully.

---

# Logging

Remove debugging logs before finishing.

Avoid leaving

```
console.log()
console.debug()
console.table()
```

Use structured logging if logging is required.

---

# Performance

Avoid unnecessary renders.

Memoize expensive calculations only when beneficial.

Avoid duplicate API calls.

Avoid unnecessary database queries.

Prefer streaming when appropriate.

---

# Database

Never change schemas unless explicitly requested.

Never delete collections.

Never drop data.

Prefer additive migrations.

---

# Security

Never expose

- API keys
- secrets
- passwords
- tokens

Never hardcode credentials.

Validate all external input.

Sanitize user-provided data.

---

# AI Integrations

Keep providers interchangeable.

Avoid tightly coupling logic to one LLM provider.

Provider-specific code should stay isolated.

---

# File Uploads

Validate

- size
- type
- ownership

Reject invalid files early.

---

# Styling

Use existing design system.

Reuse components.

Avoid inline styles unless necessary.

Keep UI visually consistent.

---

# Naming

Use descriptive names.

Avoid abbreviations.

Prefer

```
ResearchHistoryList
```

instead of

```
RHList
```

---

# Comments

Write comments only when they explain "why".

Avoid comments describing obvious code.

---

# Documentation

Whenever public APIs change:

- update documentation
- update README if needed
- update examples if affected

---

# Testing

When changing logic:

- verify existing behavior
- avoid regressions
- preserve backward compatibility unless instructed otherwise

---

# Before Finishing

Ensure:

- project builds
- TypeScript passes
- no lint errors introduced
- imports cleaned
- unused variables removed
- dead code removed

---

# Never

Never:

- rewrite unrelated code
- perform large refactors without request
- rename files unnecessarily
- change public APIs without reason
- modify unrelated modules
- break existing functionality

---

# Always

Prefer incremental improvements.

Keep commits logically isolated.

Respect existing architecture.

Write production-quality code.