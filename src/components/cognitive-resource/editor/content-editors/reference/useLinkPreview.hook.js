import { useEffect, useRef, useState } from 'react';
import { CognitiveInfrastructureKnowledgeResourceService } from '@services';

import { isWebAddress } from './reference.utils.js';

const DEBOUNCE_MS = 600;
const IDLE = { status: 'idle', preview: null };

// The page behind a URL as the backend reads it (`title`, `description`, `image`, `site_name`, `icon`, `domain`),
// checked a moment after the URL stops changing. Status: `idle`, `checking`, `ready`, `empty` (the page publishes
// nothing to show) or `failed` (the page or the service could not be reached).
export default function useLinkPreview(url) {
  const [state, setState] = useState(IDLE);
  const requestRef = useRef(0);

  useEffect(() => {
    requestRef.current += 1;
    const request = requestRef.current;
    const address = (url || '').trim();

    if (!isWebAddress(address)) {
      setState(IDLE);
      return undefined;
    }

    setState({ status: 'checking', preview: null });
    const timer = setTimeout(async () => {
      const response = await new CognitiveInfrastructureKnowledgeResourceService().getByParameters({
        queryselector: 'link-preview',
        url: address,
      });
      if (request !== requestRef.current) {
        return;
      }

      if (!response?.success) {
        setState({ status: 'failed', preview: null });
        return;
      }

      const preview = response.result;
      const hasPreview = Boolean(preview && (preview.title || preview.description || preview.image));
      setState(hasPreview ? { status: 'ready', preview } : { status: 'empty', preview: null });
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [url]);

  return state;
}
