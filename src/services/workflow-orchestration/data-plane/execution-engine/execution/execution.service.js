import BaseApi from '@services/base/api.service';
import { resolveSommaticBaseUrl } from '../../../../../config/sommatic-config';

export default class WorkflowOrchestrationExecutionService extends BaseApi {
  constructor(args) {
    super(args);

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      executeWorkflow: '/workflow-orchestration/data-plane/execution-engine/execution/workflow',
      executeNode: '/workflow-orchestration/data-plane/execution-engine/execution/node',
      evaluateExpression: '/workflow-orchestration/data-plane/execution-engine/execution/expression',
      previewNode: '/workflow-orchestration/data-plane/execution-engine/execution/node/preview',
    };
  }

  async executeWorkflow(payload) {
    return this.post(payload, { endpoint: this.serviceEndpoints.executeWorkflow });
  }

  async executeNode(payload) {
    return this.post(payload, { endpoint: this.serviceEndpoints.executeNode });
  }

  async evaluateExpression(payload) {
    return this.post(payload, { endpoint: this.serviceEndpoints.evaluateExpression });
  }

  // Runs one pure data node with sample data (nothing persisted): { operator_slug, config, input, graph }.
  async previewNode(payload) {
    return this.post(payload, { endpoint: this.serviceEndpoints.previewNode });
  }
}
