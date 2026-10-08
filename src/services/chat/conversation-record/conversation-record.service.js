import BaseApi from '../../base/api.service';
import { resolveSommaticBaseUrl } from '../../../config/sommatic-config';

export default class ConversationRecordService extends BaseApi {
  constructor(args) {
    super(args);

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      get: '/chat/conversation/sub-entities/conversation-record/',
      create: '/chat/conversation/sub-entities/conversation-record/',
      update: '/chat/conversation/sub-entities/conversation-record/',
      delete: '/chat/conversation/sub-entities/conversation-record/',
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
