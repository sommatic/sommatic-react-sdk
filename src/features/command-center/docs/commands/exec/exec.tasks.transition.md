# `command_center.exec.tasks.transition`

**Label:** `/task-transition`  
**Category:** Exec  
**File:** `commands/exec/taskTransition.action.js`

---

## Purpose

Applies a lifecycle transition to a HITL task: `assign`, `claim`, `start`, `complete`, `reject`, `invalidate` or `expire`. It is the generic form of `exec.tasks.claim` and `exec.tasks.complete`, and the only command that can reject, invalidate or expire a task.

---

## When to Use

- "Reject task XYZ because the document is illegible."
- "Assign task XYZ to Ana."
- Any transition that has no dedicated command.

Prefer `exec.tasks.claim` and `exec.tasks.complete` when they apply.

---

## Arguments

| Argument | Type | Required | Description |
|----------|------|----------|-------------|
| `task_id` | `string` | Yes | ID of the task to transition. |
| `transition_name` | `string` | Yes | One of `assign`, `claim`, `start`, `complete`, `reject`, `invalidate`, `expire`. |
| `payload` | `object` | No | Extra data for the transition, e.g. `assignee`, `outputs`, `claimed_by`, `reason`. |

The action does not validate `transition_name` or `payload` itself: the backend decides whether the transition is allowed from the task's current state.

---

## Return Value

```js
{
  ok: true,
  title: "Transition 'reject' applied to task [task-abc123]",
  data: { id: 'task-abc123', status: '<status after the transition>' /* task as returned by the backend */ },
  receipt_id: 'rcpt_1772075473717_abc'
}
```

`data` is `response.result` when present, otherwise the raw response.

### Error Cases

```js
{ ok: false, error: { code: 'MISSING_ARGS', message: 'task_id and transition_name are required' } }
{ ok: false, error: { code: 'NO_TASK_SERVICE', message: 'Task service is not configured' } }
{ ok: false, error: { code: 'TRANSITION_FAILED', message: '<backend error message>' } }
```

---

## Implementation

```js
// commands/exec/taskTransition.action.js
export const action = async (args, registry) => {
  const { task_id, transition_name, payload } = args || {};

  if (!task_id || !transition_name) {
    return { ok: false, error: { code: 'MISSING_ARGS', message: 'task_id and transition_name are required' } };
  }

  const taskStore = registry?.taskService;
  if (!taskStore) {
    return { ok: false, error: { code: 'NO_TASK_SERVICE', message: 'Task service is not configured' } };
  }

  try {
    const response = await taskStore.transition({ id: task_id, transition_name, payload });
    const result = response?.result || response;

    const receipt = registry.pushReceipt?.({
      command_id: 'command_center.exec.tasks.transition',
      args,
      reversible: false,
      result,
    });

    return { ok: true, title: `Transition '${transition_name}' applied to task [${task_id}]`, data: result, receipt_id: receipt?.id };
  } catch (err) {
    return { ok: false, error: { code: 'TRANSITION_FAILED', message: err.message } };
  }
};
```

---

## Command Definition

```js
{
  id: 'command_center.exec.tasks.transition',
  label: '/task-transition',
  description: 'Apply a lifecycle transition to a Task (assign, claim, start, complete, reject, invalidate, expire)',
  isPriority: true,
  schema: {
    type: 'object',
    properties: {
      task_id: { type: 'string', description: 'ID of the task to transition.' },
      transition_name: {
        type: 'string',
        enum: ['assign', 'claim', 'start', 'complete', 'reject', 'invalidate', 'expire'],
        description: 'Transition to apply.'
      },
      payload: { type: 'object', nullable: true, description: 'Extra data for the transition (e.g. assignee, outputs, claimed_by).' }
    },
    required: ['task_id', 'transition_name']
  },
  action: (args) => Exec.taskTransition(args, registry),
}
```

---

## Task Service Contract

`registry.taskService.transition(data)` receives:

```js
{ id: 'task-abc123', transition_name: 'reject', payload: { reason: 'Illegible document' } }
```

With the SDK's `WorkManagementTaskService`, this is a `PATCH` to `/work-management/task/transition/`.
