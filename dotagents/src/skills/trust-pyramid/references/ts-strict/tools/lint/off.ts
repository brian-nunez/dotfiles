// The rules that are off, and why. A rule is off only when it contradicts a pinned form, conflicts
// with Prettier, duplicates a rule that is on, is checked by tsc, does nothing without settings, or
// doesn't apply to this code.
import { builtinRules } from 'eslint/use-at-your-own-risk';
import { TYPESCRIPT, TYPESCRIPT_RECOMMENDED_RULES } from './plugins.ts';
import { isDeprecated } from './registry.ts';
import type { Reasons } from './registry.ts';

const PRETTIER = 'layout is Prettier';
const NO_SETTINGS = 'does nothing without a project-specific list, and there is none';
const TSC = 'tsc (strict, make typecheck) reports it as a compile error';
const FILE_SIZE = "a file's length isn't limited: the limits are per function";
const EXPORT_FORM =
  'contradicts the pinned form: export on the declaration (export function f, export const x)';
const DAG = 'the module DAG is dependency-cruiser and the boundary test (make test-boundary)';
const NO_IMPLICIT_RETURNS =
  "tsc's noImplicitReturns checks it and knows an exhaustive switch returns; this rule doesn't";
const TS6_TYPES =
  'typed lint rules get their types from TypeScript 6, which has no types for it; ' +
  'turn it on once typescript-eslint reads types from TypeScript 7';

function duplicate(rule: string): string {
  return `duplicate of ${rule}, which is on`;
}

function replaced(rule: string): string {
  return `replaced by ${rule}: the same check, with a message that names the fix`;
}

// The core rule a typescript-eslint rule extends, if it extends one that is not deprecated.
function baseRuleOf(name: string, docs: unknown): string | undefined {
  if (typeof docs !== 'object' || docs === null || !('extendsBaseRule' in docs)) {
    return undefined;
  }
  const base = docs.extendsBaseRule === true ? name : docs.extendsBaseRule;
  const isLive = typeof base === 'string' && !isDeprecated(builtinRules.get(base));
  return isLive && builtinRules.has(base) ? base : undefined;
}

// Core rules a typescript-eslint rule extends: that rule understands types and TypeScript syntax.
function extendedCoreRules(): Reasons {
  const reasons: Record<string, string> = {};
  const rules = Object.entries(TYPESCRIPT.rules);
  for (const [name, rule] of rules) {
    const base = baseRuleOf(name, rule.meta?.docs);
    if (base !== undefined) {
      reasons[base] = `replaced by @typescript-eslint/${name}, which understands types`;
    }
  }
  return reasons;
}

// Core rules typescript-eslint turns off because the compiler checks the same thing.
function compilerCheckedCoreRules(): Reasons {
  const reasons: Record<string, string> = {};
  const rules = TYPESCRIPT_RECOMMENDED_RULES;
  if (rules === undefined) {
    return reasons;
  }
  for (const [name, level] of Object.entries(rules)) {
    if (level === 'off' && !isDeprecated(builtinRules.get(name))) {
      reasons[name] = TSC;
    }
  }
  return reasons;
}

