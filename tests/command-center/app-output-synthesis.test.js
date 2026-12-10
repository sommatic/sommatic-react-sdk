import { test } from 'node:test';
import assert from 'node:assert/strict';

import { synthesisSourceOf } from '../../src/components/chat/appOutputSynthesis.utils.js';

const RUN = {
  instance_id: 'wf-flow-instance-1',
  flow_definition_id: 'wf-flow-definition-1',
  status: 'success',
  steps: [{ node_id: 'a', operator: 'manual.trigger', status: 'success' }],
  output: { text: 'Refund for SO-1042 sent to review.' },
};

test('a workflow run gives the model its status and output, not ids or steps', () => {
  const { source, instruction } = synthesisSourceOf('sommatic-workflow-navigator', RUN);
  assert.deepEqual(source, { status: 'success', output: { text: 'Refund for SO-1042 sent to review.' } });
  assert.match(instruction, /what the workflow produced/);
  assert.match(instruction, /Do not list ids/);
});

test('a failed run also names the step that failed', () => {
  const failed = { ...RUN, status: 'failed', output: undefined, steps: [...RUN.steps, { operator: 'io.http', status: { name: 'error' } }] };
  assert.deepEqual(synthesisSourceOf('sommatic-workflow-navigator', failed).source, {
    status: 'failed',
    output: null,
    failed_step: 'io.http',
  });
});

test('the output of any other app goes as it is', () => {
  const payload = { data: [[{ value: 'name' }]] };
  const { source, instruction } = synthesisSourceOf('stoneos-sheets', payload);
  assert.equal(source, payload);
  assert.match(instruction, /Acknowledge this data briefly/);
});
