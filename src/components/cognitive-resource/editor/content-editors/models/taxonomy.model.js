import { blockId } from '../../../cognitiveResource.utils.js';
import { interpolate } from '../../../../../i18n/labels.helpers.js';
import { asArray, asString, isObject, preservedPartsOf } from './model.helpers.js';

const comparable = (text) => asString(text).trim().toLocaleLowerCase();

// Entries keep every field the editor does not manage (routing gates, labels, deeper levels): only the edited fields
// are normalized.
const subcategoryOf = (sub) => {
  if (typeof sub === 'string') {
    return { id: '', name: sub, description: '' };
  }
  return isObject(sub)
    ? { ...sub, id: asString(sub.id), name: asString(sub.name), description: asString(sub.description) }
    : null;
};

const categoryOf = (category) => ({
  ...category,
  id: asString(category.id),
  name: asString(category.name),
  description: asString(category.description),
  subcategories: asArray(category.subcategories).map(subcategoryOf).filter(Boolean),
});

// Ids are unique across the whole taxonomy: an entry without an id, or repeating one already used, gets a new one.
const withUniqueIds = (categories, categoryIdFor, subcategoryIdFor) => {
  const seen = new Set();
  const claim = (id, fallback) => {
    const unique = id && !seen.has(id) ? id : fallback();
    seen.add(unique);
    return unique;
  };
  return categories.map((category, categoryIndex) => {
    const id = claim(category.id, () => categoryIdFor(categoryIndex));
    const subcategories = category.subcategories.map((sub, subIndex) => ({
      ...sub,
      id: claim(sub.id, () => subcategoryIdFor(id, subIndex)),
    }));
    return { ...category, id, subcategories };
  });
};

/**
 * The categories of a taxonomy content, each with its subcategories, all with ids. Content saved before ids existed
 * gets ids from its positions, so the editor and the navigation agree on them until the first edit stores them.
 */
export const taxonomyCategoriesOf = (content) => {
  const categories = content?.structured_data?.categories;
  if (!Array.isArray(categories)) {
    return [];
  }
  return withUniqueIds(
    categories.filter(isObject).map(categoryOf),
    (index) => `cat_p${index}`,
    (categoryId, index) => `${categoryId}_s${index}`,
  );
};

// A taxonomy stored without a `categories` list but with a structure of its own: kept as written and edited in the
// code view.
export const isCustomTaxonomyContent = (content) => {
  const structured = content?.structured_data;
  return isObject(structured) && !Array.isArray(structured.categories) && Object.keys(structured).length > 0;
};

// The taxonomy content with `categories` in place of its categories.
export const withTaxonomyCategories = (content, categories) => ({
  ...content,
  format: 'json',
  structured_data: { ...content?.structured_data, categories },
});

/**
 * Names a classifier could confuse, as `{ [id]: issue }`:
 * - `{ kind: 'category' }`: a category named like an earlier category;
 * - `{ kind: 'sibling' }`: a subcategory named like an earlier one of the same category;
 * - `{ kind: 'elsewhere', category }`: a subcategory named like one of another category, which it names;
 * - `{ kind: 'alsoCategory' }`: a subcategory named like a category.
 */
export const taxonomyDuplicatesOf = (categories = []) => {
  const issues = {};
  const categoryNames = new Set();
  const subcategoryOwners = new Map();

  categories.forEach((category) => {
    const name = comparable(category.name);
    if (name && categoryNames.has(name)) {
      issues[category.id] = { kind: 'category' };
    }
    if (name) {
      categoryNames.add(name);
    }
  });

  const subcategoryIssueOf = (name, owner, category) => {
    if (categoryNames.has(name)) {
      return { kind: 'alsoCategory' };
    }
    if (!owner) {
      return null;
    }
    return owner.id === category.id ? { kind: 'sibling' } : { kind: 'elsewhere', category: owner.name };
  };

  categories.forEach((category) => {
    category.subcategories.forEach((sub) => {
      const name = comparable(sub.name);
      if (!name) {
        return;
      }
      const owner = subcategoryOwners.get(name);
      const issue = subcategoryIssueOf(name, owner, category);
      if (issue) {
        issues[sub.id] = issue;
      }
      if (!owner) {
        subcategoryOwners.set(name, category);
      }
    });
  });

  return issues;
};

// Taxonomy: categories, each with a description and subcategories.
const taxonomyModel = {
  empty: () => ({ format: 'json', structured_data: { categories: [] } }),
  normalize: (raw) => {
    if (isCustomTaxonomyContent(raw)) {
      return { ...raw, format: 'json', structured_data: raw.structured_data };
    }
    const categories = Array.isArray(raw) ? raw : (raw?.structured_data?.categories ?? raw?.categories);
    if (!Array.isArray(categories) || categories.some((category) => !isObject(category))) {
      return null;
    }
    const normalized = withUniqueIds(
      categories.map(categoryOf),
      () => blockId('cat'),
      () => blockId('sub'),
    );
    const { content, structured } = preservedPartsOf(raw, 'categories');
    return { ...content, format: 'json', structured_data: { ...structured, categories: normalized } };
  },
  outlineOf: (content, labels = {}) => {
    const categories = taxonomyCategoriesOf(content);
    const duplicates = taxonomyDuplicatesOf(categories);
    return categories.map((category, index) => ({
      id: category.id,
      label: category.name.trim() || interpolate(labels.common?.categoryFallback || '{index}', { index: index + 1 }),
      count: category.subcategories.length,
      ...(category.id in duplicates ? { tone: 'warning' } : {}),
    }));
  },
};

export default taxonomyModel;
