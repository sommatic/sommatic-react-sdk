import BaseApi from '@services/base/api.service';
import { resolveSommaticBaseUrl } from '../../../../config/sommatic-config';

export default class CognitiveInfrastructureLLMProviderService extends BaseApi {
  constructor(args) {
    super(args);

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      get: '/cognitive-infrastructure/cognitive-assets/llm-provider/',
      create: '/cognitive-infrastructure/cognitive-assets/llm-provider/',
      update: '/cognitive-infrastructure/cognitive-assets/llm-provider/',
      delete: '/cognitive-infrastructure/cognitive-assets/llm-provider/',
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
