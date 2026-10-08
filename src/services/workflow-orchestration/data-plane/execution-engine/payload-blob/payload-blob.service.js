import BaseApi from '@services/base/api.service';
import { resolveSommaticBaseUrl } from '../../../../../config/sommatic-config';

export default class WorkflowOrchestrationPayloadBlobService extends BaseApi {
  constructor(args) {
    super(args);

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      get: '/workflow-orchestration/data-plane/execution-engine/payload-blob/',
    };
  }

  async getByParameters(data) {
    return super.getByParameters(data);
  }
}
