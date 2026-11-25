import BaseApi from '@services/base/api.service';
import { resolveSommaticBaseUrl } from '../../../../config/sommatic-config';

export default class CognitiveInfrastructureKnowledgeResourceService extends BaseApi {
  constructor(args) {
    super(args);

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      get: '/cognitive-infrastructure/cognitive-assets/knowledge-resource/',
      create: '/cognitive-infrastructure/cognitive-assets/knowledge-resource/',
      update: '/cognitive-infrastructure/cognitive-assets/knowledge-resource/',
      delete: '/cognitive-infrastructure/cognitive-assets/knowledge-resource/',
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

  async publish({ id, ...payload }) {
    return this.post(payload, { endpoint: `/cognitive-infrastructure/cognitive-assets/knowledge-resource/${id}/publish` });
  }
}
