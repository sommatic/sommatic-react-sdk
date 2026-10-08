import BaseApi from '@services/base/api.service';
import { resolveSommaticBaseUrl } from '../../../../config/sommatic-config';

export default class CognitiveInfrastructureLLMInvocationService extends BaseApi {
  constructor(args) {
    super(args);

    this.serviceEndpoints = {
      baseUrl: resolveSommaticBaseUrl(),
      invoke: '/cognitive-assets/llm-provider/invoke',
    };
  }

  async invoke(payload) {
    return this.post(payload, { endpoint: this.serviceEndpoints.invoke });
  }
}
