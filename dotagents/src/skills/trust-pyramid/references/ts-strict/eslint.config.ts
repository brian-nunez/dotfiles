// Which files get which rules, and every scoped exception with its reason. The rules themselves,
// and why each is on or off, are in tools/lint/.
import { BROWSER_FORMS, BROWSER_GLOBALS, NODE_FORMS, NODE_PROPERTIES } from './tools/lint/forms.ts';
import { BASE_OFF, BROWSER_OFF, E2E_OFF, NODE_OFF } from './tools/lint/off.ts';
import { BASE_OPTIONS } from './tools/lint/options.ts';
import {
  BASE_PLUGINS,
  BROWSER_PLUGINS,
  E2E_PLUGINS,
  globals,
  NODE_PLUGINS,
  NODE_VERSION,
  TYPESCRIPT_PARSER,
} from './tools/lint/plugins.ts';
import type { Linter } from './tools/lint/plugins.ts';
import { REACT_OFF, REACT_OPTIONS, REACT_PLUGINS } from './tools/lint/react.ts';
import { decide, restate } from './tools/lint/registry.ts';
import type { Reasons } from './tools/lint/registry.ts';

const NODE_FILES = ['src/server/**/*.ts', 'e2e/**/*.ts', 'tools/**/*.ts', '*.ts'];
const BROWSER_FILES = ['src/web/**/*.{ts,tsx}'];
const REACT_FILES = ['src/web/**/*.tsx'];
const E2E_FILES = ['e2e/**/*.ts'];
const TEST_FILES = ['**/*.test.ts'];
const CONFIG_FILES = ['eslint.config.ts', 'playwright.config.ts'];
const ALL_PLUGINS = { ...BASE_PLUGINS, ...NODE_PLUGINS, ...E2E_PLUGINS, ...REACT_PLUGINS };

// Rules turned off for the exact files that need it, each with its reason.
function except(files: readonly string[], off: Reasons): Linter.Config {
  return {
    files: [...files],
    rules: restate({ hasCoreRules: true, plugins: ALL_PLUGINS, off, options: {} }),
  };
}

// process properties the exact files own (see NODE_PROPERTIES), still denied everywhere else.
function allowProperties(files: readonly string[], allowed: readonly string[]): Linter.Config {
  const denied = NODE_PROPERTIES.filter(({ property }) => !allowed.includes(property));
  return {
    files: [...files],
    rules: restate({
      hasCoreRules: true,
      plugins: BASE_PLUGINS,
      off: {},
      options: { 'no-restricted-properties': ['error', ...denied] },
    }),
  };
}

const config: Linter.Config[] = [
  { ignores: ['**/node_modules/**', 'reports/**'] },
  {
    files: ['**/*.ts', '**/*.tsx'],
    plugins: BASE_PLUGINS,
    linterOptions: {
      noInlineConfig: true,
      reportUnusedDisableDirectives: 'error',
      reportUnusedInlineConfigs: 'error',
    },
    languageOptions: {
      parser: TYPESCRIPT_PARSER,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: decide({
      hasCoreRules: true,
      plugins: BASE_PLUGINS,
      off: BASE_OFF,
      options: BASE_OPTIONS,
    }),
  },
  {
    files: NODE_FILES,
    plugins: NODE_PLUGINS,
    languageOptions: { globals: globals.node },
    settings: { n: { version: NODE_VERSION } },
    rules: {
      ...decide({ hasCoreRules: false, plugins: NODE_PLUGINS, off: NODE_OFF, options: {} }),
      ...restate({
        hasCoreRules: true,
        plugins: BASE_PLUGINS,
        off: {},
        options: {
          'no-restricted-properties': ['error', ...NODE_PROPERTIES],
          'no-restricted-syntax': ['error', ...NODE_FORMS],
        },
      }),
    },
  },
  {
    files: BROWSER_FILES,
    plugins: BROWSER_PLUGINS,
    languageOptions: { globals: globals.browser },
    rules: {
      ...decide({ hasCoreRules: false, plugins: BROWSER_PLUGINS, off: {}, options: {} }),
      ...restate({
        hasCoreRules: true,
        plugins: BASE_PLUGINS,
        off: BROWSER_OFF,
        options: {
          'import-x/no-nodejs-modules': 'error',
          'no-restricted-globals': ['error', ...BROWSER_GLOBALS],
          'no-restricted-syntax': ['error', ...BROWSER_FORMS],
        },
      }),
    },
  },
  {
    files: REACT_FILES,
    plugins: REACT_PLUGINS,
    rules: {
      ...decide({ hasCoreRules: false, plugins: REACT_PLUGINS, off: REACT_OFF, options: {} }),
      ...restate({ hasCoreRules: true, plugins: BASE_PLUGINS, off: {}, options: REACT_OPTIONS }),
    },
  },
  {
    files: E2E_FILES,
    plugins: E2E_PLUGINS,
    rules: decide({ hasCoreRules: false, plugins: E2E_PLUGINS, off: E2E_OFF, options: {} }),
  },
  // Tests: fixtures and nested describe/it/property callbacks, as golangci-strict excludes in
  // _test.go files. errcheck's equivalents (no-floating-promises, no-unsafe-*) stay on.
  except([...TEST_FILES, ...E2E_FILES], {
    '@typescript-eslint/no-magic-numbers': 'test inputs and expected values are literals by design',
    'local/no-duplicate-string': 'each test states its own inputs',
    'max-nested-callbacks': 'describe → it → property → predicate nests four deep by design',
    'sonarjs/no-nested-functions': 'describe → it → property → predicate nests four deep by design',
  }),
  except(CONFIG_FILES, {
    'import-x/no-default-export': 'the tool reads the default export of its config file',
  }),
  except(['eslint.config.ts'], {
    'import-x/no-relative-packages': 'the lint config is built from tools/lint, the check tools',
  }),
  except(['**/*.d.ts'], {
    'import-x/no-default-export': "a module declaration describes the package's default export",
    'import-x/unambiguous': 'a declaration file has no imports or exports of its own',
  }),
  except(['tools/lint/plugins.ts', 'tools/lint/react.ts'], {
    'import-x/avoid-barrel-files': 'gathers the plugins on purpose; nothing here is bundled',
    'import-x/avoid-importing-barrel-files': 'plugin packages are barrels; nothing here is bundled',
    'import-x/max-dependencies': 'one import per plugin package',
    'import-x/no-rename-default': 'plugins name their default export generically (plugin)',
  }),
  except(['tools/lint/local.ts', 'tools/lint/off.ts', 'tools/lint/registry.ts'], {
    '@typescript-eslint/no-deprecated':
      'ESLint marks builtinRules deprecated but has no other way to read its core rules',
  }),
  except(['tools/lint/options.ts'], {
    '@typescript-eslint/no-magic-numbers': 'the limits are the settings',
  }),
  // The entry point (and the e2e config) read process.env and hand on a typed Config.
  allowProperties(['src/server/main.ts', 'playwright.config.ts'], ['env']),
  // The logger is the one writer to process.stdout and process.stderr.
  allowProperties(['src/server/log.ts'], ['stdout', 'stderr']),
  except(['src/server/main.ts'], {
    'unicorn/no-top-level-side-effects': 'the entry point starts the program',
  }),
];

export default config;
