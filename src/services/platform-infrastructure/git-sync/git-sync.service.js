import BaseApi from '@services/base/api.service';
import { resolveSommaticBaseUrl } from '../../../config/sommatic-config';

/**
 * Git sync: preview (writes nothing), apply (writes the reviewed commit, optional publish) and export (Sommatic resource
 * as a repository file, writes nothing). Selection: { resource_id } | { key } | { path } plus { repository_id }.
 */
export default class PlatformInfrastructureGitSyncService extends BaseApi {
  constructor(args) {
    super({ ...args, settings: { timeout: 180000, ...(args?.settings || {}) } });

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      preview: '/platform-infrastructure/git-sync/preview',
      apply: '/platform-infrastructure/git-sync/apply',
      export: '/platform-infrastructure/git-sync/export',
      link: '/platform-infrastructure/git-sync/link',
    };
  }

  async preview(payload) {
    return this.post(payload, { endpoint: this.serviceEndpoints.preview });
  }

  async apply(payload) {
    return this.post(payload, { endpoint: this.serviceEndpoints.apply });
  }

  async export(payload) {
    return this.post(payload, { endpoint: this.serviceEndpoints.export });
  }

  async setLink(payload) {
    return this.post(payload, { endpoint: this.serviceEndpoints.link });
  }
}
