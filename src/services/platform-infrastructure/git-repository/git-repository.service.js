import BaseApi from '@services/base/api.service';
import { resolveSommaticBaseUrl } from '../../../config/sommatic-config';

const BASE_PATH = '/platform-infrastructure/git-repository/';

const definedParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''));

/**
 * Git repository connections (read-only). Git operations reach the provider, so they get a longer timeout.
 */
export default class PlatformInfrastructureGitRepositoryService extends BaseApi {
  constructor(args) {
    super({ ...args, settings: { timeout: 120000, ...(args?.settings || {}) } });

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      get: BASE_PATH,
      create: BASE_PATH,
      update: BASE_PATH,
      delete: BASE_PATH,
    };
  }

  async getByParameters(data) {
    return super.getByParameters(data);
  }

  async update(data) {
    return super.update(data);
  }

  async create(data) {
    return super.create(data);
  }

  async delete(data) {
    return super.delete(data);
  }

  async test({ id, ref }) {
    return this.get(definedParams({ ref }), `${BASE_PATH}${id}/test`);
  }

  async tree({ id, path, ref }) {
    return this.get(definedParams({ path, ref }), `${BASE_PATH}${id}/tree`);
  }

  async package({ id, path, ref }) {
    return this.get(definedParams({ path, ref }), `${BASE_PATH}${id}/package`);
  }
}