const CORE_OFF: Reasons = {
  ...compilerCheckedCoreRules(),
  ...extendedCoreRules(),
  camelcase: replaced('@typescript-eslint/naming-convention'),
  'consistent-return': NO_IMPLICIT_RETURNS,
  'capitalized-comments': 'prose casing in comments; catches no bug',
  complexity: replaced('local/complexity'),
  'default-case':
    'contradicts @typescript-eslint/switch-exhaustiveness-check: a default hides a missed member',
  'id-denylist': NO_SETTINGS,
  'id-length': 'short names (i, n, x) are conventional for loop and math variables; catches no bug',
  'id-match': NO_SETTINGS,
  'max-depth': replaced('local/max-depth'),
  'max-lines': FILE_SIZE,
  'max-lines-per-function': replaced('local/max-lines-per-function'),
  'max-statements': replaced('local/max-statements'),
  'no-await-in-loop':
    'sequential awaits in for…of are the pinned form for ordered work; Promise.all is a choice',
  'no-console': replaced('the no-restricted-globals entry that names the logger'),
  'no-continue': 'contradicts unicorn/prefer-continue (an early continue, like an early return)',
  'no-inline-comments': 'placement of a WHY comment; catches no bug',
  'no-nested-ternary':
    'weaker duplicate of sonarjs/no-nested-conditional, which also finds a ternary in a template',
  'no-restricted-exports': NO_SETTINGS,
  'no-ternary': 'a single ternary is allowed (the pinned form bans only nested ones)',
  'no-undefined':
    'contradicts the pinned check `x === undefined` (unicorn/no-typeof-undefined) and optional values',
  'no-warning-comments': replaced('local/no-warning-comments'),
  'prefer-named-capture-group': duplicate('regexp/prefer-named-capture-group'),
  'require-unicode-regexp': duplicate('regexp/require-unicode-sets-regexp (the v flag)'),
  'sort-imports': 'import-x/order orders the imports and the names inside each',
  'sort-keys': 'object keys follow the API, the type or the page order, not the alphabet',
  'sort-vars': 'one-var: never leaves nothing to sort',
};

const TYPESCRIPT_OFF: Reasons = {
  '@typescript-eslint/consistent-return': NO_IMPLICIT_RETURNS,
  '@typescript-eslint/init-declarations':
    'contradicts the try/catch form: `let x;` assigned inside try is the one way to use it after',
  '@typescript-eslint/no-restricted-types': NO_SETTINGS,
  '@typescript-eslint/prefer-readonly-parameter-types':
    'flags every parameter of a mutable library type (IncomingMessage, DOM events, Buffer); ' +
    'own types are Readonly<> in their definitions instead',
};

const IMPORT_OFF: Reasons = {
  'import-x/default': TSC,
  'import-x/dynamic-import-chunkname': 'webpack only',
  'import-x/export': TSC,
  'import-x/exports-last': EXPORT_FORM,
  'import-x/extensions': `${TSC} (TS2835: a relative import names its .ts file)`,
  'import-x/group-exports': EXPORT_FORM,
  'import-x/named': TSC,
  'import-x/namespace': TSC,
  'import-x/no-deprecated': duplicate('@typescript-eslint/no-deprecated'),
  'import-x/no-internal-modules': DAG,
  'import-x/no-named-export': 'contradicts the pinned form: named exports only',
  'import-x/no-nodejs-modules': 'Node code imports node: modules; the browser group turns it on',
  'import-x/no-relative-parent-imports': `a layer reaches a lower one through ../; ${DAG}`,
  'import-x/no-restricted-paths': DAG,
  'import-x/no-unresolved': TSC,
  'import-x/no-unused-modules': 'knip (make deadcode) finds unused files and exports',
  'import-x/prefer-default-export': 'contradicts the pinned form: named exports only',
  'import-x/prefer-namespace-import': 'contradicts import-x/no-namespace (named imports)',
};

const PROMISE_SECURITY_OFF: Reasons = {
  'promise/no-native': 'for ES5 environments without Promise',
  'promise/prefer-catch':
    'pushes toward .catch(), which the await form (promise/prefer-await-to-then) bans',
  'security/detect-non-literal-fs-filename':
    'flags every computed path, constant-built ones too; the fs module and its tests own path containment',
  'security/detect-object-injection':
    'flags every computed member access, array indexes included; noUncheckedIndexedAccess types the result',
};

