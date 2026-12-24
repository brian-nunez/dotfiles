# React (TSX) Profile

The layer a React front end adds on top of [typescript.md](typescript.md). Every
TypeScript rule still applies to `.tsx` files; this profile adds React's own
rules, the rest of React and the DOM, accessibility, and the browser runtime.
It is `tools/lint/react.ts` and the `src/web/` groups in
[ts-strict/eslint.config.ts](ts-strict/eslint.config.ts). Leave it out of a
repository with no React (drop the import, the group, and its three packages).

UI behavior is tested end to end with Playwright, never with component unit
tests ([testing layers §8](testing-layers.md)).

## 1. Compiler & Runtime

- `src/web/tsconfig.json` extends the base with `jsx: react-jsx`,
  `module: preserve`, `moduleResolution: bundler`, and `lib: es2024, dom,
  dom.iterable`. The narrower `lib` keeps APIs that are not Baseline widely
  available out of the types, and the browser group turns off the `unicorn`
  rules that would suggest them (`Error.isError`, iterator helpers,
  `Uint8Array` base64, `RegExp.escape`, `Promise.try`).
- JSX only in `.tsx`; file names stay kebab-case (`order-form.tsx`), and
  components are PascalCase function declarations returning `ReactElement`.
- Browser files may not import Node built-ins (`import-x/no-nodejs-modules`,
  and dependency-cruiser's `web-is-not-server` rule keeps server code out too).

## 2. Plugins (all rules on, off only with a reason)

| Plugin | Owns |
| :--- | :--- |
| `eslint-plugin-react-hooks` | React's own rules: Rules of Hooks, `exhaustive-deps`, and the React Compiler checks (`purity`, `immutability`, `refs`, `set-state-in-effect`, `set-state-in-render`, `static-components`, `use-memo`, `globals`, `error-boundaries`) |
| `@eslint-react/eslint-plugin` | The rest of React and the DOM: keys, children APIs, context, `dangerouslySetInnerHTML`, `target="_blank"`, `javascript:` URLs, iframe sandboxes, leaked listeners, timers, observers and fetches, unused props and state, naming of refs and ids |
| `eslint-plugin-jsx-a11y-x` | Accessibility: labels, alt text, roles and ARIA props, keyboard support for click handlers, semantic tags over roles |
| `eslint-plugin-no-unsanitized` | Raw DOM HTML sinks outside React |

`eslint-plugin-react` and `eslint-plugin-jsx-a11y` do not support ESLint 10;
`@eslint-react` and the community `jsx-a11y-x` fork do.

### Decisions in `react.ts`

- `@eslint-react` serves every renderer-agnostic rule twice (`x-<name>` is the
  same rule object); the aliases are off, generated with their reason.
- Rules `@eslint-react` copies from React's plugin are off in `@eslint-react`:
  React's own copy is the one that is on.
- `react-hooks/invariant` and `react-hooks/todo` are off: they report React
  Compiler's internal limits, not a fault in the code. `react-hooks/fbt` is for
  Meta's translation library only.
- `jsx-a11y/control-has-associated-label` is off: it cannot follow `htmlFor` to
  its label, and `label-has-associated-control` checks the pair from the label
  side.
- `@typescript-eslint/naming-convention` also allows PascalCase functions in
  `.tsx` (components).
- `sonarjs/prefer-read-only-props` makes props `Readonly<{ … }>`.

## 3. Banned by default (lint errors as instructions)

| Banned | Use instead |
| :--- | :--- |
| `dangerouslySetInnerHTML`, `innerHTML` | JSX children (React escapes them) |
| Array index as `key` | A stable id from the data |
| Class components, `forwardRef`, `<Context.Provider>`, `useContext` | Function components, `ref` as a prop, `<Context>`, `use()` |
| `setState` synchronously in an effect or during render | Derive the value while rendering, or set it from the event that changes it |
| `addEventListener`, `setInterval`, `setTimeout`, observers, or `fetch` in an effect with no cleanup | Remove, clear, disconnect, or abort in the effect's cleanup |
| A click handler on a `div`/`span` | A `button` (or the matching semantic element) |
| `role="status"` and other roles with a native tag | `<output>` and the native element |
| Bare browser globals (`name`, `status`, `event`, `history`, …) | A local, or `globalThis.<name>` |
| `fetch` without `signal` | `AbortSignal.any([signal, AbortSignal.timeout(ms)])` |

## 4. Data at the edge

One module (`src/web/api.ts` in the template) is the browser's only caller of
the server. It sets the timeout, reads JSON as `unknown`, and turns network
failures into values (`{ ok: false, status: 0 }`), so components never hold a
`try` and never leave a promise floating. Components start async work with
`void submit()` from an event handler.
