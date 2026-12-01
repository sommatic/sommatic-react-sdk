import React, { createContext, useContext, useMemo } from 'react';
import { SOMMATIC_LABELS } from './dictionaries/index.js';
import { DEFAULT_LOCALE, interpolate, mergeLabels, normalizeLocale, toIntlLocale } from './labels.helpers.js';

const buildLocaleValue = (locale, labels) => ({
  locale,
  intlLocale: toIntlLocale(locale),
  labels,
  format: interpolate,
});

const DEFAULT_LOCALE_VALUE = buildLocaleValue(DEFAULT_LOCALE, SOMMATIC_LABELS[DEFAULT_LOCALE]);

const SommaticLocaleContext = createContext(DEFAULT_LOCALE_VALUE);

// Without a `locale` the provider inherits its parent's. Overrides merge over the parent's labels while the locale is
// the same; a provider that switches locale starts from that locale's dictionary, since the parent's overrides were
// written for another language.
export function SommaticLocaleProvider({ locale, labels, children }) {
  const parent = useContext(SommaticLocaleContext);
  const resolvedLocale = locale ? normalizeLocale(locale, SOMMATIC_LABELS) : parent.locale;
  const overridesKey = JSON.stringify(labels ?? null);

  const value = useMemo(() => {
    const base = resolvedLocale === parent.locale ? parent.labels : SOMMATIC_LABELS[resolvedLocale];
    return buildLocaleValue(resolvedLocale, mergeLabels(base, labels));
  }, [parent, resolvedLocale, overridesKey]);

  return <SommaticLocaleContext.Provider value={value}>{children}</SommaticLocaleContext.Provider>;
}

export const useSommaticLocale = () => useContext(SommaticLocaleContext);

// The labels of one namespace (`chat`, `flows`, `tasks`, ...) plus the active locale and the `{name}` formatter.
export const useSommaticLabels = (namespace) => {
  const value = useContext(SommaticLocaleContext);

  return useMemo(() => {
    if (!namespace) {
      return value;
    }

    return { ...value, labels: value.labels[namespace] || {} };
  }, [value, namespace]);
};

// Public components take `locale` and `labels` (the overrides of their own namespace) and pass them down to every
// descendant through a scoped provider.
export const withSommaticLocale = (Component, namespace) => {
  const WithSommaticLocale = ({ locale, labels, ...props }) => (
    <SommaticLocaleProvider locale={locale} labels={labels && namespace ? { [namespace]: labels } : labels}>
      <Component {...props} />
    </SommaticLocaleProvider>
  );

  WithSommaticLocale.displayName = `WithSommaticLocale(${Component.displayName || Component.name || 'Component'})`;

  return WithSommaticLocale;
};
