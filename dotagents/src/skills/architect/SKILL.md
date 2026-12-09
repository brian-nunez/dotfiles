---
name: architect
description: >-
  Sketch package boundaries, dependency DAG, types, interfaces, error
  contracts, and call sites before writing implementation code, then keep the
  design aligned as code fills in. Use before non-trivial features, refactors,
  new packages, or multi-file changes where jumping to code would lock in the
  wrong shape.
---

# Architect (Shape Before Code)

Jumping straight into implementation locks in awkward boundaries, leaky types,
and circular dependencies. Sketch the exact structural skeleton first — small
enough to review in two minutes, concrete enough that implementation is
mechanical.

*(For public Go library APIs, pair with `go-library-dx`.)*

## 1. Establish boundaries from the real repo

Read the existing codebase before proposing anything:
- Current package DAG (`go list -json ./...` or module layout) and any
  `boundary_test.go` / `depguard` rules.
- Existing `docs/design/` or `docs/adr/` decisions that constrain the change.
- Entry points vs. core: verify that all domain logic belongs in core and
  CLI/HTTP/MCP/UI layers stay thin wrappers (`principles`).

Done when you know every existing boundary the change must respect.

## 2. Sketch the shape (no implementation bodies)

Produce a concise architecture sketch containing only:

1. **Package & dependency DAG:** Which packages are touched or added, and the
   exact allowed import direction (no cycles, no core-to-adapter leaks).
2. **Core types & invariants:** Structs, value types, zero-value behavior,
   concurrency ownership, and which illegal states are made unrepresentable by
   the type system.
3. **Public signatures & call sites:** 1–2 short call-site snippets showing how
   callers use the new API (inputs, `context.Context`, return values, sentinel
   errors matched with `errors.Is` / `errors.As`).
4. **External boundaries & dependencies:** Any new direct dependency, schema,
   wire format, or config contract (each requires Brian's explicit approval).
5. **Verification plan:** Which contract, unit, property, fuzz, or integration
   tests will prove the design against the documented oracle.

Keep the sketch free of implementation bodies, boilerplate, or speculative
abstractions for hypothetical future requirements.

## 3. Gate on material decisions

Stop and get Brian's approval before writing implementation code when the
sketch introduces or changes:
- Package boundaries or service interactions
- Public APIs, schemas, config contracts, or backward compatibility
- Security/auth boundaries or new direct dependencies
- Any narrow guardrail exception (e.g., justifying why a specific file or
  folder needs `os/exec`, `flag`, or `math/rand/v2` — never loosened
  project-wide)
- Costly-to-reverse decisions (record a MADR ADR in `docs/adr/` if the repo
  uses them)

## 4. Stay in the loop during implementation

As implementation fills in:
- If an unforeseen constraint forces a boundary or signature change, stop and
  update the sketch (and ADR/design docs) before bending the code around it.
- Update `boundary_test.go` / `depguard` in the same change so the new
  architecture is enforced mechanically from day one.
- Run the repo's full gate (`make check`) before declaring done.
