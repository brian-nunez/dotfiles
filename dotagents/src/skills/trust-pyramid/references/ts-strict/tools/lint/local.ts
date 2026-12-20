// The local plugin: one comment form, and the size and complexity limits with messages that name
// the fix.
import type { Rule } from 'eslint';
import { builtinRules } from 'eslint/use-at-your-own-risk';
import sonarjs from 'eslint-plugin-sonarjs';

const SPLIT = 'Split it into named functions (function name() {}), each doing one step.';
const BRANCHES =
  'Move each branch into a named function, return early, or replace an if/else if chain with a ' +
  'lookup object.';

const commentForm: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: { slashes: 'Write this comment as // lines; /** … */ is only for TSDoc.' },
  },
  create(context) {
    return {
      Program(): void {
        for (const comment of context.sourceCode.getAllComments()) {
          const { loc } = comment;
          if (
            comment.type === 'Block' &&
            !comment.value.startsWith('*') &&
            loc !== null &&
            loc !== undefined
          ) {
            context.report({ loc, messageId: 'slashes' });
          }
        }
      },
    };
  },
};

const SONARJS_RULES = new Map(Object.entries(sonarjs.rules));

function ruleOf(name: string): Rule.RuleModule {
  const found = name.startsWith('sonarjs/')
    ? SONARJS_RULES.get(name.slice('sonarjs/'.length))
    : builtinRules.get(name);
  if (found === undefined) {
    throw new Error(`tools/lint/local.ts wraps ${name}, which is no rule`);
  }
  return found;
}

function isContext(value: unknown): value is Rule.RuleContext {
  return typeof value === 'object' && value !== null && 'report' in value;
}

function withHintedMessages(meta: Rule.RuleMetaData, hint: string): Rule.RuleMetaData {
  const messages = new Map<string, string>();
  if (meta.messages !== undefined) {
    for (const [id, text] of Object.entries(meta.messages)) {
      messages.set(id, `${text} ${hint}`);
    }
  }
  return { ...meta, messages: Object.fromEntries(messages) };
}

// The rule `name`, with `hint` after each of its messages.
function withHint(name: string, hint: string): Rule.RuleModule {
  const rule = ruleOf(name);
  return {
    meta: withHintedMessages(rule.meta ?? {}, hint),
    create(context) {
      // sonarjs reports some findings with a message of its own instead of a messageId.
      function report(descriptor: Rule.ReportDescriptor): void {
        context.report(
          'message' in descriptor
            ? { ...descriptor, message: `${descriptor.message} ${hint}` }
            : descriptor,
        );
      }
      // The context's report is read-only, so the hinted context inherits from it instead.
      const hinted: unknown = Object.create(context, { report: { value: report } });
      if (!isContext(hinted)) {
        throw new Error(`tools/lint/local.ts could not wrap the context of ${name}`);
      }
      return rule.create(hinted);
    },
  };
}

export const local = {
  rules: {
    'comment-form': commentForm,
    complexity: withHint('complexity', BRANCHES),
    'cognitive-complexity': withHint('sonarjs/cognitive-complexity', BRANCHES),
    'max-depth': withHint(
      'max-depth',
      'Return or continue early, or move the inner block into a named function.',
    ),
    'max-lines-per-function': withHint('max-lines-per-function', SPLIT),
    'max-statements': withHint('max-statements', SPLIT),
    'no-duplicate-string': withHint(
      'sonarjs/no-duplicate-string',
      'Name the text once in a const and use the const.',
    ),
    'no-warning-comments': withHint(
      'no-warning-comments',
      'Do the work now or track it outside the code; a comment says why the code is as it is.',
    ),
  },
};
