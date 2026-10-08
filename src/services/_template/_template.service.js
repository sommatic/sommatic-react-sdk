import BaseApi from '../base/api.service';
import { resolveSommaticBaseUrl } from '../../config/sommatic-config';

export default class TemplateService extends BaseApi {
  constructor(args) {
    super(args);

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      get: '/_template/',
      create: '/_template/',
      update: '/_template/',
      delete: '/_template/',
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