const UNICORN_OFF: Reasons = {
  'unicorn/comment-content': 'prose casing in comments; catches no bug',
  'unicorn/consistent-arrow-return-style': `depends on line breaks, and ${PRETTIER}`,
  'unicorn/id-match': NO_SETTINGS,
  'unicorn/import-style':
    'pins default or namespace imports for some modules; the pinned form is named imports',
  'unicorn/logical-assignment-operators': duplicate('logical-assignment-operators'),
  'unicorn/name-replacements':
    'renames by abbreviation, not meaning (an item `i` would become `index`)',
  'unicorn/no-asterisk-prefix-in-documentation-comments':
    'contradicts multi-line TSDoc, which keeps its " * " prefixes',
  'unicorn/no-manually-wrapped-comments':
    "Prettier doesn't wrap comments, so long ones are wrapped by hand",
  'unicorn/no-negated-condition': duplicate('no-negated-condition'),
  'unicorn/no-nested-ternary':
    'weaker duplicate of sonarjs/no-nested-conditional (it allows one nested level)',
  'unicorn/no-null': 'JSON, the DOM (querySelector) and React refs use null',
  'unicorn/no-two-element-array-literal-loop':
    'contradicts for…of: writing a loop body twice is duplication',
  'unicorn/no-unreadable-new-expression':
    'flags `new Date().toISOString()`, the one way to write it',
  'unicorn/no-unused-builtin-method-return':
    'matches methods by name, not type: flags own methods named like built-ins',
  'unicorn/no-useless-concat': duplicate('no-useless-concat'),
  'unicorn/operator-assignment': duplicate('operator-assignment'),
  'unicorn/prefer-await': duplicate('promise/prefer-await-to-then (strict)'),
  'unicorn/prefer-dispose': TS6_TYPES,
  'unicorn/prefer-iterator-concat': TS6_TYPES,
  'unicorn/prefer-iterator-zip': 'Iterator.zip is not in the pinned Node',
  'unicorn/prefer-regexp-test': duplicate('regexp/prefer-regexp-test'),
  'unicorn/prefer-short-arrow-method': 'contradicts object-shorthand (methods in objects)',
  'unicorn/prefer-simple-condition-first':
    'reorders short-circuit evaluation, which can change behavior',
  'unicorn/prefer-temporal': TS6_TYPES,
  'unicorn/prefer-then-catch': 'pushes toward .then()/.catch(), which the await form bans',
  'unicorn/require-array-sort-compare': duplicate(
    '@typescript-eslint/require-array-sort-compare, which knows types',
  ),
  'unicorn/single-line-block-comment-style':
    'picks between two block styles; local/comment-form allows only TSDoc',
};

