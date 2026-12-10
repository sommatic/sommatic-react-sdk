const WORKFLOW_NAVIGATOR_SLUG = 'sommatic-workflow-navigator';

const SAME_LANGUAGE = "Respond in the same language as the user's most recent message.";

const DEFAULT_INSTRUCTION = `Acknowledge this data briefly. The user may ask questions about it later. ${SAME_LANGUAGE}`;

const WORKFLOW_RUN_INSTRUCTION = [
  'This is the result of the workflow run the user asked for.',
  'Show the user what the workflow produced, from `output`: give its result in plain words and quote any text the',
  'workflow wrote exactly as it is. Do not list ids, operators or steps.',
  'If `status` is not a success, say that the run did not finish and which step failed, from `failed_step`.',
  SAME_LANGUAGE,
].join(' ');

const FAILED_STATUSES = ['failed', 'error', 'technical-failure', 'business-failure', 'cancelled'];

const isPlainObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

const statusNameOf = (status) => (typeof status === 'string' ? status : status?.name || '');

const failedStepOf = (steps) => {
  const failed = (Array.isArray(steps) ? steps : []).find((step) => FAILED_STATUSES.includes(statusNameOf(step?.status)));
  return failed?.operator || null;
};

/**
 * What an app's submitted output tells the model, and how the model should answer.
 *
 * A Workflow Navigator run is reduced to what the person asked for, the workflow's result: its status and output,
 * plus the failed step when it did not finish. Ids and the step list stay out, so the answer shows the result rather
 * than run bookkeeping (the Navigator card above already shows the instance). Any other app's output goes as it is.
 *
 * @param {string} appSlug - Slug of the app that submitted the output.
 * @param {*} outputPayload - What the app passed to `sdk.submitOutput()`.
 * @returns {{ source: *, instruction: string }} The data to send and the instruction that follows it.
 */
export const synthesisSourceOf = (appSlug, outputPayload) => {
  if (appSlug !== WORKFLOW_NAVIGATOR_SLUG || !isPlainObject(outputPayload)) {
    return { source: outputPayload, instruction: DEFAULT_INSTRUCTION };
  }

  const status = statusNameOf(outputPayload.status) || null;
  const source = { status, output: outputPayload.output ?? null };
  if (FAILED_STATUSES.includes(status)) {
    source.failed_step = failedStepOf(outputPayload.steps);
  }

  return { source, instruction: WORKFLOW_RUN_INSTRUCTION };
};
