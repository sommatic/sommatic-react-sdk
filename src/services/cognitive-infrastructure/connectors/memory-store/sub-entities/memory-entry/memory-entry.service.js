import BaseApi from '@services/base/api.service';
import { resolveSommaticBaseUrl } from '../../../../../../config/sommatic-config';

const ENDPOINT = '/cognitive-infrastructure/connectors/memory-store/entry/';

export default class CognitiveInfrastructureMemoryEntryService extends BaseApi {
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

  async review(payload) {
    return this.post(payload, { endpoint: `${ENDPOINT}review` });
  }

  async importMarkdown(payload) {
    return this.post(payload, { endpoint: `${ENDPOINT}import` });
  }

  async extract(payload) {
    return this.post(payload, { endpoint: `${ENDPOINT}extract` });
  }

  async move(payload) {
    return this.patch(payload, { endpoint: `${ENDPOINT}move` });
  }
}