const SONARJS_OFF: Reasons = {
  'sonarjs/anchor-precedence': duplicate('regexp/strict and regexp/no-useless-assertions'),
  'sonarjs/argument-type': TSC,
  'sonarjs/arguments-usage': duplicate('prefer-rest-params'),
  'sonarjs/array-constructor': duplicate('@typescript-eslint/no-array-constructor'),
  'sonarjs/arrow-function-convention': `pins arrow parentheses and braces, and ${PRETTIER}`,
  'sonarjs/assertions-in-tests':
    "doesn't know fast-check's fc.assert, so it flags every property test; mutation testing finds tests that check nothing",
  'sonarjs/block-scoped-var': duplicate('block-scoped-var'),
  'sonarjs/cognitive-complexity': replaced('local/cognitive-complexity'),
  'sonarjs/comment-regex': NO_SETTINGS,
  'sonarjs/concise-regex': duplicate(
    'regexp/prefer-d, prefer-w, prefer-plus-quantifier and the other regexp/prefer-*',
  ),
  'sonarjs/constructor-for-side-effects': duplicate('no-new'),
  'sonarjs/cyclomatic-complexity': duplicate('local/complexity'),
  'sonarjs/deprecation': duplicate('@typescript-eslint/no-deprecated'),
  'sonarjs/different-types-comparison': TSC,
  'sonarjs/duplicates-in-character-class': duplicate('regexp/no-dupe-characters-character-class'),
  'sonarjs/elseif-without-else':
    'an if/else if with nothing to do otherwise is complete; the else it asks for would be empty (no-empty)',
  'sonarjs/file-header': NO_SETTINGS,
  'sonarjs/file-name-differ-from-class': 'reads default export names; exports are named',
  'sonarjs/fixme-tag': duplicate('local/no-warning-comments'),
  'sonarjs/for-in': duplicate('guard-for-in (and for…in is banned)'),
  'sonarjs/function-inside-loop': duplicate('@typescript-eslint/no-loop-func'),
  'sonarjs/function-name': duplicate('@typescript-eslint/naming-convention'),
  'sonarjs/generator-without-yield': duplicate('require-yield'),
  'sonarjs/in-operator-type-error': TSC,
  'sonarjs/jsx-no-leaked-render': duplicate(
    '@eslint-react/no-leaked-conditional-rendering (React profile)',
  ),
  'sonarjs/max-lines': FILE_SIZE,
  'sonarjs/max-lines-per-function': duplicate('local/max-lines-per-function'),
  'sonarjs/max-union-size':
    'a union of string literals is the pinned enum form; a size limit would split it',
  'sonarjs/nested-control-flow': duplicate('local/max-depth'),
  'sonarjs/no-alphabetical-sort': duplicate('@typescript-eslint/require-array-sort-compare'),
  'sonarjs/no-array-delete': duplicate('@typescript-eslint/no-array-delete'),
  'sonarjs/no-control-regex': duplicate('no-control-regex'),
  'sonarjs/no-dead-store': duplicate('no-useless-assignment'),
  'sonarjs/no-delete-var': duplicate('no-delete-var'),
  'sonarjs/no-duplicate-in-composite': duplicate(
    '@typescript-eslint/no-duplicate-type-constituents',
  ),
  'sonarjs/no-duplicate-string': replaced('local/no-duplicate-string'),
  'sonarjs/no-empty-after-reluctant': duplicate('regexp/no-lazy-ends'),
  'sonarjs/no-empty-alternatives': duplicate('regexp/no-empty-alternative'),
  'sonarjs/no-empty-character-class': duplicate('no-empty-character-class'),
  'sonarjs/no-empty-group': duplicate('regexp/no-empty-group'),
  'sonarjs/no-empty-test-file': 'counts every file as a test file: it flags every production file',
  'sonarjs/no-fallthrough': duplicate('no-fallthrough'),
  'sonarjs/no-for-in-iterable': duplicate('@typescript-eslint/no-for-in-array'),
  'sonarjs/no-global-this': duplicate('@typescript-eslint/no-invalid-this'),
  'sonarjs/no-globals-shadowing': duplicate('no-shadow-restricted-names'),
  'sonarjs/no-identical-conditions': duplicate('no-dupe-else-if'),
  'sonarjs/no-implicit-dependencies': duplicate('import-x/no-extraneous-dependencies'),
  'sonarjs/no-implicit-global': duplicate('no-implicit-globals'),
  'sonarjs/no-inconsistent-returns': NO_IMPLICIT_RETURNS,
  'sonarjs/no-invalid-regexp': duplicate('no-invalid-regexp'),
  'sonarjs/no-labels': duplicate('no-labels'),
  'sonarjs/no-misleading-character-class': duplicate('no-misleading-character-class'),
  'sonarjs/no-nested-incdec': duplicate('no-plusplus, which bans ++ and -- everywhere'),
  'sonarjs/no-parameter-reassignment': duplicate('no-param-reassign'),
  'sonarjs/no-primitive-wrappers': duplicate('no-new-wrappers'),
  'sonarjs/no-reference-error': TSC,
  'sonarjs/no-regex-spaces': duplicate('no-regex-spaces'),
  'sonarjs/no-require-or-define': duplicate('@typescript-eslint/no-require-imports'),
  'sonarjs/no-return-type-any': duplicate('@typescript-eslint/no-explicit-any'),
  'sonarjs/no-unenclosed-multiline-block': duplicate('curly'),
  'sonarjs/no-unused-function-argument': duplicate('@typescript-eslint/no-unused-vars'),
  'sonarjs/no-unused-vars': duplicate('@typescript-eslint/no-unused-vars'),
  'sonarjs/no-useless-catch': duplicate('no-useless-catch'),
  'sonarjs/no-variable-usage-before-declaration': duplicate(
    '@typescript-eslint/no-use-before-define',
  ),
  'sonarjs/no-wildcard-import': duplicate('import-x/no-namespace'),
  'sonarjs/null-dereference': TSC,
  'sonarjs/prefer-default-last': duplicate('default-case-last'),
  'sonarjs/prefer-regexp-exec': duplicate('@typescript-eslint/prefer-regexp-exec'),
  'sonarjs/shorthand-property-grouping': 'object keys follow the API, the type or the page order',
  'sonarjs/single-char-in-character-classes': duplicate('regexp/no-useless-character-class'),
  'sonarjs/single-character-alternation': duplicate('regexp/prefer-character-class'),
  'sonarjs/slow-regex': duplicate('regexp/no-super-linear-backtracking'),
  'sonarjs/todo-tag': duplicate('local/no-warning-comments'),
  'sonarjs/unicode-aware-regex': duplicate('regexp/require-unicode-sets-regexp'),
  'sonarjs/unused-import': duplicate('@typescript-eslint/no-unused-vars'),
  'sonarjs/unused-named-groups': duplicate('regexp/no-unused-capturing-group'),
  'sonarjs/updated-const-var': TSC,
  'sonarjs/variable-name': duplicate('@typescript-eslint/naming-convention'),
  'sonarjs/void-use':
    'contradicts the pinned `void task()` statement that starts an async task from a sync callback',
};

