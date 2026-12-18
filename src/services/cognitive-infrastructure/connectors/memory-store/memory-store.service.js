import BaseApi from '@services/base/api.service';
import { resolveSommaticBaseUrl } from '../../../../config/sommatic-config';

export default class CognitiveInfrastructureMemoryStoreService extends BaseApi {
  constructor(args) {
    super(args);

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      get: '/cognitive-infrastructure/connectors/memory-store/',
      create: '/cognitive-infrastructure/connectors/memory-store/',
      update: '/cognitive-infrastructure/connectors/memory-store/',
      delete: '/cognitive-infrastructure/connectors/memory-store/',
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

  async recall(payload) {
    return this.post(payload, { endpoint: '/cognitive-infrastructure/connectors/memory-store/recall' });
  }

  async reflect(payload) {
    return this.post(payload, { endpoint: '/cognitive-infrastructure/connectors/memory-store/reflect' });
  }

  async consolidate(payload) {
    return this.post(payload, { endpoint: '/cognitive-infrastructure/connectors/memory-store/consolidate' });
  }
}
