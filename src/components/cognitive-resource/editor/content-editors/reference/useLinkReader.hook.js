import { useEffect, useState } from 'react';
import { CognitiveInfrastructureKnowledgeResourceService } from '@services';

import { isWebAddress, readerBlocksOf } from './reference.utils.js';

const IDLE = { status: 'idle', blocks: [], title: '' };

// The readable text of a source, block by block, while `enabled`. Status: `idle`, `loading`, `ready` or `failed`.
export default function useLinkReader(url, enabled) {
  const [state, setState] = useState(IDLE);

  useEffect(() => {
    const address = (url || '').trim();
    if (!enabled || !isWebAddress(address)) {
      setState(IDLE);
      return undefined;
    }

    let current = true;
    setState({ ...IDLE, status: 'loading' });

    const read = async () => {
      const response = await new CognitiveInfrastructureKnowledgeResourceService().getByParameters({
        queryselector: 'link-reader',
        url: address,
      });
      if (!current) {
        return;
      }

      if (!response?.success) {
        setState({ ...IDLE, status: 'failed' });
        return;
      }
      setState({ status: 'ready', blocks: readerBlocksOf(response.result), title: response.result?.title || '' });
    };
    read();

    return () => {
      current = false;
    };
  }, [url, enabled]);

  return state;
}
