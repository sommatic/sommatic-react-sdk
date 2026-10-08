const configuration = { baseUrl: '' };

const readEnvironmentBaseUrl = () => {
  // Spelled out in full so the host's Vite build still replaces it; outside Vite it throws and falls back to ''.
  try {
    return import.meta.env.VITE_APP_BACKEND_URL || '';
  } catch {
    return '';
  }
};

/**
 * Points every Sommatic service and stream at the host's backend. Call it once, before the first render.
 * Without it, the SDK keeps reading `VITE_APP_BACKEND_URL`.
 *
 * @param {object} options
 * @param {string} [options.baseUrl] - The host backend that proxies Sommatic.
 */
export const configureSommatic = ({ baseUrl = '' } = {}) => {
  configuration.baseUrl = baseUrl;
};

export const resolveSommaticBaseUrl = () => configuration.baseUrl || readEnvironmentBaseUrl();
