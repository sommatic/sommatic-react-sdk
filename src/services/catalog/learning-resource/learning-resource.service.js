import BaseApi from '@services/base/api.service';
import { resolveSommaticBaseUrl } from '../../../config/sommatic-config';

const BASE_PATH = '/catalog/learning-resource/';

/**
 * Learning resources of the catalog (videos, courses, articles) referenced in their external system.
 */
export default class CatalogLearningResourceService extends BaseApi {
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
