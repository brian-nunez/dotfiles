// The rules that need settings, each at its strictest useful form. Every other rule is on with its
// defaults.
import { FORMS, GLOBALS, IMPORTS, PROPERTIES } from './forms.ts';
import type { Options } from './registry.ts';

// The size and complexity limits: golangci-strict's cyclop, gocognit, nestif, funlen, goconst and
// godox.
const LIMITS: Options = {
  'local/complexity': ['error', 15],
  'local/cognitive-complexity': ['error', 15],
  'local/max-depth': ['error', 4],
  'local/max-lines-per-function': ['error', { max: 60, skipBlankLines: true, skipComments: true }],
  'local/max-statements': ['error', 40],
  'local/no-duplicate-string': ['error', { threshold: 4 }],
  'local/no-warning-comments': [
    'error',
    { terms: ['todo', 'fixme', 'hack', 'xxx'], location: 'anywhere' },
  ],
  '@typescript-eslint/max-params': ['error', { max: 4 }],
  'max-nested-callbacks': ['error', 3],
  'max-classes-per-file': ['error', 1],
  'unicorn/max-nested-calls': ['error', { max: 3 }],
  // A try block holds only the call that can throw; the work on its result comes after.
  'unicorn/try-complexity': ['error', { max: 1 }],
  'sonarjs/expression-complexity': ['error', { max: 3 }],
  'sonarjs/no-nested-functions': ['error', { threshold: 4 }],
};

const CORE: Options = {
  // Prettier doesn't wrap comments: a comment line stays within printWidth (a URL may run long).
  'max-len': [
    'error',
    {
      code: 100,
      comments: 100,
      ignoreUrls: true,
      ignoreStrings: true,
      ignoreTemplateLiterals: true,
      ignoreRegExpLiterals: true,
    },
  ],
  'array-callback-return': ['error', { checkForEach: true }],
  'arrow-body-style': ['error', 'as-needed'],
  curly: ['error', 'all'],
  eqeqeq: ['error', 'always'],
  'func-names': ['error', 'as-needed'],
  'func-style': ['error', 'declaration', { allowArrowFunctions: false }],
  'grouped-accessor-pairs': ['error', 'getBeforeSet'],
  'logical-assignment-operators': ['error', 'always', { enforceForIfStatements: true }],
  'no-cond-assign': ['error', 'always'],
  'no-duplicate-imports': ['error', { includeExports: true, allowSeparateTypeImports: true }],
  'no-else-return': ['error', { allowElseIf: false }],
  'no-implicit-coercion': [
    'error',
    { boolean: true, number: true, string: true, disallowTemplateShorthand: true },
  ],
  'no-param-reassign': ['error', { props: false }],
  'no-restricted-globals': ['error', ...GLOBALS],
  'no-restricted-properties': ['error', ...PROPERTIES],
  'no-restricted-syntax': ['error', ...FORMS],
  'no-return-assign': ['error', 'always'],
  'no-sequences': ['error', { allowInParentheses: false }],
  'no-unneeded-ternary': ['error', { defaultAssignment: false }],
  'no-unsafe-optional-chaining': ['error', { disallowArithmeticOperators: true }],
  // `void task()` starts an async task from a sync callback; the task catches its own errors.
  'no-void': ['error', { allowAsStatement: true }],
  'object-shorthand': ['error', 'always', { avoidExplicitReturnArrows: true }],
  'one-var': ['error', 'never'],
  'operator-assignment': ['error', 'always'],
  'prefer-arrow-callback': ['error', { allowNamedFunctions: false, allowUnboundThis: false }],
  'prefer-const': ['error', { destructuring: 'all' }],
  'prefer-regex-literals': ['error', { disallowRedundantWrapping: true }],
  'preserve-caught-error': ['error', { requireCatchParameter: true }],
  'use-isnan': ['error', { enforceForIndexOf: true }],
  'valid-typeof': ['error', { requireStringLiterals: true }],
};

export const NAMES = [
  {
    selector: 'default',
    format: ['camelCase'],
    leadingUnderscore: 'forbid',
    trailingUnderscore: 'forbid',
  },
  { selector: 'variable', modifiers: ['const', 'global'], format: ['camelCase', 'UPPER_CASE'] },
  { selector: 'typeLike', format: ['PascalCase'] },
  { selector: 'import', format: ['camelCase', 'PascalCase'] },
  // Outside APIs name these (HTTP headers, JSON fields, AST visitor keys): spelled as the API does.
  {
    selector: ['objectLiteralProperty', 'objectLiteralMethod', 'typeProperty', 'typeMethod'],
    format: null,
  },
];

