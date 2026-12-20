// The plugins each file group loads, from tools/lint/node_modules (make tools), and the runtime the
// code targets.
import comments from '@eslint-community/eslint-plugin-eslint-comments';
import { importX } from 'eslint-plugin-import-x';
import n from 'eslint-plugin-n';
import noUnsanitized from 'eslint-plugin-no-unsanitized';
import playwright from 'eslint-plugin-playwright';
import promise from 'eslint-plugin-promise';
import regexp from 'eslint-plugin-regexp';
import security from 'eslint-plugin-security';
import sonarjs from 'eslint-plugin-sonarjs';
import unicorn from 'eslint-plugin-unicorn';
import tseslint from 'typescript-eslint';
import { local } from './local.ts';
import { plugin } from './registry.ts';
import type { Plugins } from './registry.ts';

export const NODE_VERSION = '26.15.1';

export const TYPESCRIPT = plugin('typescript-eslint', tseslint.plugin);
export const TYPESCRIPT_PARSER = tseslint.parser;
export const TYPESCRIPT_RECOMMENDED_RULES = tseslint.configs.eslintRecommended.rules;

export const BASE_PLUGINS: Plugins = {
  '@typescript-eslint': TYPESCRIPT,
  'eslint-comments': plugin('eslint-comments', comments),
  'import-x': plugin('import-x', importX),
  local: plugin('local', local),
  promise: plugin('promise', promise),
  regexp: plugin('regexp', regexp),
  security: plugin('security', security),
  sonarjs: plugin('sonarjs', sonarjs),
  unicorn: plugin('unicorn', unicorn),
};
export const NODE_PLUGINS: Plugins = { n: plugin('n', n) };
export const BROWSER_PLUGINS: Plugins = {
  'no-unsanitized': plugin('no-unsanitized', noUnsanitized),
};
export const E2E_PLUGINS: Plugins = { playwright: plugin('playwright', playwright) };

export { default as globals } from 'globals';
export type { Linter } from 'eslint';
