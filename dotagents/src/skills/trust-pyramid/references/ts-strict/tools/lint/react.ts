// The React (TSX) profile: React's own hooks and compiler rules (react-hooks), @eslint-react for
// the rest of React and the DOM, and jsx-a11y for accessibility. Load it only in a React repo.
import react from '@eslint-react/eslint-plugin';
import a11y from 'eslint-plugin-jsx-a11y-x';
import reactHooks from 'eslint-plugin-react-hooks';
import { NAMES } from './options.ts';
import { plugin } from './registry.ts';
import type { Options, Plugins, Reasons } from './registry.ts';

const REACT = plugin('@eslint-react', react);

export const REACT_PLUGINS: Plugins = {
  '@eslint-react': REACT,
  'jsx-a11y': plugin('jsx-a11y', a11y),
  'react-hooks': plugin('react-hooks', reactHooks),
};

// Rules @eslint-react copies from React's own react-hooks plugin, which is the one that is on.
const REACT_HOOKS_OWNS = [
  'error-boundaries',
  'exhaustive-deps',
  'globals',
  'immutability',
  'purity',
  'refs',
  'rules-of-hooks',
  'set-state-in-effect',
  'set-state-in-render',
  'static-components',
  'unsupported-syntax',
  'use-memo',
];

// @eslint-react serves each renderer-agnostic rule twice, as x-<name> too: the same rule object.
function aliases(): Reasons {
  const rules = new Map(Object.entries(REACT.rules));
  const reasons: Record<string, string> = {};
  for (const [name, rule] of rules) {
    if (name.startsWith('x-') && rules.get(name.slice('x-'.length)) === rule) {
      reasons[`@eslint-react/${name}`] = `alias of @eslint-react/${name.slice('x-'.length)}`;
    }
  }
  return reasons;
}

export const REACT_OFF: Reasons = {
  ...aliases(),
  ...Object.fromEntries(
    REACT_HOOKS_OWNS.map((name) => [
      `@eslint-react/${name}`,
      `duplicate of react-hooks/${name} (React's own rule)`,
    ]),
  ),
  '@eslint-react/unstable-exhaustive-deps':
    'duplicate of react-hooks/exhaustive-deps, and unstable',
  'jsx-a11y/control-has-associated-label':
    "can't follow htmlFor to its label; jsx-a11y/label-has-associated-control checks the pair",
  'react-hooks/exhaustive-effect-dependencies': 'duplicate of react-hooks/exhaustive-deps',
  'react-hooks/fbt': "Meta's fbt translation library only",
  'react-hooks/hooks': 'duplicate of react-hooks/rules-of-hooks',
  'react-hooks/invariant': "reports React Compiler's internal errors, not a fault in the code",
  'react-hooks/memo-dependencies': 'duplicate of react-hooks/exhaustive-deps',
  'react-hooks/todo': "reports what React Compiler can't compile yet, not a fault in the code",
};

// Components are functions named in PascalCase; every other name keeps the base convention.
export const REACT_OPTIONS: Options = {
  '@typescript-eslint/naming-convention': [
    'error',
    ...NAMES,
    { selector: 'function', format: ['camelCase', 'PascalCase'] },
  ],
};
