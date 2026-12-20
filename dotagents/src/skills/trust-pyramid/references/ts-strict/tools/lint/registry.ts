// Every rule of every plugin a file group loads is on, unless off.ts turns it off with a reason;
// options.ts sets the rules that need settings. The config refuses to load on a name that is no
// rule, a rule both off and set, or an off rule with no reason. So a plugin upgrade turns its new
// rules on, and a renamed rule can't linger as a dead entry.
import type { Linter, Rule } from 'eslint';
import { builtinRules } from 'eslint/use-at-your-own-risk';

export type Plugin = Readonly<{ rules: Readonly<Record<string, Rule.RuleModule>> }>;
export type Plugins = Readonly<Record<string, Plugin>>;
export type Reasons = Readonly<Record<string, string>>;
export type Options = Readonly<Record<string, Linter.RuleEntry>>;
export type Group = Readonly<{
  hasCoreRules: boolean;
  plugins: Plugins;
  off: Reasons;
  options: Options;
}>;

// A rule that declares its languages lints scripts only if it lists js/js or every language.
function isScriptRule(rule: Rule.RuleModule): boolean {
  const languages: unknown = rule.meta?.languages;
  return !Array.isArray(languages) || languages.includes('js/js') || languages.includes('*');
}

// ESLint marks a deprecated rule with true or with an object that names its replacement.
export function isDeprecated(rule: Rule.RuleModule | undefined): boolean {
  const deprecated: unknown = rule?.meta?.deprecated;
  return deprecated !== undefined && deprecated !== false;
}

function isObject(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null;
}

function isRule(value: unknown): value is Rule.RuleModule {
  return isObject(value) && typeof value['create'] === 'function';
}

function isRuleMap(value: unknown): boolean {
  return isObject(value) && Object.values(value).every((rule) => isRule(rule));
}

function isPlugin(value: unknown): value is Plugin {
  return isObject(value) && isRuleMap(value['rules']);
}

// A plugin as loaded, checked to be one: plugins type themselves in different shapes.
export function plugin(name: string, value: unknown): Plugin {
  if (!isPlugin(value)) {
    throw new Error(`${name} did not load as an ESLint plugin with rules`);
  }
  return value;
}

function rulesOf(group: Group): ReadonlyMap<string, Rule.RuleModule> {
  const named: [string, Rule.RuleModule][] = group.hasCoreRules ? [...builtinRules] : [];
  for (const [prefix, loaded] of Object.entries(group.plugins)) {
    for (const [name, rule] of Object.entries(loaded.rules)) {
      if (isScriptRule(rule)) {
        named.push([`${prefix}/${name}`, rule]);
      }
    }
  }
  return new Map(named);
}

function problemsWith(known: ReadonlyMap<string, Rule.RuleModule>, group: Group): string[] {
  const problems: string[] = [];
  for (const [name, reason] of Object.entries(group.off)) {
    if (!known.has(name)) {
      problems.push(`off.ts names ${name}, which is no rule here: remove it.`);
    }
    if (reason.trim() === '') {
      problems.push(`off.ts turns ${name} off with no reason: write why.`);
    }
    if (Object.hasOwn(group.options, name)) {
      problems.push(`${name} is both off and set in options.ts: keep one.`);
    }
  }
  for (const name of Object.keys(group.options)) {
    if (!known.has(name)) {
      problems.push(`options.ts sets ${name}, which is no rule here: remove it.`);
    }
  }
  return problems;
}

function checked(group: Group): ReadonlyMap<string, Rule.RuleModule> {
  const known = rulesOf(group);
  const problems = problemsWith(known, group);
  if (problems.length > 0) {
    throw new Error(`The lint rule registry is inconsistent:\n${problems.join('\n')}`);
  }
  return known;
}

// The rules for one file group: every rule it loads is on, except the ones off with a reason.
export function decide(group: Group): Linter.RulesRecord {
  const rules: Linter.RulesRecord = {};
  for (const [name, rule] of checked(group)) {
    if (!isDeprecated(rule)) {
      rules[name] = 'error';
    }
  }
  for (const name of Object.keys(group.off)) {
    rules[name] = 'off';
  }
  return { ...rules, ...group.options };
}

// A narrower file group's changes to rules an earlier group decided. `plugins` and `hasCoreRules`
// name where the rules come from, so every name is still checked; nothing else is turned on.
export function restate(group: Group): Linter.RulesRecord {
  checked(group);
  const off = Object.fromEntries(Object.keys(group.off).map((name) => [name, 'off' as const]));
  return { ...off, ...group.options };
}
