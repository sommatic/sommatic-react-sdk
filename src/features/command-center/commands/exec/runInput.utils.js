const isPlainObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

const hasOwn = (target, key) => Object.prototype.hasOwnProperty.call(target, key);

const normalizeKey = (key) =>
  String(key)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

// Every leaf of the example as a path: { refund: { amount: 45 } } gives [['refund', 'amount']].
const leafPathsOf = (value, prefix = []) => {
  if (!isPlainObject(value) || !Object.keys(value).length) {
    return [prefix];
  }

  return Object.entries(value).flatMap(([key, child]) => leafPathsOf(child, [...prefix, key]));
};

// The nested field a caller key names: its whole path ('refund.amount', 'refund_amount', 'refundAmount') or, when only
// one nested field ends with it, its last name ('amount'). Null when nothing or more than one field matches.
const nestedPathFor = (example, key) => {
  const nestedLeaves = leafPathsOf(example).filter((path) => path.length > 1);
  const wanted = normalizeKey(key);

  const byWholePath = nestedLeaves.filter((path) => normalizeKey(path.join('')) === wanted);
  if (byWholePath.length === 1) {
    return byWholePath[0];
  }

  const byLastName = nestedLeaves.filter((path) => normalizeKey(path[path.length - 1]) === wanted);
  if (byLastName.length === 1) {
    return byLastName[0];
  }

  return null;
};

const setAt = (target, [head, ...rest], value) => {
  if (!rest.length) {
    return { ...target, [head]: value };
  }

  return { ...target, [head]: setAt(isPlainObject(target[head]) ? target[head] : {}, rest, value) };
};

const placeValue = (target, key, value) => {
  if (hasOwn(target, key) && isPlainObject(target[key]) && isPlainObject(value)) {
    return { ...target, [key]: placeRunInput(target[key], value) };
  }

  if (hasOwn(target, key)) {
    return { ...target, [key]: value };
  }

  const path = nestedPathFor(target, key);
  if (!path) {
    return { ...target, [key]: value };
  }

  return setAt(target, path, value);
};

/**
 * The example payload of a trigger node. Older saves wrap the operator's params in extra `{ operatorSlug, config }`
 * layers; they are unwrapped as the orchestrator does before reading `payload_template`.
 *
 * @param {Object} [triggerNode] - A draft node of the workflow.
 * @returns {Object|null} The example payload, or null when the node has none.
 */
export const triggerExampleOf = (triggerNode) => {
  let config = triggerNode?.config;
  for (let depth = 0; depth < 10 && isPlainObject(config?.config) && ('operatorSlug' in config || 'operatorId' in config); depth++) {
    config = config.config;
  }

  return isPlainObject(config?.payload_template) ? config.payload_template : null;
};

/**
 * The input of a run: the trigger's example with the caller's values put where the example keeps them.
 *
 * A value replaces the field of the same name; an object is merged field by field, so the fields it leaves out keep
 * the example's values; a name the example only has nested ('amount' for `refund.amount`) goes to that field. A name
 * that matches no field, or more than one, is added at the top level.
 *
 * @param {Object} [example] - The trigger's example payload.
 * @param {Object} [input] - The values the caller asked for.
 * @returns {Object} A new object; neither argument is changed.
 */
export const placeRunInput = (example, input) => {
  const base = isPlainObject(example) ? structuredClone(example) : {};
  if (!isPlainObject(input)) {
    return base;
  }

  return Object.entries(input).reduce((result, [key, value]) => placeValue(result, key, value), base);
};
