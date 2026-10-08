import BaseStream from '../../base/base-stream.service';
import { resolveSommaticBaseUrl } from '../../../config/sommatic-config';

export default class WorkflowOrchestrationExecutionStreamService extends BaseStream {
  constructor(args) {
    super(args);

    this.streamEndpoints = {
      baseUrl: args?.baseUrl || resolveSommaticBaseUrl() || '',
      stream: '/workflow-orchestration/execution/stream',
    };
  }
}
