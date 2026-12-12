import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@veripass/react-sdk';

import { createEntityRecord, fetchEntityCollection } from '@services/utils/entityServiceAdapter';
import ChatBubble from './ChatBubble.component';
import SystemResponse from './SystemResponse.component';
import StreamingIndicator from './StreamingIndicator.component';
import ThoughtProcess from './ThoughtProcess.component';
import CognitiveEntryComponent from './CognitiveEntry.component';
import AppOutputCard from './AppOutputCard.component';
import { synthesisSourceOf } from './appOutputSynthesis.utils.js';
import AppEscalatedCard from '../command-center/AppEscalatedCard.component';
import BubbleHelpers from './BubbleHelpers.component';
import { useCommandCenter } from '../../features/command-center/hooks/useCommandCenter.hook';
import { useSommaticLabels } from '../../i18n/SommaticLocale.context.jsx';
import styled from 'styled-components';

const SidebarSection = styled.section`
  min-height: 0;
  background-color: ${({ $page }) => ($page ? 'transparent' : 'var(--sommatic-bg-page, #ebeff2)')};

  scrollbar-width: thin;
  scrollbar-color: #5d4a7d transparent;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
    border-radius: 10px;
  }

  &::-webkit-scrollbar-thumb {
    background: #5d4a7d;
    border-radius: 10px;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: #4e3875;
  }
`;

// Page-mode composer footer. Sticky to the viewport bottom with a two-layer
// `::after` gradient that fades scrolling content into the page background
// (--ct-body-bg) instead of cutting it off with a hard edge. Ported verbatim
// from the original ConversationManagementEdit StickyFooter so the page keeps
// the same soft-fade look it had before this view was unified into the SDK.
// A finished app embed stays on screen as a record of what it showed, but it can no longer be used: an app
// may change data, so nothing inside it receives clicks, focus or keys.
const AppEmbedFrame = styled.div`
  ${({ $readOnly }) => ($readOnly ? 'pointer-events: none; user-select: none;' : '')}
`;

const AppEmbedReadOnlyNote = styled.p`
  margin: 6px 0 0;
  font-size: 0.75rem;
  color: var(--ct-secondary-color, #6c757d);
`;

const PageComposerFooter = styled.section`
  position: sticky;
  bottom: 0;
  z-index: 2;

  &::after {
    content: '';
    position: absolute;
    inset: var(--content-fade-top, 0) 0 0 0;
    left: 0;
    width: 100%;
    z-index: -1;
    pointer-events: none;
    background:
      linear-gradient(to bottom, color-mix(in srgb, var(--ct-body-bg) 0%, transparent), var(--ct-body-bg)),
      linear-gradient(to bottom, transparent 55px, var(--ct-body-bg) 55px);
    background-size:
      100% 55px,
      100% 100%;
    background-position: top, bottom;
    background-repeat: no-repeat;
  }
`;

// Module-level cache: survives unmount/remount of CognitiveEntryManager.
// Keyed by conversationId, stores app-embed records so they persist
// across Command Center close/reopen cycles.
const appEmbedRecordsCache = new Map();

// ---------------------------------------------------------------------------
// Record validation and metadata extraction (ported from ConversationManagementEdit)
// so that sidebar restore shows ThoughtProcess/SystemResponse correctly.
// isValidRecord + reconstructPersistedRecords are a pair — see docs/command-center/record-rendering.en.md.
// ---------------------------------------------------------------------------