const REGEXP_OFF: Reasons = {
  'regexp/prefer-regexp-exec': duplicate(
    '@typescript-eslint/prefer-regexp-exec, which knows types',
  ),
  'regexp/require-unicode-regexp': duplicate(
    'regexp/require-unicode-sets-regexp: the v flag includes u',
  ),
};

export const BASE_OFF: Reasons = {
  ...CORE_OFF,
  ...TYPESCRIPT_OFF,
  ...IMPORT_OFF,
  ...PROMISE_SECURITY_OFF,
  ...UNICORN_OFF,
  ...SONARJS_OFF,
  ...REGEXP_OFF,
};

export const NODE_OFF: Reasons = {
  'n/file-extension-in-import': `${TSC} (TS2835)`,
  'n/no-extraneous-import': duplicate('import-x/no-extraneous-dependencies'),
  'n/no-missing-import': TSC,
  'n/no-process-env': replaced('the no-restricted-properties entry that names the entry point'),
  'n/no-process-exit': replaced('the no-restricted-properties entry that names process.exitCode'),
  'n/no-restricted-import': duplicate('@typescript-eslint/no-restricted-imports, the one list'),
  'n/no-restricted-require': duplicate('@typescript-eslint/no-restricted-imports, the one list'),
  'n/no-sync': replaced(
    'the no-restricted-syntax entry that names node:fs/promises and spares startup code',
  ),
  'n/prefer-node-protocol': duplicate('unicorn/prefer-node-protocol'),
};

// The pages run in the browsers users have: an API is used once it is Baseline widely available
// (in every major browser for 30 months). The web tsconfig's lib (es2024, dom) keeps the rest out.
const NOT_BASELINE = 'suggests an API that is not yet Baseline widely available';
export const BROWSER_OFF: Reasons = {
  'unicorn/prefer-error-is-error': NOT_BASELINE,
  'unicorn/prefer-get-or-insert-computed': NOT_BASELINE,
  'unicorn/prefer-iterator-helpers': NOT_BASELINE,
  'unicorn/prefer-iterator-to-array': NOT_BASELINE,
  'unicorn/prefer-iterator-to-array-at-end': NOT_BASELINE,
  'unicorn/prefer-promise-try': NOT_BASELINE,
  'unicorn/prefer-regexp-escape': NOT_BASELINE,
  'unicorn/prefer-uint8array-base64': NOT_BASELINE,
  'unicorn/prefer-uint8array-hex': NOT_BASELINE,
};

export const E2E_OFF: Reasons = {
  'playwright/no-hooks':
    'test.beforeEach is the one place that routes outside hosts for every test (hermetic e2e)',
  'playwright/no-restricted-locators': NO_SETTINGS,
  'playwright/no-restricted-matchers': NO_SETTINGS,
  'playwright/no-restricted-roles': NO_SETTINGS,
  'playwright/require-soft-assertions': 'contradicts hard expect: a failed step stops the test',
  'playwright/require-tags': 'tags select runs; this suite runs whole',
  'playwright/require-top-level-describe':
    'the file is the suite: a describe adds a level and nothing else',
};
