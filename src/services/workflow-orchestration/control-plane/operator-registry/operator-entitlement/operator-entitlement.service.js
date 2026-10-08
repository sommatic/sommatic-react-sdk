import BaseApi from '@services/base/api.service';
import { resolveSommaticBaseUrl } from '../../../../../config/sommatic-config';

export default class WorkflowOrchestrationOperatorEntitlementService extends BaseApi {
  constructor(args) {
    super(args);

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      get: '/workflow-orchestration/control-plane/operator-registry/operator-entitlement/',
      grantEntitlement: '/workflow-orchestration/control-plane/operator-registry/operator-entitlement/grant',
      revokeEntitlement: '/workflow-orchestration/control-plane/operator-registry/operator-entitlement/revoke',
    };
  }

  async getByParameters(data) {
    return super.getByParameters(data);
  }

  async grantEntitlement(data) {
    return this.post(data, { endpoint: this.serviceEndpoints.grantEntitlement });
  }

  async revokeEntitlement(data) {
    return this.post(data, { endpoint: this.serviceEndpoints.revokeEntitlement });
  }
}
