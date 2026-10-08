import BaseApi from '@services/base/api.service';
import { resolveSommaticBaseUrl } from '../../../../../config/sommatic-config';

export default class WorkflowOrchestrationTriggerService extends BaseApi {
  constructor(args) {
    super(args);

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      get: '/workflow-orchestration/control-plane/trigger-configuration/trigger/',
      create: '/workflow-orchestration/control-plane/trigger-configuration/trigger/',
      update: '/workflow-orchestration/control-plane/trigger-configuration/trigger/',
      delete: '/workflow-orchestration/control-plane/trigger-configuration/trigger/',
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