function extractFirstJsonStructure(str, openChar, closeChar) {
  const start = str.indexOf(openChar);
  if (start === -1) {
    return null;
  }
  let depth = 0;
  let inString = false;
  let escape = false;
  let quote = null;
  for (let i = start; i < str.length; i++) {
    const c = str[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (inString) {
      if (c === '\\') {
        escape = true;
        continue;
      }
      if (c === quote) {
        inString = false;
        continue;
      }
      continue;
    }
    if (c === '"' || c === "'") {
      inString = true;
      quote = c;
      continue;
    }
    if (c === openChar) {
      depth++;
      continue;
    }
    if (c === closeChar) {
      depth--;
      if (depth === 0) {
        return str.substring(start, i + 1);
      }
    }
  }
  return null;
}

function isValidRecord(record) {
  try {
    const role = record?.role?.name ?? record?.role ?? 'system';
    const text = record?.content?.text ?? record?.content ?? '';

    if (typeof text !== 'string') {
      return true;
    }

    const trimmedText = text.trim();

    // Internal app-orchestration prompts fed to the LLM (to acknowledge an app
    // opening or its output) are persisted as records but must never be shown
    // to the user. Live sessions replace them with app cards; on reload only
    // these raw prompts remain, so filter them out on every surface.
    if (
      trimmedText.startsWith('Data received from app [') ||
      trimmedText.startsWith('The following app(s) were opened in embedded view')
    ) {
      return false;
    }

    if (role === 'assistant') {
      let jsonText = trimmedText;

      if (jsonText.startsWith('```json')) {
        jsonText = jsonText.replace(/^```json\s*/i, '').replace(/\s*```$/, '');
      } else if (jsonText.startsWith('```')) {
        jsonText = jsonText.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }

      if (!jsonText.startsWith('{')) {
        return true;
      }

      const jsonPart = extractFirstJsonStructure(jsonText, '{', '}');
      if (!jsonPart) {
        return true;
      }

      const parsed = JSON.parse(jsonPart);

      if (!parsed.thought || !parsed.plan) {
        return true;
      }

      const isOnlyReply = parsed.plan.length > 0 && parsed.plan.every((step) => step.command_id === 'reply');

      if (!isOnlyReply) {
        return false;
      }

      return true;
    }

    if (role === 'user') {
      const isLegacyContextExecution = trimmedText.startsWith('Context obtained from command execution:');
      const isSynthesisPrompt = trimmedText.startsWith('## Command Execution Results');

      if (isLegacyContextExecution || isSynthesisPrompt) {
        const jsonPart = extractFirstJsonStructure(text, '[', ']');
        if (!jsonPart) {
          return true;
        }

        const parsed = JSON.parse(jsonPart);

        if (!Array.isArray(parsed) || parsed.length === 0) {
          return true;
        }

        const firstItem = parsed[0];

        const hasCommand = Object.prototype.hasOwnProperty.call(firstItem, 'command');
        const hasStatus = Object.prototype.hasOwnProperty.call(firstItem, 'status');

        if (!hasCommand || !hasStatus) {
          return true;
        }

        return false;
      }
    }

    return true;
  } catch (e) {
    return true;
  }
}

function resolveSystemResponseVariant(allRecordsUnfiltered, record) {
  if (record?.variant) {
    return record.variant;
  }

  const currentIdx = allRecordsUnfiltered.indexOf(record);
  if (currentIdx === -1) {
    return 'default';
  }

  for (let i = currentIdx - 1; i >= 0; i--) {
    const prevRole = allRecordsUnfiltered[i]?.role?.name ?? allRecordsUnfiltered[i]?.role ?? '';
    if (prevRole !== 'user') {
      continue;
    }

    const prevText = allRecordsUnfiltered[i]?.content?.text ?? allRecordsUnfiltered[i]?.content ?? '';

    if (typeof prevText === 'string') {
      const trimmedPrev = prevText.trimStart();
      if (trimmedPrev.startsWith('Context obtained from command execution:') || trimmedPrev.startsWith('## Command Execution Results')) {
        return 'gradient';
      }
    }

    break;
  }

  return 'default';
}

function extractReplyOnlyPlanText(roleName, recordText) {
  try {
    if (roleName !== 'assistant' || typeof recordText !== 'string') {
      return null;
    }

    let rawStr = recordText.trim();

    if (rawStr.startsWith('```json')) {
      rawStr = rawStr.replace(/^```json\s*/i, '').replace(/\s*```$/, '');
    } else if (rawStr.startsWith('```')) {
      rawStr = rawStr.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    if (!rawStr.startsWith('{')) {
      return null;
    }

    const parsed = JSON.parse(rawStr);

    if (!parsed.plan || parsed.plan.length === 0) {
      return null;
    }

    const isOnlyReply = parsed.plan.every((step) => step.command_id === 'reply');
    if (!isOnlyReply) {
      return null;
    }

    return parsed.plan[0].args?.text || parsed.plan[0].args?.message || '...';
  } catch (e) {
    return null;
  }
}

function extractContextMetadata(allRecordsUnfiltered, currentRecord) {
  try {
    const currentIdx = allRecordsUnfiltered.indexOf(currentRecord);
    if (currentIdx === -1) {
      return { thought: null, plan: null };
    }

    let prevUserRecord = null;
    for (let i = currentIdx - 1; i >= 0; i--) {
      const prevRole = allRecordsUnfiltered[i]?.role?.name ?? allRecordsUnfiltered[i]?.role ?? '';
      if (prevRole === 'user') {
        prevUserRecord = allRecordsUnfiltered[i];
        break;
      }
    }

    if (!prevUserRecord || !prevUserRecord.metadata) {
      return { thought: null, plan: null };
    }

    const metadata = prevUserRecord.metadata;
    let thoughtContent = null;
    let planContent = null;

    const prevText = prevUserRecord.content?.text ?? prevUserRecord.content ?? '';
    const trimmedPrevText = typeof prevText === 'string' ? prevText.trimStart() : '';
    const isContextExecution =
      trimmedPrevText.startsWith('Context obtained from command execution:') ||
      trimmedPrevText.startsWith('## Command Execution Results');

    if (isContextExecution) {
      thoughtContent = metadata.thought || null;
      planContent = metadata.execution_plan || null;
    }

    if (!thoughtContent && metadata.thought) {
      thoughtContent = metadata.thought;
    }

    if (!planContent && metadata.execution_plan) {
      planContent = metadata.execution_plan;
    }

    return { thought: thoughtContent, plan: planContent };
  } catch (e) {
    return { thought: null, plan: null };
  }
}

/**
 * Extracts the value of the "thought" field from a raw, potentially incomplete JSON string.
 *
 * This function is designed to work with streaming LLM responses where the JSON payload
 * may not yet be fully received or parseable by `JSON.parse`. Instead of parsing the
 * entire structure, it locates the `"thought"` key using string scanning, then manually
 * reads the string value character by character — correctly handling JSON escape sequences
 * (e.g. `\"`, `\\`, `\n`, `\t`) — until the closing double-quote is found or the input ends.
 *
 * @param {string} rawText - The raw (possibly partial) JSON string received from the stream.
 * @returns {string} The extracted thought text, or an empty string if the key/value is
 *   not found, not yet present, or does not start with a quoted string.
 */
function extractPartialThought(rawText) {
  const keyIdx = rawText.indexOf('"thought"');
  if (keyIdx === -1) {
    return '';
  }
  const afterKey = rawText.slice(keyIdx + 9);
  const colonIdx = afterKey.indexOf(':');
  if (colonIdx === -1) {
    return '';
  }
  const afterColon = afterKey.slice(colonIdx + 1).trimStart();
  if (!afterColon.startsWith('"')) {
    return '';
  }
  let result = '';
  let escaped = false;
  for (let i = 1; i < afterColon.length; i++) {
    const ch = afterColon[i];
    if (escaped) {
      result += ch === 'n' ? '\n' : ch === 't' ? '\t' : ch;
      escaped = false;
    } else if (ch === '\\') {
      escaped = true;
    } else if (ch === '"') {
      break;
    } else {
      result += ch;
    }
  }
  return result;
}

// Live sessions create ephemeral typed records (app-embed / app-output) and a
// thinking record with an execution_plan to render the ExecutionPlan + app cards.
// Those are NOT persisted — only the underlying context prompts are, but they
// carry the reconstruction data in `content`/`metadata`. On (re)load we rebuild
// the same typed records so a reopened conversation shows its full rich history
// on every surface (page and sidebar).
//
// Adding a new in-conversation control? Read docs/command-center/record-rendering.en.md — it lists the
// exact touch points (this fn + isValidRecord + the render switch + the empty-
// content guard) so the control survives BOTH live and reload lifecycles.
function reconstructPersistedRecords(records) {
  if (!Array.isArray(records)) {
    return [];
  }

  const output = [];

  for (const record of records) {
    const rawText = record?.content?.text ?? record?.content ?? '';
    const text = typeof rawText === 'string' ? rawText.trim() : '';

    // Classification record (assistant JSON `{thought, plan}`) — the app-context
    // record below carries a richer plan (with step results), so drop this one.
    const role = record?.role?.name ?? record?.role ?? 'system';
    if (role === 'assistant' && text.startsWith('{') && text.includes('"thought"') && text.includes('"plan"')) {
      continue;
    }

    // "The following app(s) were opened..." → ExecutionPlan + app-embed card(s).
    const appEmbeds = record?.metadata?.app_embeds;
    if (Array.isArray(appEmbeds) && appEmbeds.length > 0) {
      const thought = record?.metadata?.thought;
      const plan = record?.metadata?.execution_plan;

      if (thought || (Array.isArray(plan) && plan.length > 0)) {
        output.push({
          record_id: `${record.record_id}-plan`,
          role: 'assistant',
          content: { text: '' },
          thought,
          execution_plan: plan,
          durationMs: null,
        });
      }

      appEmbeds.forEach((embed, index) => {
        output.push({
          record_id: `${record.record_id}-embed-${index}`,
          type: 'app-embed',
          role: 'system',
          app_slug: embed.app_slug,
          route_path: embed.route_path,
          launch_mode: embed.launch_mode,
          status: 'completed',
        });
      });

      continue;
    }

    // "Data received from app [slug]: {json}" → app-output card.
    const dataMatch = text.match(/^Data received from app \[([^\]]+)\]/);
    if (dataMatch) {
      output.push({
        record_id: `${record.record_id}-output`,
        type: 'app-output',
        role: 'system',
        app_slug: dataMatch[1],
      });
      continue;
    }

    output.push(record);
  }

  return output;
}

const CognitiveEntryManagerComponent = ({
  mode = 'default',
  initialConversationId = null,
  onConversationChange,
  createContext = {},
  autoFocus = false,
  initialMessage = null,
  onInitialMessageSent,
  renderAppEmbed,
  prefillEntry = null,
  onPrefillConsumed,
  header,
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const appBasePath = location.pathname.startsWith('/client') ? '/client' : '/admin';
  const { executeIntent, ConversationManagementService, executionService, defaultProviderId, commands, allCommands, providers } =
    useCommandCenter();
  const { labels: chatCopy, format } = useSommaticLabels('chat');
  const copy = chatCopy.cognitiveEntryManager;
  const [canSendMessage, setCanSendMessage] = useState(false);
  const [records, setRecords] = useState([]);
  const finishedEmbedIdsRef = useRef(new Set());
  // Embeds that ran live in this mount. Only these stay on screen once finished: mounting a finished app again
  // (after the panel reopens) would start it again, and an app may change data.
  const liveEmbedIdsRef = useRef(new Set());
  const [isThinking, setIsThinking] = useState(false);
  const [conversation, setConversation] = useState(null);
  const initialMessageSentRef = useRef(false);
  const chunkBufferRef = useRef('');
  const thinkingRecordIdRef = useRef(null);
  const thinkingStartTimeRef = useRef(null);
  const sidebarScrollRef = useRef(null);
  const userScrolledUpRef = useRef(false);
  const isProgrammaticScrollRef = useRef(false);
  // Page mode scrolls the window (no inner scroll container); this guards the
  // one-time "jump to the latest message on load" so it fires once per conversation.
  const didInitialPageScrollRef = useRef(false);

  // Refs for app-output handler (avoids stale closures in useEffect)
  const conversationRef = useRef(null);
  const executionServiceRef = useRef(executionService);
  const defaultProviderIdRef = useRef(defaultProviderId);
  const userRef = useRef(user);
  const copyRef = useRef(copy);
  conversationRef.current = conversation;
  executionServiceRef.current = executionService;
  defaultProviderIdRef.current = defaultProviderId;
  userRef.current = user;
  copyRef.current = copy;

  // Both the Command Center sidebar and the full-page conversation view render
  // and drive a live conversation; only `default` (the dashboard composer) does not.
  const isConversationView = mode === 'sidebar' || mode === 'page';

  useEffect(() => {
    if (!isConversationView) {
      return;
    }

    // New conversation target → allow the page to jump to the bottom again once loaded.
    didInitialPageScrollRef.current = false;

    if (!initialConversationId) {
      setRecords([]);
      setConversation(null);
      return;
    }

    if (conversation?.id === initialConversationId) {
      return;
    }

    const fetchConversation = async () => {
      const response = await fetchEntityCollection({
        service: ConversationManagementService,
        payload: {
          queryselector: 'id',
          query: { search: initialConversationId },
          pageSize: 1,
        },
      });

      if (!response?.success || !response?.result?.items?.length) {
        return;
      }

      const conv = response.result.items[0];
      setConversation(conv);
      const baseRecords = reconstructPersistedRecords(conv.conversation_records || []);
      const cachedEmbeds = appEmbedRecordsCache.get(conv.id) || [];
      // Drain the `__pending__` bucket: any app-embed records that were
      // dispatched BEFORE this fetch resolved (e.g. a chain output fired the
      // embed while the sidebar was still opening for the first time) land
      // under `__pending__` because conversationRef.current was null at that
      // moment. Rebasing them onto this conversation ensures they survive
      // the setRecords replacement below.
      const pendingEmbeds = appEmbedRecordsCache.get('__pending__') || [];
      if (pendingEmbeds.length) {
        appEmbedRecordsCache.set(conv.id, [...cachedEmbeds, ...pendingEmbeds]);
        appEmbedRecordsCache.delete('__pending__');
      }
      setRecords([...baseRecords, ...cachedEmbeds, ...pendingEmbeds]);
    };
    fetchConversation();
  }, [mode, initialConversationId]);

  useEffect(() => {
    if (initialMessage == null) {
      initialMessageSentRef.current = false;
      return;
    }
  }, [initialMessage]);

  useEffect(() => {
    if (!isConversationView || !initialMessage || initialMessageSentRef.current || isThinking) {
      return;
    }
    // Guard against the race where the sidebar is restoring a conversation
    // (initialConversationId set) but the async fetch hasn't resolved yet.
    // Sending now would make handleSidebarMessage fall back to creating a new conversation.
    if (initialConversationId && conversation?.id !== initialConversationId) {
      return;
    }
    initialMessageSentRef.current = true;
    handleSidebarMessage({ query: initialMessage }).finally(() => {
      onInitialMessageSent?.();
    });
    // Intentionally omit handleSidebarMessage/onInitialMessageSent to run only when initialMessage (or mode/isThinking) changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, initialMessage, isThinking, conversation, initialConversationId]);

  useEffect(() => {
    const el = sidebarScrollRef.current;
    if (!el) {
      return;
    }
    const THRESHOLD = 100;
    const handleScroll = () => {
      if (isProgrammaticScrollRef.current) {
        isProgrammaticScrollRef.current = false;
        return;
      }
      const isAtBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - THRESHOLD;
      userScrolledUpRef.current = !isAtBottom;
    };
    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isConversationView) return;
    const handleAppOutput = async (event) => {
      const { recordId, appSlug, outputPayload } = event.detail || {};
      if (!outputPayload) return;
      if (recordId && finishedEmbedIdsRef.current.has(recordId)) return;
      if (recordId) finishedEmbedIdsRef.current.add(recordId);

      const outputRecordId = `app-output_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      setRecords((prev) => [
        ...prev,
        {
          record_id: outputRecordId,
          type: 'app-output',
          role: 'system',
          app_slug: appSlug,
          source_record_id: recordId,
          content: { text: `App [${appSlug}] submitted output.` },
          output_payload: outputPayload,
        },
      ]);

      // Collapse the source embed record
      setRecords((prev) =>
        prev.map((r) => {
          if (r.type !== 'app-embed' || r.status === 'completed') return r;
          const isMatch = recordId ? r.record_id === recordId : r.app_slug === appSlug;
          return isMatch ? { ...r, status: 'completed' } : r;
        }),
      );

      // Update module-level cache so collapse persists across CC close/reopen
      const currentConversationId = conversationRef.current?.id;
      if (currentConversationId && appEmbedRecordsCache.has(currentConversationId)) {
        const cached = appEmbedRecordsCache.get(currentConversationId);
        const updatedCache = cached.map((r) => {
          const isMatch = recordId ? r.record_id === recordId : r.app_slug === appSlug;
          return isMatch ? { ...r, status: 'completed' } : r;
        });
        appEmbedRecordsCache.set(currentConversationId, updatedCache);
      }

      // Workflow → App handoff chain: when the submitted output carries an
      // app_handoff_descriptor (a workflow whose terminal node hands its result
      // to an App — e.g. an extraction DAG handing off to liquidaciones-ai),
      // open that App as a new embed in the same conversation, precharged with
      // the descriptor's input_payload. The descriptor is resolved server-side
      // by the hitl.sommatic.app.handoff worker, so we only forward it.
      const handoffDescriptor = outputPayload?.app_handoff_descriptor || outputPayload?._chain || null;
      if (handoffDescriptor?.app_slug) {
        window.dispatchEvent(
          new CustomEvent('sommatic:app:create-embed-from-escalation', {
            detail: {
              appSlug: handoffDescriptor.app_slug,
              routePath: handoffDescriptor.route_path || handoffDescriptor.route || '/',
              inputPayload: handoffDescriptor.input_payload || {},
              parentSessionId: null,
              viewState: null,
            },
          }),
        );
      }

      // Send app output to LLM so it persists in conversation and the agent has context
      const currentConversation = conversationRef.current;
      const currentExecutionService = executionServiceRef.current;
      const currentProviderId = defaultProviderIdRef.current;
      const currentUser = userRef.current;

      if (!currentConversation?.id || !currentExecutionService || !currentProviderId) return;

      // Strip heavy passthrough fields (e.g. full OCR document text) from the
      // LLM-bound summary. They belong in the app's input, not the agent context,
      // and would otherwise bloat the synthesis call. The app embed still receives
      // them via the handoff descriptor.
      const { source: synthesisSource, instruction: synthesisInstruction } = synthesisSourceOf(appSlug, outputPayload);
      const summarySource = (() => {
        if (!synthesisSource || typeof synthesisSource !== 'object') return synthesisSource;
        try {
          const clone = JSON.parse(JSON.stringify(synthesisSource));
          for (const key of ['app_handoff_descriptor', '_chain']) {
            const ip = clone?.[key]?.input_payload;
            if (ip && typeof ip === 'object') delete ip.document_text;
          }
          return clone;
        } catch {
          return synthesisSource;
        }
      })();

      const outputSummary =
        typeof summarySource === 'object' ? JSON.stringify(summarySource, null, 2) : String(summarySource);
      // Emergency cap for app-output payloads. Aligned with the synthesis budget so the LLM
      // never sees `[truncated]` markers it could verbalize back to the user. If the payload
      // exceeds the cap, we slice silently and log a warning for observability.
      const APP_OUTPUT_MAX_CHARS = 200_000;
      let truncated = outputSummary;
      if (outputSummary.length > APP_OUTPUT_MAX_CHARS) {
        if (import.meta.env.VITE_COMMAND_CENTER_DEBUG === 'true') {
          console.warn(
            `[CommandCenter][AppOutput] Output payload exceeds ${APP_OUTPUT_MAX_CHARS} chars (actual: ${outputSummary.length}); slicing for the synthesis input.`,
          );
        }
        truncated = outputSummary.slice(0, APP_OUTPUT_MAX_CHARS);
      }

      const synthesisRecordId = `app-output-synthesis_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      setRecords((prev) => [
        ...prev,
        {
          record_id: synthesisRecordId,
          role: 'assistant',
          content: { text: '' },
          variant: 'default',
          isSynthesizing: true,
          isSynthesisStreaming: true,
        },
      ]);

      let synthesisBuffer = '';
      const organizationId =
        currentUser?.payload?.organization_id || currentUser?.organization_id || '';

      try {
        await currentExecutionService.executeStream(
          {
            organization_id: organizationId,
            conversation_id: currentConversation.id,
            llm_provider_id: currentProviderId,
            message: {
              text: `Data received from app [${appSlug}]:\n${truncated}\n\n${synthesisInstruction}`,
            },
          },
          {
            onChunk: (chunkData) => {
              synthesisBuffer += chunkData?.text || '';
              setRecords((prev) =>
                prev.map((record) =>
                  record.record_id === synthesisRecordId
                    ? { ...record, content: { text: synthesisBuffer }, isSynthesizing: false }
                    : record,
                ),
              );
            },
            onDone: (donePayload) => {
              const output = donePayload?.output;
              let finalText = synthesisBuffer;
              if (output) {
                const rawText = output.content?.text ?? output.text;
                if (typeof rawText === 'string') finalText = rawText;
              }
              if (!finalText) finalText = synthesisBuffer || copyRef.current.dataReceivedStored;
              setRecords((prev) =>
                prev.map((record) =>
                  record.record_id === synthesisRecordId
                    ? { ...record, content: { text: finalText }, isSynthesizing: false, isSynthesisStreaming: false }
                    : record,
                ),
              );
            },
            onError: () => {
              setRecords((prev) =>
                prev.map((record) =>
                  record.record_id === synthesisRecordId
                    ? {
                        ...record,
                        content: { text: synthesisBuffer || copyRef.current.dataReceived },
                        isSynthesizing: false,
                        isSynthesisStreaming: false,
                      }
                    : record,
                ),
              );
            },
          },
        );
      } catch (err) {
        console.error('[CognitiveEntryManager] Failed to persist app output to conversation:', err);
      }

    };
    window.addEventListener('sommatic:app:output', handleAppOutput);
    return () => window.removeEventListener('sommatic:app:output', handleAppOutput);
  }, [mode]);

  useEffect(() => {
    if (!isConversationView) return;

    const handleEscalationClosed = (event) => {
      const { recordId, routePath } = event.detail || {};
      if (!recordId) return;

      if (routePath) {
        setRecords((prev) =>
          prev.map((r) => (r.record_id === recordId ? { ...r, route_path: routePath } : r)),
        );
      }

      if (routePath) {
        const cacheKey = conversationRef.current?.id || '__no_conversation__';
        if (appEmbedRecordsCache.has(cacheKey)) {
          const cached = appEmbedRecordsCache.get(cacheKey);
          appEmbedRecordsCache.set(
            cacheKey,
            cached.map((r) => (r.record_id === recordId ? { ...r, route_path: routePath } : r)),
          );
        }
      }
    };

    window.addEventListener('sommatic:app:escalation-closed', handleEscalationClosed);
    return () => window.removeEventListener('sommatic:app:escalation-closed', handleEscalationClosed);
  }, [mode]);

  useEffect(() => {
    if (!isConversationView) return;

    const handleEmbedEscalated = (event) => {
      const { recordId, viewState, escalatedTo } = event.detail || {};
      if (!recordId) return;

      setRecords((prev) =>
        prev.map((r) =>
          r.record_id === recordId
            ? { ...r, status: 'escalated', view_state: viewState, escalated_to: escalatedTo }
            : r,
        ),
      );

      const cacheKey = conversationRef.current?.id || '__no_conversation__';
      if (appEmbedRecordsCache.has(cacheKey)) {
        const cached = appEmbedRecordsCache.get(cacheKey);
        appEmbedRecordsCache.set(
          cacheKey,
          cached.map((r) =>
            r.record_id === recordId
              ? { ...r, status: 'escalated', view_state: viewState, escalated_to: escalatedTo }
              : r,
          ),
        );
      }
    };

    window.addEventListener('sommatic:app:embed-escalated', handleEmbedEscalated);
    return () => window.removeEventListener('sommatic:app:embed-escalated', handleEmbedEscalated);
  }, [mode]);

  useEffect(() => {
    if (!isConversationView) return;

    const handleCreateEmbedFromEscalation = (event) => {
      const { appSlug, routePath, inputPayload, parentSessionId, viewState } = event.detail || {};
      if (!appSlug) return;

      const embedRecord = {
        record_id: `embed_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        type: 'app-embed',
        role: 'system',
        app_slug: appSlug,
        route_path: routePath || viewState?.currentRoute || '/',
        input_payload: {
          ...(inputPayload || {}),
          _restored_view_state: viewState,
          _parent_session_id: parentSessionId,
        },
        launch_mode: 'command-center',
        status: 'active',
      };

      // Collapse any currently active embed, then append the new one — single update.
      setRecords((prev) => {
        const collapsed = prev.map((r) =>
          r.type === 'app-embed' && r.status === 'active' ? { ...r, status: 'completed' } : r,
        );
        return [...collapsed, embedRecord];
      });

      const conversationId = conversationRef.current?.id;
      const cacheKey = conversationId || '__no_conversation__';
      const cached = appEmbedRecordsCache.get(cacheKey) || [];
      const collapsedCache = cached.map((r) =>
        r.type === 'app-embed' && r.status === 'active' ? { ...r, status: 'completed' } : r,
      );
      appEmbedRecordsCache.set(cacheKey, [...collapsedCache, embedRecord]);

      // When the sidebar was just opened for the first time, the current
      // conversation is still being fetched asynchronously, so
      // conversationRef.current is null here. The incoming embed is cached
      // under `__no_conversation__`, but the fetch's `setRecords([...baseRecords, ...cachedEmbeds])`
      // would overwrite our in-memory append. Mirror the embed into a
      // `__pending__` bucket that the fetch resolution drains onto the real
      // conversation id.
      if (!conversationId) {
        const pending = appEmbedRecordsCache.get('__pending__') || [];
        const collapsedPending = pending.map((r) =>
          r.type === 'app-embed' && r.status === 'active' ? { ...r, status: 'completed' } : r,
        );
        appEmbedRecordsCache.set('__pending__', [...collapsedPending, embedRecord]);
      }
    };

    window.addEventListener('sommatic:app:create-embed-from-escalation', handleCreateEmbedFromEscalation);
    return () => window.removeEventListener('sommatic:app:create-embed-from-escalation', handleCreateEmbedFromEscalation);
  }, [mode]);

  useEffect(() => {
    if (!isConversationView) return;

    const handleCloseEmbed = (event) => {
      const { recordId } = event.detail || {};
      if (!recordId) return;

      setRecords((prev) =>
        prev.map((r) =>
          r.record_id === recordId && r.type === 'app-embed' ? { ...r, status: 'completed' } : r,
        ),
      );

      // Mirror the transition in the module-level cache so collapsed state
      // survives a CC close/reopen cycle.
      appEmbedRecordsCache.forEach((cachedRecords, key) => {
        const updated = cachedRecords.map((r) =>
          r.record_id === recordId && r.type === 'app-embed' ? { ...r, status: 'completed' } : r,
        );
        appEmbedRecordsCache.set(key, updated);
      });
    };

    window.addEventListener('sommatic:app:close-embed', handleCloseEmbed);
    return () => window.removeEventListener('sommatic:app:close-embed', handleCloseEmbed);
  }, [mode]);

  const isAnyRecordStreaming = records.some(
    (record) => record.isThinking || record.isSynthesizing || record.isSynthesisStreaming,
  );

  useEffect(() => {
    if (!isAnyRecordStreaming || userScrolledUpRef.current) {
      return;
    }
    const el = sidebarScrollRef.current;
    if (!el) {
      return;
    }
    isProgrammaticScrollRef.current = true;
    el.scrollTop = el.scrollHeight;
  }, [records, isAnyRecordStreaming]);

  // Page mode has no inner scroll container — the window scrolls. When a
  // conversation's history finishes loading, jump to the bottom so the newest
  // message is in view, like a chat. Runs once per conversation.
  useEffect(() => {
    if (mode !== 'page' || didInitialPageScrollRef.current) {
      return;
    }
    if (!conversation || conversation.id !== initialConversationId || records.length === 0) {
      return;
    }
    didInitialPageScrollRef.current = true;
    requestAnimationFrame(() => {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'auto' });
    });
  }, [mode, conversation, initialConversationId, records]);

  const handleConversationIntent = ({ query, provider, conversation }) => {
    const path = conversation?.id ? `${appBasePath}/chat/conversation/${conversation.id}` : `${appBasePath}/chat/conversation`;

    navigate(path, {
      state: {
        autoExecute: true,
        prompt: query,
        llm_provider_id: provider?.id,
      },
    });
  };

  const handleSidebarMessage = async (entity) => {
    userScrolledUpRef.current = false;
    const messageContent = entity.query || entity;
    const attachments = entity.attachments || [];
    const provider = entity.provider;

    setRecords((prevRecords) => [
      ...prevRecords,
      { role: 'user', content: messageContent, attachments, created: { timestamp: String(Date.now()) } },
    ]);
    thinkingStartTimeRef.current = Date.now();
    setIsThinking(true);
    setCanSendMessage(false);

    try {
      const organizationId = user?.payload?.organization_id || user?.organization_id || '';
      // Fall back to initialConversationId so the message lands in the restored
      // conversation even if the async fetch hasn't updated `conversation` yet.
      let currentConversationId = conversation?.id || initialConversationId || '';

      if (!currentConversationId) {
        const createPayload = {
          organization_id: organizationId,
          title: messageContent.length > 80 ? `${messageContent.slice(0, 80)}...` : messageContent,
          memory_strategy: { name: 'full-history' },
          memory_window_size: 20,
          conversation_records: [],
          ...createContext,
        };

        const createResponse = await createEntityRecord({
          service: ConversationManagementService,
          payload: createPayload,
        });

        if (!createResponse?.success || !createResponse?.result?.id) {
          console.error('Failed to create conversation for intent execution');
          return;
        }

        currentConversationId = createResponse.result.id;

        const convResponse = await fetchEntityCollection({
          service: ConversationManagementService,
          payload: {
            queryselector: 'id',
            query: { search: currentConversationId },
          },
        });

        if (convResponse?.result?.items?.length) {
          setConversation(convResponse.result.items[0]);
          onConversationChange?.(currentConversationId);
        }
      }

      try {
        const intentResult = await executeIntent(messageContent, currentConversationId, organizationId, {
          attachments,
          onStreamOpen: () => {
            thinkingStartTimeRef.current = Date.now();
            chunkBufferRef.current = '';
            const recordId = `thinking-${Date.now()}`;
            thinkingRecordIdRef.current = recordId;
            setIsThinking(true);
            setRecords((prev) => [
              ...prev,
              {
                record_id: recordId,
                role: 'system',
                thought: '',
                execution_plan: [],
                variant: 'default',
                content: '',
                isThinking: true,
                durationMs: null,
                created: { timestamp: String(Date.now()) },
              },
            ]);
          },
          onThoughtChunk: (text) => {
            chunkBufferRef.current += text;
            const partialThought = extractPartialThought(chunkBufferRef.current);
            if (!partialThought) {
              return;
            }
            setRecords((prev) =>
              prev.map((record) =>
                record.record_id === thinkingRecordIdRef.current ? { ...record, thought: partialThought } : record,
              ),
            );
          },
          onPlanReceived: ({ plan, thought }) => {
            setIsThinking(false);
            setRecords((prev) =>
              prev.map((record) =>
                record.record_id === thinkingRecordIdRef.current
                  ? { ...record, thought, execution_plan: plan, isThinking: false, isExecutingPlan: true }
                  : record,
              ),
            );
          },
          onProgress: (updatedPlan) => {
            setRecords((prev) =>
              prev.map((record) =>
                record.record_id === thinkingRecordIdRef.current ? { ...record, execution_plan: updatedPlan } : record,
              ),
            );
          },
        });

        const totalDurationMs = thinkingStartTimeRef.current ? Date.now() - thinkingStartTimeRef.current : null;

        if (!intentResult) {
          console.info('No intent result');
          if (thinkingRecordIdRef.current) {
            setRecords((prev) => prev.filter((record) => record.record_id !== thinkingRecordIdRef.current));
            thinkingRecordIdRef.current = null;
          }
        } else {
          const { plan, results: rawResults, thought, isPlainTextReply } = intentResult;

          if (!rawResults || rawResults.length === 0) {
            console.info('No results');
            if (thinkingRecordIdRef.current) {
              setRecords((prev) =>
                prev.map((record) =>
                  record.record_id === thinkingRecordIdRef.current
                    ? { ...record, isThinking: false, isExecutingPlan: false, durationMs: totalDurationMs }
                    : record,
                ),
              );
              thinkingRecordIdRef.current = null;
            }
            setIsThinking(false);
            setCanSendMessage(true);
            return;
          }

          // Extract app-embed results and insert them as records in the conversation
          const embedResults = rawResults.filter((r) => r.result?.type === 'app-embed');
          const results = rawResults.filter((r) => r.result?.type !== 'app-embed');

          if (embedResults.length > 0) {
            const newEmbedRecords = [];
            for (const embed of embedResults) {
              const embedData = embed.result.app_embed || {};
              const embedRecord = {
                record_id: `embed_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
                type: 'app-embed',
                role: 'system',
                app_slug: embedData.app_slug,
                route_path: embedData.route_path,
                input_payload: embedData.input_payload,
                launch_mode: embedData.launch_mode,
                status: 'active',
              };
              newEmbedRecords.push(embedRecord);
            }

            // Collapse any currently active embed, then append the new one(s) — single update.
            setRecords((prev) => {
              const collapsed = prev.map((r) =>
                r.type === 'app-embed' && r.status === 'active' ? { ...r, status: 'completed' } : r,
              );
              return [...collapsed, ...newEmbedRecords];
            });

            // Mirror the same transition in the module-level cache so collapsed state
            // survives a CC close/reopen cycle.
            const cacheKey = currentConversationId || '__no_conversation__';
            const cached = appEmbedRecordsCache.get(cacheKey) || [];
            const collapsedCache = cached.map((r) =>
              r.type === 'app-embed' && r.status === 'active' ? { ...r, status: 'completed' } : r,
            );
            appEmbedRecordsCache.set(cacheKey, [...collapsedCache, ...newEmbedRecords]);

          }

          if (results.length === 0 && embedResults.length > 0) {
            // Only app-embed results — persist via synthesis (same pattern as other commands)
            const appEmbedsMeta = embedResults.map((e) => ({
              app_slug: e.result?.app_embed?.app_slug,
              route_path: e.result?.app_embed?.route_path,
              launch_mode: e.result?.app_embed?.launch_mode,
            }));

            const targetProviderId = entity.provider?.id || defaultProviderId;
            const capturedThinkingId = thinkingRecordIdRef.current;
            thinkingRecordIdRef.current = null;

            if (!targetProviderId || typeof executionService.executeStream !== 'function') {
              if (capturedThinkingId) {
                setRecords((prev) =>
                  prev.map((record) => {
                    if (record.record_id !== capturedThinkingId) return record;
                    const completedPlan = (record.execution_plan || []).map((step) => ({
                      ...step,
                      status: step.status === 'running' ? 'success' : step.status,
                    }));
                    return { ...record, isThinking: false, isExecutingPlan: false, durationMs: totalDurationMs, execution_plan: completedPlan };
                  }),
                );
              }
              setIsThinking(false);
              setCanSendMessage(true);
              return;
            }

            const appSlugs = appEmbedsMeta.map((a) => a.app_slug).join(', ');

            // Single setRecords: mark plan as success + activate synthesis (same pattern as line 1096)
            if (capturedThinkingId) {
              setRecords((prev) =>
                prev.map((record) => {
                  if (record.record_id !== capturedThinkingId) return record;
                  const completedPlan = (record.execution_plan || []).map((step) => ({
                    ...step,
                    status: step.status === 'running' ? 'success' : step.status,
                  }));
                  return {
                    ...record,
                    execution_plan: completedPlan,
                    isThinking: false,
                    isExecutingPlan: false,
                    durationMs: totalDurationMs,
                    isSynthesizing: true,
                    isSynthesisStreaming: true,
                    variant: 'default',
                  };
                }),
              );
            }

            let synthesisBuffer = '';

            await executionService.executeStream(
              {
                organization_id: organizationId,
                conversation_id: currentConversationId,
                llm_provider_id: targetProviderId,
                message: {
                  text: `The following app(s) were opened in embedded view for the user: [${appSlugs}].\n\nOriginal user request: "${messageContent}"\n\nBriefly acknowledge that the app has been opened. 1-2 sentences max. Respond in the same language as the user's message.`,
                },
                metadata: {
                  thought,
                  execution_plan: plan,
                  app_embeds: appEmbedsMeta,
                },
              },
              {
                onChunk: (chunkData) => {
                  synthesisBuffer += chunkData?.text || '';
                  setRecords((prev) =>
                    prev.map((record) =>
                      record.record_id === capturedThinkingId
                        ? { ...record, content: { text: synthesisBuffer }, isSynthesizing: false }
                        : record,
                    ),
                  );
                },
                onDone: (donePayload) => {
                  const output = donePayload?.output;
                  let finalText = synthesisBuffer;
                  if (output) {
                    const rawText = output.content?.text ?? output.text;
                    if (typeof rawText === 'string') finalText = rawText;
                  }
                  if (!finalText) finalText = synthesisBuffer || format(copy.appOpened, { apps: appSlugs });
                  setRecords((prev) =>
                    prev.map((record) =>
                      record.record_id === capturedThinkingId
                        ? { ...record, content: { text: finalText }, isSynthesizing: false, isSynthesisStreaming: false }
                        : record,
                    ),
                  );
                  setIsThinking(false);
                  setCanSendMessage(true);
                },
                onError: () => {
                  setRecords((prev) =>
                    prev.map((record) =>
                      record.record_id === capturedThinkingId
                        ? {
                            ...record,
                            content: { text: format(copy.appOpened, { apps: appSlugs }) },
                            isSynthesizing: false,
                            isSynthesisStreaming: false,
                          }
                        : record,
                    ),
                  );
                  setIsThinking(false);
                  setCanSendMessage(true);
                },
              },
            );
            return;
          }

          if (results.length === 0) {
            console.info('No results');
            if (thinkingRecordIdRef.current) {
              setRecords((prev) =>
                prev.map((record) =>
                  record.record_id === thinkingRecordIdRef.current
                    ? { ...record, isThinking: false, isExecutingPlan: false, durationMs: totalDurationMs }
                    : record,
                ),
              );
              thinkingRecordIdRef.current = null;
            }
            setIsThinking(false);
            setCanSendMessage(true);
            return;
          }

          const hasActualCommands = results.some((result) => result.command !== 'reply');

          if (!hasActualCommands) {
            const replyResult = results.find((result) => result.command === 'reply');
            const classificationReplyText = replyResult?.result?.text || '';
            const targetProviderId = provider?.id || defaultProviderId;
            const capturedThinkingId = thinkingRecordIdRef.current;
            thinkingRecordIdRef.current = null;

            if (isPlainTextReply) {
              // The classifier already produced the natural-language reply in
              // its first round-trip. Render it directly: re-streaming with the
              // raw user message would re-enter a model whose conversation
              // history is poisoned by previous synthesis prompts and produces
              // generic responses like "no items found".
              setRecords((prev) =>
                prev.map((record) =>
                  record.record_id === capturedThinkingId
                    ? {
                        ...record,
                        content: { text: classificationReplyText },
                        thought,
                        execution_plan: plan,
                        isThinking: false,
                        isExecutingPlan: false,
                        durationMs: totalDurationMs,
                        isSynthesizing: false,
                        isSynthesisStreaming: false,
                        variant: 'default',
                      }
                    : record,
                ),
              );
              setIsThinking(false);
              setCanSendMessage(true);
              return;
            }

            if (!targetProviderId || typeof executionService.executeStream !== 'function') {
              setRecords((prevRecords) => {
                const newRecords = [...prevRecords];
                const lastIndex = newRecords.length - 1;
                const displayRecord = {
                  role: 'assistant',
                  content: { text: classificationReplyText },
                  thought: thought,
                  execution_plan: plan,
                  variant: 'default',
                  isThinking: false,
                  isExecutingPlan: false,
                };
                if (lastIndex >= 0 && newRecords[lastIndex].isThinking) {
                  newRecords[lastIndex] = { ...newRecords[lastIndex], ...displayRecord };
                  return newRecords;
                }
                return [...prevRecords, displayRecord];
              });
              setIsThinking(false);
              setCanSendMessage(true);
              return;
            }

            setRecords((prev) =>
              prev.map((record) =>
                record.record_id === capturedThinkingId
                  ? {
                      ...record,
                      execution_plan: plan,
                      thought: thought,
                      isThinking: false,
                      isExecutingPlan: false,
                      durationMs: totalDurationMs,
                      isSynthesizing: true,
                      isSynthesisStreaming: true,
                      variant: 'default',
                    }
                  : record,
              ),
            );

            let replyBuffer = '';

            await executionService.executeStream(
              {
                organization_id: organizationId,
                conversation_id: currentConversationId,
                llm_provider_id: targetProviderId,
                message: { text: messageContent },
              },
              {
                onChunk: (chunkData) => {
                  replyBuffer += chunkData?.text || '';
                  setRecords((prev) =>
                    prev.map((record) =>
                      record.record_id === capturedThinkingId
                        ? { ...record, content: { text: replyBuffer }, isSynthesizing: false }
                        : record,
                    ),
                  );
                },
                onDone: (donePayload) => {
                  const output = donePayload?.output;
                  let finalText = replyBuffer;
                  if (output) {
                    const rawText = output.content?.text ?? output.text;
                    if (typeof rawText === 'string') finalText = rawText;
                  }
                  if (!finalText) finalText = replyBuffer || classificationReplyText;
                  setRecords((prev) =>
                    prev.map((record) =>
                      record.record_id === capturedThinkingId
                        ? { ...record, content: { text: finalText }, isSynthesizing: false, isSynthesisStreaming: false }
                        : record,
                    ),
                  );
                  setIsThinking(false);
                  setCanSendMessage(true);
                },
                onError: () => {
                  setRecords((prev) =>
                    prev.map((record) =>
                      record.record_id === capturedThinkingId
                        ? {
                            ...record,
                            content: { text: replyBuffer || classificationReplyText || copy.errorOccurred },
                            isSynthesizing: false,
                            isSynthesisStreaming: false,
                          }
                        : record,
                    ),
                  );
                  setIsThinking(false);
                  setCanSendMessage(true);
                },
              },
            );
            return;
          }

          const resolveLastThinkingRecord = (text) => {
            setRecords((prev) => {
              const next = [...prev];
              const lastIndex = next.length - 1;
              if (lastIndex >= 0 && next[lastIndex].isThinking) {
                next[lastIndex] = {
                  ...next[lastIndex],
                  content: { text },
                  isThinking: false,
                };
              }
              return next;
            });
            setIsThinking(false);
            setCanSendMessage(true);
          };

          // Synthesis context budget. Modern LLMs (gpt-5.x, claude-4) accept >100K tokens
          // (~400K chars) of context; the previous 12K cap was orders of magnitude too low
          // and forced the model to verbalize "the response was truncated" because it could
          // see [truncated] markers in its own input. Caps here are emergency safety only.
          // Timestamps (Unix ms) are pre-converted to ISO strings so the LLM does not
          // attempt to format them and produce incorrect dates.
          const MAX_SYNTHESIS_CHARS = 500_000;
          const MAX_PER_RESULT_CHARS = 100_000;
          const MS_TS_MIN = 1_500_000_000_000; // ~2017
          const MS_TS_MAX = 2_000_000_000_000; // ~2033

          const convertTimestamps = (value) => {
            if (Array.isArray(value)) {
              return value.map(convertTimestamps);
            }
            if (value !== null && typeof value === 'object') {
              const result = {};
              for (const [k, v] of Object.entries(value)) {
                result[k] = convertTimestamps(v);
              }
              return result;
            }
            if (typeof value === 'number' && value >= MS_TS_MIN && value <= MS_TS_MAX) {
              return new Date(value).toISOString();
            }
            if (typeof value === 'string' && /^\d{13}$/.test(value)) {
              const n = Number(value);
              if (n >= MS_TS_MIN && n <= MS_TS_MAX) {
                return new Date(n).toISOString();
              }
            }
            return value;
          };

          const trimResultsForSynthesis = (rawResults) => {
            const converted = convertTimestamps(rawResults);
            // Cap individual results that are pathologically large (e.g. full Vectry event
            // dumps). When this fires, log to console for observability — but do NOT inject
            // markers into the LLM input that the model would verbalize back to the user.
            const trimmed = converted.map((r) => {
              const resultStr = JSON.stringify(r.result ?? null);
              if (resultStr.length <= MAX_PER_RESULT_CHARS) {
                return r;
              }
              if (import.meta.env.VITE_COMMAND_CENTER_DEBUG === 'true') {
                console.warn(
                  `[CommandCenter][Synthesis] Per-result payload exceeds ${MAX_PER_RESULT_CHARS} chars (actual: ${resultStr.length}); slicing for the synthesis input.`,
                );
              }
              try {
                return { ...r, result: JSON.parse(resultStr.slice(0, MAX_PER_RESULT_CHARS)) };
              } catch {
                return { ...r, result: resultStr.slice(0, MAX_PER_RESULT_CHARS) };
              }
            });

            const fullStr = JSON.stringify(trimmed, null, 2);
            if (fullStr.length <= MAX_SYNTHESIS_CHARS) {
              return fullStr;
            }
            if (import.meta.env.VITE_COMMAND_CENTER_DEBUG === 'true') {
              console.warn(
                `[CommandCenter][Synthesis] Synthesis payload exceeds ${MAX_SYNTHESIS_CHARS} chars (actual: ${fullStr.length}); slicing for the synthesis input.`,
              );
            }
            return fullStr.slice(0, MAX_SYNTHESIS_CHARS);
          };

          const targetProviderId = entity.provider?.id || defaultProviderId;

          if (!targetProviderId) {
            resolveLastThinkingRecord(copy.noSynthesisProvider);
            return;
          }

          const synthesisPayload = {
            organization_id: organizationId,
            conversation_id: currentConversationId,
            llm_provider_id: targetProviderId || '',
            message: {
              text: `## Command Execution Results (ONLY SOURCE OF TRUTH)\n\n${trimResultsForSynthesis(results)}\n\n## Original User Query\n"${messageContent}"\n\n## Instructions\nRespond to the user based EXCLUSIVELY on the Command Execution Results above.\n- YOU MUST RESPOND IN THE SAME LANGUAGE AS THE ORIGINAL USER QUERY.\n- Report ONLY data that appears in the results. Do NOT invent, embellish, or add information not present in the data.\n- If data arrays are empty, say "no items found." Do NOT fabricate items.\n- If conversation history contains data from previous queries, IGNORE it — use ONLY the current results above.\n- All ISO timestamps in the data are UTC. When displaying dates, convert them to the local time: ${new Date().toLocaleString()} (UTC${new Date().getTimezoneOffset() <= 0 ? '+' : '-'}${String(Math.abs(Math.floor(new Date().getTimezoneOffset() / 60))).padStart(2, '0')}:${String(Math.abs(new Date().getTimezoneOffset() % 60)).padStart(2, '0')}). Do NOT use any special timestamp syntax like <t:...:R> or template literals.`,
            },
            metadata: {
              thought: thought,
              execution_plan: plan,
            },
          };

          if (providers && providers.length > 0) {
            const synthesisProvider = providers.find((provider) => provider.id === targetProviderId);
            if (synthesisProvider && import.meta.env.VITE_COMMAND_CENTER_DEBUG === 'true') {
              console.log(
                `%c Command Center - Synthesis Model: ${synthesisProvider.name || synthesisProvider.model_identifier}`,
                'background: #222; color: #bada55; font-size: 12px; padding: 4px; border-radius: 4px;',
              );
            }
          }

          if (import.meta.env.VITE_COMMAND_CENTER_DEBUG === 'true') {
            console.log(
              '%c[CommandCenter][Synthesis] Payload sent to backend:',
              'background: #222; color: #ff6b6b; font-size: 11px; padding: 2px 6px; border-radius: 3px;',
              {
                messageLength: synthesisPayload.message.text.length,
                messagePreview: synthesisPayload.message.text.substring(0, 1000),
                fullMessage: synthesisPayload.message.text,
              },
            );
          }

          const labels = results
            .map((result) => {
              const cmdDef = (commands || []).find((command) => command.id === result.command);
              return cmdDef?.label || result.command;
            })
            .filter((label) => label !== 'reply' && label !== 'Reply');

          const capturedThinkingId = thinkingRecordIdRef.current;
          thinkingRecordIdRef.current = null;

          setRecords((prev) =>
            prev.map((record) => {
              if (record.record_id !== capturedThinkingId) return record;
              const completedPlan = (record.execution_plan || []).map((step) => ({
                ...step,
                status: step.status === 'running' ? 'success' : step.status,
              }));
              return {
                ...record,
                execution_plan: completedPlan,
                isThinking: false,
                isExecutingPlan: false,
                durationMs: totalDurationMs,
                isSynthesizing: true,
                isSynthesisStreaming: true,
                variant: 'gradient',
                label: labels.join(', '),
              };
            }),
          );

          let synthesisTextBuffer = '';

          await executionService.executeStream(synthesisPayload, {
            onChunk: (chunkData) => {
              synthesisTextBuffer += chunkData?.text || '';
              setRecords((prev) =>
                prev.map((record) =>
                  record.record_id === capturedThinkingId
                    ? { ...record, content: { text: synthesisTextBuffer }, isSynthesizing: false }
                    : record,
                ),
              );
            },
            onDone: (donePayload) => {
              const output = donePayload?.output;
              let finalText = synthesisTextBuffer;

              if (output) {
                const rawText = output.content?.text ?? output.text;
                if (typeof rawText === 'string') {
                  finalText = rawText;
                  try {
                    if (finalText.trim().startsWith('{')) {
                      const parsed = JSON.parse(finalText);
                      if (parsed.message) finalText = parsed.message;
                      else if (parsed.text) finalText = parsed.text;
                    }
                  } catch (_) {}
                } else if (rawText !== undefined) {
                  finalText = JSON.stringify(rawText, null, 2);
                }
              }

              if (!finalText) {
                finalText = synthesisTextBuffer || copy.commandsExecuted;
              }

              setRecords((prev) =>
                prev.map((record) =>
                  record.record_id === capturedThinkingId
                    ? { ...record, content: { text: finalText }, isSynthesizing: false, isSynthesisStreaming: false }
                    : record,
                ),
              );
              setIsThinking(false);
              setCanSendMessage(true);
            },
            onError: () => {
              const errorText = synthesisTextBuffer || copy.synthesisFailed;
              setRecords((prev) =>
                prev.map((record) =>
                  record.record_id === capturedThinkingId
                    ? { ...record, content: { text: errorText }, isSynthesizing: false, isSynthesisStreaming: false }
                    : record,
                ),
              );
              setIsThinking(false);
              setCanSendMessage(true);
            },
          });

          return;
        }
      } catch (intentError) {
        console.warn('Command Center Intent failed, falling back to chat.', intentError);
        if (thinkingRecordIdRef.current) {
          setRecords((prev) =>
            prev.map((record) =>
              record.record_id === thinkingRecordIdRef.current ? { ...record, isThinking: false } : record,
            ),
          );
          thinkingRecordIdRef.current = null;
        } else {
          setRecords((prev) => {
            const last = prev[prev.length - 1];
            if (last && last.isThinking) {
              return prev.map((r, i) => (i === prev.length - 1 ? { ...r, isThinking: false } : r));
            }
            return prev;
          });
        }
      }

      const payload = {
        organization_id: organizationId,
        conversation_id: currentConversationId,
        llm_provider_id: provider?.id || '',
        message: { text: messageContent },
        attachments: attachments,
      };

      const response = await executionService.execute(payload);

      if (!response?.success) {
        console.error(response?.message || 'Error executing inference');
        return;
      }

      const result = response.result;
      const output = result.output;

      if (!output) {
        return;
      }

      setRecords((prevRecords) => [...prevRecords, { ...output, variant: 'default' }]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsThinking(false);
      setCanSendMessage(true);
    }
  };

  const handleInferenceLifecycle = (action, entity) => {
    switch (action) {
      case 'cognitive-entry::on-inference-start':
        thinkingStartTimeRef.current = Date.now();
        setIsThinking(true);
        setCanSendMessage(false);
        break;
      case 'cognitive-entry::on-inference-attempt':
        if (!entity) break;
        setRecords((prevRecords) => [...prevRecords, entity]);
        break;
      case 'cognitive-entry::on-inference-error':
        setIsThinking(false);
        setCanSendMessage(true);
        break;
      case 'cognitive-entry::on-inference-success':
        setIsThinking(false);
        setCanSendMessage(true);
        if (!entity?.result?.output) {
          break;
        }
        setRecords((prevRecords) => [...prevRecords, { ...entity.result.output, variant: 'default' }]);
        break;
      default:
        break;
    }
  };

  const itemOnAction = async (action, entity) => {
    if (!action || !entity) {
      console.error('Invalid action or entity');
      return;
    }
    switch (action) {
      case 'cognitive-entry::on-message':
        if (isConversationView) {
          await handleSidebarMessage(entity);
        } else {
          handleConversationIntent({
            query: entity.query,
            provider: entity.provider,
            conversation: entity.conversation,
          });
        }
        break;
      case 'cognitive-entry::on-inference-start':
      case 'cognitive-entry::on-inference-attempt':
      case 'cognitive-entry::on-inference-error':
      case 'cognitive-entry::on-inference-success':
        if (isConversationView) {
          handleInferenceLifecycle(action, entity);
        }
        break;
      default:
        break;
    }
  };

  return (
    <>
      {/* A host page may bring its own heading (`header` node) or none (`header={null}`). */}
      {mode === 'default' && header === undefined && (
        <header className="text-center mt-5 pt-5">
          <h2>{format(copy.welcome, { name: user?.payload?.profile?.display_name ?? '' })}</h2>
          <p className="mb-5">{copy.tagline}</p>
        </header>
      )}
      {mode === 'default' && header}

      {isConversationView && (() => {
        const validRecords = records.filter(isValidRecord);
        return (
        <SidebarSection
          ref={sidebarScrollRef}
          $page={mode === 'page'}
          className={`p-3 d-flex flex-column ${
            mode === 'page' ? 'align-items-center flex-grow-1' : 'flex-grow-1 overflow-auto'
          }`}
        >
          <div className={mode === 'page' ? 'w-100' : ''} style={mode === 'page' ? { maxWidth: 720 } : undefined}>
          {validRecords.length === 0 && !isThinking && (
            <BubbleHelpers
              pathname={location.pathname}
              onSuggestionClick={(message) => handleSidebarMessage({ query: message })}
            />
          )}
          {/* Render switch: dispatch on record.type, then role-based fallback.
              Adding a control type? See docs/command-center/record-rendering.en.md § "render switch". */}
          {validRecords.map((record, idx) => {
            if (record.type === 'app-embed') {
              const isFinishedEmbed = record.status === 'completed';
              if (isFinishedEmbed && record.record_id) finishedEmbedIdsRef.current.add(record.record_id);
              if (!isFinishedEmbed && record.record_id) liveEmbedIdsRef.current.add(record.record_id);
              if (isFinishedEmbed && renderAppEmbed && liveEmbedIdsRef.current.has(record.record_id)) {
                return (
                  <article key={record.record_id ?? idx} className="mb-3">
                    <AppEmbedFrame $readOnly inert="" aria-disabled="true">
                      {renderAppEmbed(record)}
                    </AppEmbedFrame>
                    <AppEmbedReadOnlyNote>{chatCopy.appOutputCard.readOnly}</AppEmbedReadOnlyNote>
                  </article>
                );
              }
              if (isFinishedEmbed) {
                return (
                  <article key={record.record_id ?? idx} className="mb-3">
                    <AppOutputCard appSlug={record.app_slug} isEmbed={true} />
                  </article>
                );
              }
              if (record.status === 'escalated') {
                return (
                  <article key={record.record_id ?? idx} className="mb-3">
                    <AppEscalatedCard
                      appSlug={record.app_slug}
                      viewState={record.view_state}
                      escalatedTo={record.escalated_to}
                    />
                  </article>
                );
              }
              if (renderAppEmbed) {
                return (
                  <article key={record.record_id ?? idx} className="mb-3">
                    <AppEmbedFrame>{renderAppEmbed(record)}</AppEmbedFrame>
                  </article>
                );
              }
            }

            if (record.type === 'app-output') {
              return (
                <article key={record.record_id ?? idx} className="mb-3">
                  <AppOutputCard appSlug={record.app_slug} />
                </article>
              );
            }

            const roleName = record.role?.name ?? record.role ?? 'system';
            const rawContent = record.content?.text ?? record.content ?? '';
            let content = typeof rawContent === 'string' ? rawContent : JSON.stringify(rawContent, null, 2);

            const replyOnlyText = extractReplyOnlyPlanText(roleName, record.content?.text ?? record.content);
            const isReplyOnlyPlan = Boolean(replyOnlyText);
            if (isReplyOnlyPlan) {
              content = replyOnlyText;
            }

            const recordAttachments = record.attachments || record.metadata?.attachments || [];
            const hasPlanOrThought =
              Boolean(record.thought) ||
              (Array.isArray(record.execution_plan) && record.execution_plan.length > 0);

            if (
              !content &&
              recordAttachments.length === 0 &&
              !hasPlanOrThought &&
              !record.isThinking &&
              !record.isSynthesizing &&
              !record.isExecutingPlan
            ) {
              return null;
            }

            if (roleName === 'user') {
              return (
                <article key={record?.record_id ?? idx} className="d-flex justify-content-end mb-3">
                  <ChatBubble
                    role="user"
                    createdAt={record.created?.timestamp ?? record.created_at}
                    attachments={recordAttachments}
                  >
                    {content}
                  </ChatBubble>
                </article>
              );
            }

            let variant = resolveSystemResponseVariant(records, record);
            if (isReplyOnlyPlan) {
              variant = 'default';
            }

            let thoughtContent = record.thought;
            let planContent = record.execution_plan;
            let hasThought = Boolean(thoughtContent);
            let hasPlan = planContent && planContent.length > 0;

            if (!hasThought || !hasPlan) {
              if (variant === 'gradient') {
                const contextMeta = extractContextMetadata(records, record);
                if (!hasThought && contextMeta.thought) {
                  thoughtContent = contextMeta.thought;
                  hasThought = true;
                }
                if (!hasPlan && contextMeta.plan) {
                  planContent = contextMeta.plan;
                  hasPlan = Boolean(planContent && planContent.length > 0);
                }
              }
            }
            if (!hasThought && record?.metadata?.thought) {
              thoughtContent = record.metadata.thought;
              hasThought = true;
            }
            if (!hasPlan && record?.metadata?.execution_plan) {
              planContent = record.metadata.execution_plan;
              hasPlan = Boolean(planContent && planContent.length > 0);
            }

            const hasNonReplyPlan = hasPlan && planContent.some((step) => step.command_id !== 'reply');
            const isStreamingThought = Boolean(record.isThinking);

            return (
              <article key={record?.record_id ?? idx} className="mb-3">
                {(isStreamingThought || record.isExecutingPlan || (!isReplyOnlyPlan && (hasThought || hasPlan) && hasNonReplyPlan)) && (
                  <ThoughtProcess
                    thought={thoughtContent}
                    plan={planContent}
                    durationMs={record.durationMs}
                    isStreaming={isStreamingThought}
                    isExecuting={Boolean(record.isExecutingPlan)}
                    defaultExpanded={true}
                  />
                )}
                {(content || record.isSynthesizing) && (
                  <SystemResponse
                    variant={variant}
                    label={record.label}
                    isSynthesizing={Boolean(record.isSynthesizing)}
                    isStreaming={Boolean(
                      record.isThinking || record.isExecutingPlan || record.isSynthesizing || record.isSynthesisStreaming,
                    )}
                    createdAt={record.created?.timestamp ?? record.created_at}
                  >
                    {content}
                  </SystemResponse>
                )}
              </article>
            );
          })}
          {isThinking && <StreamingIndicator startedAt={thinkingStartTimeRef.current} />}
          </div>
        </SidebarSection>
        );
      })()}

      {mode === 'page' ? (
        <PageComposerFooter className="px-2 pt-2 pb-3 d-flex justify-content-center">
          <div className="w-100" style={{ maxWidth: 720 }}>
            <CognitiveEntryComponent
              itemOnAction={itemOnAction}
              canSendMessage={canSendMessage}
              setCanSendMessage={setCanSendMessage}
              entitySelected={conversation}
              autoFocus={autoFocus}
              fullWidth={true}
              manualInference={isConversationView}
              commandCenterCommands={isConversationView ? (allCommands ?? commands) : undefined}
              prefillEntry={null}
              onPrefillConsumed={onPrefillConsumed}
            />
          </div>
        </PageComposerFooter>
      ) : (
        <section className={`px-2 ${isConversationView ? 'mt-auto pt-2 pb-3 border-top' : 'mb-5 pb-5'}`}>
          <CognitiveEntryComponent
            itemOnAction={itemOnAction}
            canSendMessage={canSendMessage}
            setCanSendMessage={setCanSendMessage}
            entitySelected={conversation}
            autoFocus={autoFocus}
            fullWidth={false}
            manualInference={isConversationView}
            commandCenterCommands={isConversationView ? (allCommands ?? commands) : undefined}
            prefillEntry={mode === 'sidebar' ? prefillEntry : null}
            onPrefillConsumed={onPrefillConsumed}
          />
        </section>
      )}
    </>
  );
};

export default CognitiveEntryManagerComponent;
