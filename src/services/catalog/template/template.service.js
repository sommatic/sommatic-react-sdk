import BaseApi from '@services/base/api.service';
import { resolveSommaticBaseUrl } from '../../../config/sommatic-config';

const BASE_PATH = '/catalog/template/';

/**
 * Templates of the catalog: official ones and the organization's own, for workflows, knowledge, agents and other entities.
 */
export default class CatalogTemplateService extends BaseApi {
  constructor(args) {
    super(args);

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
}
