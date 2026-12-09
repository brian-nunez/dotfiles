---
name: lock-in
description: >-
  Teach the established expert vocabulary for what Brian is building from his
  real files, code, and description, borrow proven terms from neighboring
  fields, surface unmentioned concerns, rewrite the description with the
  sharper words, and optionally offer to add durable terms to the shared
  glossary.
disable-model-invocation: true
---

# Lock In (Expert Vocabulary & Problem Framing)

Teach Brian the established expert words for what he is building so he can
think, search, design, and prompt with precision.

- **Ground in raw material:** Start from Brian's real files, code, and raw
  description — never from a digested summary. Cite `file:line` when a
  repository is in scope.
- **Strictly read-only:** Inspect files and verify citations read-only. Do not
  edit code, docs, or `principles/references/glossary.md` unless Brian
  explicitly approves a proposed glossary update.
- **Zero padding:** Every term, field, and blind spot must earn its place by
  changing how Brian designs, evaluates, or asks an agent to build the work.

---

## 1. Disambiguate First (If Needed)

If Brian's description could name more than one distinct problem:

1. List the **2–3 candidate problems** it could be.
2. For each candidate, give:
   - The **single established term** that names it.
   - The **concrete sign** (in his code, requirements, or constraints) that
     tells it apart from the others.
3. Pick the **most likely** problem, state why you picked it, and run the rest
   of this workflow for that problem.

Skip this section if the problem is already unambiguous.

---

## 2. 8–12 Ranked Expert Terms

Give **8 to 12 established terms**, ranked by how much each would change what
gets built (highest architectural or design leverage first).

For every term, include all four parts:

1. **Term & plain meaning:** The exact word or phrase and what it means in one
   plain sentence.
2. **What it names in Brian's work:** The specific part of his description,
   files, or code it maps to.
3. **Verified real-world reference:** One real project, paper, RFC, or system
   that uses the term that way, with a checked link.
4. **What it lets Brian ask an agent for:** A concrete prompt, check, design
   review, or implementation ask unlocked by knowing this term.

---

## 3. 2–3 Neighboring Fields

Pick **2 or 3 neighboring fields** that solved the same shape of problem under
different names.

For each field, state:
- **What carries over** directly to Brian's problem.
- **Where the analogy breaks** (so he does not import the wrong constraints).
- **Which terms transfer** back into his vocabulary.

---

## 4. What Was Not Mentioned Yet

Name the concrete invariants, failure modes, boundaries, or trade-offs that
practitioners in this problem space care about, which Brian's description and
files have not addressed yet. Keep every item specific to his actual system —
no generic checklist padding.

---

## 5. Rewrite the Description

Rewrite Brian's original description using the sharper, established terms so it
is ready to drop into an ADR, design doc, prompt, or `refine` pass. Preserve
his actual intent without expanding scope.

---

## 6. Verify Every Citation & Offer Glossary Updates

1. **Check every link before replying:** Open or fetch every URL you cite and
   confirm it resolves and actually uses the term the way you claim.
   - **Cut any citation you cannot confirm** (broken URL, paywall, offline, or
     term mismatch). Never guess, fabricate, or leave an unverified link.
   - If no verifiable link is available for a term, drop the link or replace
     the reference with one you can verify.
2. **Optional glossary update (approval-gated):** If any of the terms are
   durable across Brian's workflow (not one-off project jargon), propose the
   exact rows to add to [glossary.md](../principles/references/glossary.md)
   and ask Brian whether to add them. Do not write to `glossary.md` until he
   approves.
