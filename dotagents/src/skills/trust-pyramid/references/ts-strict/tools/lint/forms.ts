// The pinned forms and banned APIs no rule covers, as no-restricted-* entries whose messages name
// the replacement.

// Code that runs on every request or event: a synchronous fs call blocks the event loop.
const SYNC_IN_FUNCTION =
  ':function CallExpression:matches([callee.property.name=/Sync$/], [callee.name=/Sync$/])';
const SLEEP = 'NewExpression[callee.name="Promise"] CallExpression[callee.name="setTimeout"]';

export const FORMS = [
  {
    selector: ':not(Property, MethodDefinition) > FunctionExpression',
    message:
      'Use an arrow function for a callback, or a function declaration (function name() {}) for a named one.',
  },
  {
    selector: 'ForStatement',
    message: 'Use for…of (with .entries() for an index), or while for a loop over no collection.',
  },
  {
    selector: 'ForInStatement',
    message: 'Use for…of over Object.keys(), Object.values() or Object.entries().',
  },
  { selector: 'DoWhileStatement', message: 'Use a while loop.' },
  {
    selector:
      'ClassDeclaration:not([superClass.name=/Error$/]), ClassExpression:not([superClass.name=/Error$/])',
    message:
      'Classes are only for errors (class XError extends Error). Use functions, types and plain objects.',
  },
  {
    selector: 'TSEnumDeclaration',
    message:
      "Use a union of string literals (type Size = 's' | 'm'), with a const array when the values are needed.",
  },
  {
    selector: 'ExportNamedDeclaration[declaration=null][source=null]',
    message: 'Put export on the declaration: export function f, export const x, export type T.',
  },
  {
    selector:
      'MemberExpression[object.name=/^(describe|it|suite|test)$/][property.name=/^(fixme|only|skip|todo)$/]',
    message: 'Fix the test or delete it: a skipped or focused test hides the others.',
  },
  {
    selector: 'CallExpression[callee.object.name="t"][callee.property.name=/^(skip|todo)$/]',
    message: 'Fix the test or delete it: a skipped test checks nothing.',
  },
  {
    selector: 'CallExpression[callee.name="fetch"]:not(:has(Property[key.name="signal"]))',
    message:
      "Pass signal: AbortSignal.timeout(ms), or AbortSignal.any() with the caller's signal, to every fetch().",
  },
];

export const NODE_FORMS = [
  ...FORMS,
  {
    selector: SLEEP,
    message: "Use await setTimeout(ms, undefined, { signal }) from 'node:timers/promises'.",
  },
  {
    selector: SYNC_IN_FUNCTION,
    message:
      'Use the promise API (node:fs/promises) inside functions; only module top-level startup code may block.',
  },
];

export const BROWSER_FORMS = [
  ...FORMS,
  { selector: SLEEP, message: 'Wait for an event or a state change instead of a timer.' },
];

export const PROPERTIES = [
  {
    object: 'Math',
    property: 'random',
    message:
      'Use crypto.randomUUID() or crypto.getRandomValues(); tests use a seeded generator (fast-check seed).',
  },
];

// Process state has one owner each: settings are read in the entry point, output goes through the
// logger, and the process ends by itself.
export const NODE_PROPERTIES = [
  ...PROPERTIES,
  {
    object: 'process',
    property: 'exit',
    message: 'Set process.exitCode and let the process end; close servers and handles instead.',
  },
  {
    object: 'process',
    property: 'env',
    message: 'Read settings in the entry point (main.ts) only, and pass them in as a typed Config.',
  },
  ...['stdout', 'stderr', 'stdin'].map((property) => ({
    object: 'process',
    property,
    message: 'Write output through the logger module; core code returns values and errors.',
  })),
];

export const GLOBALS = [
  { name: 'console', message: 'Log through the logger module (one JSON line per event).' },
];

// Browser globals that read like locals (the confusing-browser-globals list).
const CONFUSING = [
  'close',
  'closed',
  'event',
  'external',
  'frames',
  'history',
  'length',
  'location',
  'name',
  'open',
];
export const BROWSER_GLOBALS = [
  ...GLOBALS,
  ...[...CONFUSING, 'opener', 'origin', 'parent', 'status', 'top'].map((name) => ({
    name,
    message: `A bare ${name} is a browser global: declare a local, or write globalThis.${name} if the global is meant.`,
  })),
];

// The deny-by-default import list. A real use is allowed for the exact file in eslint.config.ts,
// with its reason.
export const IMPORTS = {
  paths: [
    {
      name: 'node:child_process',
      message: 'Starting processes is denied by default: ask for a one-file exception.',
    },
    { name: 'node:vm', message: 'Evaluating code is denied: there is no exception.' },
    { name: 'node:process', message: 'Use the process global (n/prefer-global/process).' },
    { name: 'node:buffer', message: 'Use the Buffer global (n/prefer-global/buffer).' },
    { name: 'axios', message: 'Use the global fetch with AbortSignal.timeout().' },
    { name: 'node-fetch', message: 'Use the global fetch with AbortSignal.timeout().' },
    { name: 'request', message: 'Use the global fetch with AbortSignal.timeout().' },
    {
      name: 'moment',
      message: 'Use Date with Intl.DateTimeFormat (Temporal once the lint types have it).',
    },
    { name: 'lodash', message: 'Use the built-in Array, Object, Map and structuredClone methods.' },
  ],
  patterns: [
    {
      group: ['lodash/*', 'lodash.*'],
      message: 'Use the built-in Array, Object, Map and structuredClone methods.',
    },
  ],
};
