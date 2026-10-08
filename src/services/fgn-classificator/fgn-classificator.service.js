import BaseApi from '../base/api.service';
import { resolveSommaticBaseUrl } from '../../config/sommatic-config';

export default class FgnClassificatorService extends BaseApi {
  constructor(args) {
    super(args);

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      get: '/fgn/classificator/',
      create: '/fgn/classificator/',
      update: '/fgn/classificator/',
      delete: '/fgn/classificator/',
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
