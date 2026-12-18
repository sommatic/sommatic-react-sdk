import BaseApi from '@services/base/api.service';
import { resolveSommaticBaseUrl } from '../../../../../../config/sommatic-config';

const ENDPOINT = '/cognitive-infrastructure/connectors/memory-store/project-link/';

export default class CognitiveInfrastructureMemoryStoreProjectLinkService extends BaseApi {
  constructor(args) {
    super(args);

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      get: ENDPOINT,
      create: ENDPOINT,
      update: ENDPOINT,
      delete: ENDPOINT,
    };
  }

  async getByParameters(data) {
    return super.getByParameters(data);
  }

  async create(data) {
    return super.create(data);
  }

  async update(data) {
    return super.update(data);
  }

  async delete(data) {
    return super.delete(data);
  }
}
