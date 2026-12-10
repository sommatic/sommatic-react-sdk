import { policyEditorLabels } from '../../../../../i18n/dictionaries/cognitive-resource-editors/policy.labels.js';

const CONTEXT_CHARS = 32;
const DETERMINISTIC = ['keywords', 'regex'];
const TARGET_OPTION = { input: 'user_input', output: 'model_output' };

// Preset option values are stored in the language the preset was applied in, so they are recognized in any locale.
const optionKeysOf = (fieldKey) =>
  Object.values(policyEditorLabels).reduce((keys, locale) => {
    Object.entries(locale.policyEditor.presetOptions[fieldKey] || {}).forEach(([key, label]) => {
      keys[label.toLowerCase()] = key;
      keys[key] = key;
    });
    return keys;
  }, {});

const DETECTION_KEYS = optionKeysOf('detection');
const APPLIES_TO_KEYS = optionKeysOf('applies_to');

const optionOf = (lookup, value) =>
  lookup[
    String(value || '')
      .trim()
      .toLowerCase()
  ] || null;

// Detection the rule tester can run by itself. Any other value, empty included, means the AI judges the rule; older
// policies may still hold "Classifier" or "LLM judge", which mean the same.
export const isTestableDetection = (value) => DETERMINISTIC.includes(optionOf(DETECTION_KEYS, value));

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// `/body/flags` keeps its flags; a bare pattern is case-insensitive. An invalid pattern answers `null`.
const regExpOf = (pattern, detection) => {
  if (detection === 'keywords') {
    return new RegExp(escapeRegExp(pattern), 'i');
  }
  const literal = pattern.match(/^\/(.+)\/([a-z]*)$/);
  try {
    return literal ? new RegExp(literal[1], literal[2]) : new RegExp(pattern, 'i');
  } catch {
    return null;
  }
};

const snippetOf = (text, index, length) => {
  const start = Math.max(0, index - CONTEXT_CHARS);
  const end = Math.min(text.length, index + length + CONTEXT_CHARS);
  return {
    before: `${start > 0 ? '…' : ''}${text.slice(start, index)}`,
    match: text.slice(index, index + length),
    after: `${text.slice(index + length, end)}${end < text.length ? '…' : ''}`,
  };
};

const appliesToTarget = (rule, target) => {
  const option = optionOf(APPLIES_TO_KEYS, rule.values?.applies_to);
  return !option || option === TARGET_OPTION[target];
};

/**
 * Checks `text` against the rules of a policy without any model: rules detected by keywords or a regular expression
 * are matched with their `patterns`; the rest are listed as evaluated when the policy runs with AI. `target` is
 * `input` (a user message) or `output` (a model response) and skips rules that apply only to the other one.
 * Answers `{ checked, triggered: [{ rule, before, match, after }], aiEvaluated, incomplete, invalidPatterns: [{ rule, pattern }] }`,
 * where `checked` counts the rules matched against the text.
 */
export const evaluatePolicyText = (structured, text, target) => {
  const result = { checked: 0, triggered: [], aiEvaluated: [], incomplete: [], invalidPatterns: [] };
  const rules = (structured?.groups || []).flatMap((group) => group.rules || []);

  rules
    .filter((rule) => appliesToTarget(rule, target))
    .forEach((rule) => {
      const detection = optionOf(DETECTION_KEYS, rule.values?.detection);
      if (!DETERMINISTIC.includes(detection)) {
        result.aiEvaluated.push(rule);
        return;
      }

      const patterns = (Array.isArray(rule.values?.patterns) ? rule.values.patterns : [rule.values?.patterns])
        .map((pattern) => String(pattern ?? '').trim())
        .filter(Boolean);
      if (!patterns.length) {
        result.incomplete.push(rule);
        return;
      }
      result.checked += 1;

      const hit = patterns.reduce((found, pattern) => {
        if (found) {
          return found;
        }
        const expression = regExpOf(pattern, detection);
        if (!expression) {
          result.invalidPatterns.push({ rule, pattern });
          return null;
        }
        const match = expression.exec(text);
        return match && match[0] ? snippetOf(text, match.index, match[0].length) : null;
      }, null);

      if (hit) {
        result.triggered.push({ rule, ...hit });
      }
    });

  return result;
};