const TYPESCRIPT: Options = {
  '@typescript-eslint/array-type': ['error', { default: 'array' }],
  '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
  '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
  '@typescript-eslint/consistent-type-imports': [
    'error',
    { prefer: 'type-imports', fixStyle: 'separate-type-imports' },
  ],
  '@typescript-eslint/explicit-function-return-type': [
    'error',
    {
      allowExpressions: true,
      allowTypedFunctionExpressions: true,
      allowHigherOrderFunctions: false,
      allowDirectConstAssertionInArrowFunctions: true,
      allowIIFEs: false,
    },
  ],
  '@typescript-eslint/naming-convention': ['error', ...NAMES],
  '@typescript-eslint/no-floating-promises': [
    'error',
    {
      ignoreVoid: true,
      allowForKnownSafeCalls: [
        { from: 'package', package: 'node:test', name: ['describe', 'it', 'suite', 'test'] },
      ],
    },
  ],
  '@typescript-eslint/no-magic-numbers': [
    'error',
    {
      ignore: [-1, 0, 1],
      ignoreArrayIndexes: true,
      ignoreDefaultValues: true,
      ignoreClassFieldInitialValues: true,
      enforceConst: true,
      ignoreEnums: true,
      ignoreNumericLiteralTypes: true,
      ignoreReadonlyClassProperties: true,
      ignoreTypeIndexes: true,
    },
  ],
  '@typescript-eslint/no-restricted-imports': ['error', IMPORTS],
  '@typescript-eslint/no-shadow': ['error', { hoist: 'all', ignoreTypeValueShadow: false }],
  '@typescript-eslint/no-unused-vars': [
    'error',
    { args: 'all', caughtErrors: 'all', ignoreRestSiblings: true, reportUsedIgnorePattern: true },
  ],
  '@typescript-eslint/no-use-before-define': [
    'error',
    {
      functions: false,
      classes: true,
      variables: true,
      typedefs: true,
      ignoreTypeReferences: true,
    },
  ],
  '@typescript-eslint/prefer-destructuring': [
    'error',
    {
      VariableDeclarator: { array: false, object: true },
      AssignmentExpression: { array: false, object: false },
    },
  ],
  '@typescript-eslint/restrict-plus-operands': [
    'error',
    {
      allowAny: false,
      allowBoolean: false,
      allowNullish: false,
      allowNumberAndString: false,
      allowRegExp: false,
    },
  ],
  '@typescript-eslint/restrict-template-expressions': [
    'error',
    {
      allowAny: false,
      allowBoolean: false,
      allowNever: false,
      allowNullish: false,
      allowNumber: false,
      allowRegExp: false,
    },
  ],
  '@typescript-eslint/return-await': ['error', 'always'],
  '@typescript-eslint/strict-boolean-expressions': [
    'error',
    {
      allowString: false,
      allowNumber: false,
      allowNullableObject: false,
      allowNullableBoolean: false,
      allowNullableString: false,
      allowNullableNumber: false,
      allowNullableEnum: false,
      allowAny: false,
    },
  ],
  '@typescript-eslint/switch-exhaustiveness-check': [
    'error',
    {
      allowDefaultCaseForExhaustiveSwitch: false,
      considerDefaultExhaustiveForUnions: false,
      requireDefaultForNonUnion: true,
    },
  ],
};

const PLUGINS: Options = {
  'eslint-comments/no-use': ['error', { allow: [] }],
  'import-x/consistent-type-specifier-style': ['error', 'prefer-top-level'],
  'import-x/no-extraneous-dependencies': [
    'error',
    { devDependencies: ['**/*.test.ts', 'e2e/**', '*.config.ts', 'tools/**'], includeTypes: true },
  ],
  'import-x/order': [
    'error',
    {
      groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
      'newlines-between': 'never',
      alphabetize: { order: 'asc', caseInsensitive: true },
      named: true,
    },
  ],
  'promise/always-return': ['error', { ignoreLastCallback: false }],
  'promise/prefer-await-to-then': ['error', { strict: true }],
  'unicorn/catch-error-name': ['error', { name: 'error' }],
  'unicorn/consistent-function-style': [
    'error',
    {
      // Named functions are func-style's (declarations); this rule pins the other roles.
      default: 'ignore',
      namedFunctions: 'ignore',
      namedExports: 'ignore',
      callbacks: 'arrow-function',
      objectProperties: 'method',
      reassignedVariables: 'arrow-function',
      typedVariables: 'arrow-function',
    },
  ],
  'unicorn/no-array-reduce': ['error', { allowSimpleOperations: false }],
  'unicorn/number-literal-case': ['error', { hexadecimalValue: 'lowercase' }],
  'unicorn/prefer-ternary': ['error', 'only-single-line'],
};

export const BASE_OPTIONS: Options = { ...LIMITS, ...CORE, ...TYPESCRIPT, ...PLUGINS };
