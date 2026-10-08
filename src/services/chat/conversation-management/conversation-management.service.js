import BaseApi from '../../base/api.service';
import { resolveSommaticBaseUrl } from '../../../config/sommatic-config';

export default class ConversationManagementService extends BaseApi {
  constructor(args) {
    super(args);

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      get: '/chat/conversation/management/',
      create: '/chat/conversation/management/',
      update: '/chat/conversation/management/',
      delete: '/chat/conversation/management/',
    };
  }

  async getByParameters(data) {
    const response = await super.getByParameters(data);

    if (data?.queryselector === 'search') {
      console.log('[OmniSearch][ConversationManagement] query:', data?.search, '| response:', response);
      return response?.result;
    }

    return response;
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
