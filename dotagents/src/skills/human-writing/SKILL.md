---
name: human-writing
description: >-
  Write and edit prose in plain, direct human language free of AI patterns.
  Use when drafting or reviewing docs, READMEs, PR descriptions, commit
  messages, design notes, or any user-facing text.
---

# Human writing

Write and edit prose in plain, direct declarative sentences. Scan text for the
patterns below, rewrite each violation, and preserve the original meaning.

## Sentence structure and punctuation

- Join short declarative sentences with periods and commas.
- Put one idea in each sentence. Split any sentence a reader has to reread.
- Use active voice and name the actor unless it is unknown or irrelevant.
- Cut em dashes, en dashes, hyphens used as dashes, and parenthetical
  stand-ins. Use a period or a comma.
- Cut semicolons. Split into two sentences or join with a comma and a
  conjunction.
- Place a colon before a list or an example. Never use a colon mid-sentence as
  a connector.
- Use straight quotes and sentence-case headings.
- Write full sentences with articles and verbs. Spell out arrows and
  abbreviations in prose.

## Direct framing

- State what is true directly. Avoid contrast crutches like "not X, it's Y" or
  "not just X, but Y".
- Describe what the code does and how to use it. Avoid ownership framing like
  "rdb owns..." or "callers supply...".
- Cut trailing "-ing" phrases that add no fact, such as "highlighting..." or
  "ensuring...".
- Name the mechanism or the number. Cut any sentence that could appear
  unchanged in another project's docs.
- Use one name per thing and repeat it. Avoid rotating synonyms.
- Avoid vague attributions like "experts believe". Name the source or delete
  the claim.
- Avoid forcing ideas into lists of three.
- Use "from X to Y" only when X and Y sit on a real scale.
- Cut filler phrases. Replace "in order to" with "to" and delete "it is
  important to note that".
- Cut adverbs or pick a stronger verb. Limit hedges to "may".
- Skip praise openers, chatbot closings, and generic conclusions. State
  specific facts or next steps.

## Plain vocabulary and formatting

- Cut AI vocabulary: additionally, crucial, delve, enhance, foster, landscape,
  leverage, pivotal, showcase, tapestry, testament, underscore, utilize,
  vibrant. Use plain words like "use", "also", and "key".
- Use "is" or "has" instead of "serves as", "stands as", "boasts", or
  "features".
- Replace abstract metaphor nouns with concrete words: flywheel, harness,
  nexus, north star, paradigm, primitive, ratchet, scaffolding, substrate,
  surface, vector, wedge.
- Avoid metaphors, aphorisms, personified code, and figurative verbs when a
  literal phrase exists.
- Cut decorative emojis.
- Avoid bolding every proper noun or acronym.
- Avoid bold labels with colons that restate the line, such as
  "**Performance:** Performance improved...". A bold lead-in ending in a period
  that adds detail is fine.

## Before and after

Before:

> The router serves as a crucial substrate for request handling, ensuring
> seamless scalability across the landscape. It is not just a multiplexer, it
> is a paradigm shift that leverages zero-allocation matching. Callers supply
> middleware, and the router owns the lifecycle.

After:

> The router matches HTTP requests without heap allocations. Pass middleware
> functions to `Use` to wrap handlers in registration order.

## Verification checklist

- [ ] Zero em dashes, en dashes, or semicolons in prose.
- [ ] Zero contrast crutches ("not X, it's Y" or "not just X, but Y") and zero
  ownership framing.
- [ ] Zero banned AI vocabulary words or abstract metaphor nouns.
- [ ] Every sentence uses active voice, carries one idea, and states a concrete
  fact.
- [ ] Headings use sentence case, quotes are straight, and decorative emojis
  are absent.
