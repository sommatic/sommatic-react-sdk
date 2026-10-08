import BaseApi from '../../base/api.service';
import { resolveSommaticBaseUrl } from '../../../config/sommatic-config';

export default class MessagingEnvelopeService extends BaseApi {
  constructor(args) {
    super(args);

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      get: '/messaging/envelope/',
      create: '/messaging/envelope/',
      update: '/messaging/envelope/',
      delete: '/messaging/envelope/',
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
