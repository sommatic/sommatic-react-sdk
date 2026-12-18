import { useEffect, useMemo, useRef, useState } from 'react';

import { ConversationExecutionService } from '@services';
import { toToolDefinitions } from '../../../features/command-center/hooks/useCommandCenterAgent';

const DEFAULT_CHARACTERS_PER_TOKEN = 4;
const REFRESH_DEBOUNCE_MS = 400;

const normalizeForClientContext = (attachments) =>
  attachments.map((file) => ({
    name: file.name || null,
    url: file.content,
    mime: file.type || null,
    kind: null,
  }));

// Measures how the next request would fill the selected model's context window.
// The backend estimates everything except the draft (system instructions,
// commands, page context, history, attachments); the draft is counted here on
// every keystroke so the indicator moves while the user types.
export function useContextUsage({
  organizationId,
  provider,
  conversationId,
  draftText,
  attachments,
  manualInference,
  commands,
  buildClientContext,
  refreshKey,
}) {
  const [baseline, setBaseline] = useState(null);
  const [loading, setLoading] = useState(false);
  const abortControllerRef = useRef(null);

  const readyAttachments = useMemo(
    () => (attachments || []).filter((file) => file.content && !file.isUploading),
    [attachments],
  );
  const attachmentsKey = readyAttachments.map((file) => file.id || file.content).join('|');
  const commandsKey = manualInference ? (commands || []).map((command) => command.id).join('|') : '';

  const buildEnvelope = () => {
    if (!manualInference) {
      return {
        organization_id: organizationId,
        conversation_id: conversationId || '',
        llm_provider_id: provider.id,
        attachments: readyAttachments,
      };
    }

    return {
      type: 'command-center.request',
      organization_id: organizationId,
      context: {
        session_id: conversationId || null,
        client: buildClientContext ? buildClientContext(normalizeForClientContext(readyAttachments)) : null,
      },
      payload: {
        llm_provider_id: provider.id,
        conversation_id: conversationId || '',
        tool_definitions: toToolDefinitions(commands || []),
        attachments: readyAttachments,
      },
    };
  };

  const fetchBaseline = async () => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setLoading(true);

    try {
      const response = await new ConversationExecutionService().estimateContext(buildEnvelope(), controller.signal);

      if (controller.signal.aborted) {
        return;
      }

      setBaseline(response?.success ? response.result : null);
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }
      console.error('[ContextUsage] Failed to estimate context', error);
      setBaseline(null);
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (!organizationId || !provider?.id) {
      setBaseline(null);
      return undefined;
    }

    const timer = setTimeout(fetchBaseline, REFRESH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [organizationId, provider?.id, conversationId, attachmentsKey, commandsKey, manualInference, refreshKey]);

  useEffect(() => () => abortControllerRef.current?.abort(), []);

  return useMemo(() => {
    const contextWindow = Number(baseline?.context_window ?? provider?.input_token_limit) || 0;
    const charactersPerToken = baseline?.estimation?.characters_per_token || DEFAULT_CHARACTERS_PER_TOKEN;
    const draftTokens = Math.ceil(String(draftText || '').length / charactersPerToken);

    if (!baseline) {
      return {
        loading,
        ready: false,
        contextWindow,
        usedTokens: draftTokens,
        categories: [],
        lastTurnUsage: null,
      };
    }

    const categories = (baseline.categories || []).map((category) =>
      category.key === 'message' ? { ...category, tokens: category.tokens + draftTokens } : category,
    );
    const usedTokens = categories.reduce((total, category) => total + (category.tokens || 0), 0);

    return {
      loading,
      ready: true,
      contextWindow,
      usedTokens,
      categories,
      lastTurnUsage: baseline.last_turn_usage || null,
    };
  }, [baseline, loading, draftText, provider?.input_token_limit]);
}
