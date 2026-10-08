import BaseApi from '@services/base/api.service';
import { resolveSommaticBaseUrl } from '../../../../config/sommatic-config';

export default class CognitiveInfrastructureDatasourceService extends BaseApi {
  constructor(args) {
    super(args);

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      get: '/cognitive-infrastructure/connectors/external-datasource/',
      create: '/cognitive-infrastructure/connectors/external-datasource/',
      update: '/cognitive-infrastructure/connectors/external-datasource/',
      delete: '/cognitive-infrastructure/connectors/external-datasource/',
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
