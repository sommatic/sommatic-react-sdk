import BaseApi from '@services/base/api.service';
import { resolveSommaticBaseUrl } from '../../../../../config/sommatic-config';

export default class WorkflowOrchestrationFlowInstanceResultService extends BaseApi {
  constructor(args) {
    super(args);

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      get: '/workflow-orchestration/data-plane/execution-engine/flow-instance-result/',
      create: '/workflow-orchestration/data-plane/execution-engine/flow-instance-result/',
      update: '/workflow-orchestration/data-plane/execution-engine/flow-instance-result/',
      delete: '/workflow-orchestration/data-plane/execution-engine/flow-instance-result/',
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
