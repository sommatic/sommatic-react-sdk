# `command_center.exec.workflow.run`

**Label:** `/run-workflow`  
**Category:** Exec  
**File:** `commands/exec/runWorkflow.action.js`

---

## Purpose

Resolves a workflow by intent and hands it to the **Workflow Navigator** app (`sommatic-workflow-navigator`), opened in `command-center` launch mode. The command does **not** execute the workflow itself: the app runs it, shows live per-node progress and returns the result through `sdk.submitOutput()`, so the execution plan can continue (for example, chaining into another app).

No pre-defined Trigger artifact is required. The run is attributed through an `execution_source` stamped on the descriptor.

---

## When to Use

- "Run this workflow" while a workflow is open on screen.
- "Run the pet recommendations workflow" from any screen: the workflow is resolved by name within the organization.
- As a step of an execution plan that needs a workflow result before continuing.

---

## Arguments

| Argument | Type | Required | Description |
|----------|------|----------|-------------|
| `workflow_name` | `string` | No | Name the user referenced. Used only when no id is given and no runnable workflow is open on screen. |
| `flow_definition_id` | `string` | No | Definition (draft) to run in test mode. |
| `flow_version_id` | `string` | No | Compiled version to run in production mode. Takes priority over `flow_definition_id`. |
| `input` | `object` | No | Input payload: only the values to change. Each one is put where the trigger's example keeps it (see Input Binding). |

At least one of the three resolution paths must succeed (see below); otherwise the command returns `MISSING_FLOW_ID`.

---

## Resolution Cascade

Explicit arguments always win:

1. **`flow_definition_id` / `flow_version_id`** from the arguments.
2. **The workflow open on screen:** the `page-context` snapshot's `payload.run` descriptor, when `run.runnable` is true. It also provides the run name and the trigger's `input_example`.
3. **`workflow_name`:** searched in the organization through `WorkflowOrchestrationFlowDefinitionService.getByParameters({ queryselector: 'search', search, organization_id, exclude_status: 'deleted', pageSize: 1 })`. The first match is used; its trigger node's `config.payload_template` becomes the example input.

---

## Input Binding

The run input is `placeRunInput(inputExample, args.input)` (`exec/runInput.utils.js`): each caller value is put where
the example keeps it.

| Caller key | Example `{ refund: { amount: 45, days_since_delivery: 12 } }` | Result |
| --- | --- | --- |
| Same name at the top level | `{ refund: { amount: 150 } }` | Objects merge field by field: `refund.days_since_delivery` stays 12 |
| A nested field's last name, when only one nested field has it | `{ amount: 150 }` | `refund.amount` is 150 |
| A nested field's path, in any spelling | `{ refund_amount: 150 }`, `{ refundAmount: 150 }`, `{ 'refund.amount': 150 }` | `refund.amount` is 150 |
| No match, or more than one | `{ note: 'rush' }` | Added at the top level |

A top-level field wins over a nested one of the same name, and arrays and values replace the field. Then, only for
keys the trigger payload already declares:

| Key | Bound to, when empty |
|-----|----------------------|
| `source_url` | URL of the latest file attached in the Command Center (`registry.getActiveAttachments()`), unless the caller passed `input.source_url`. |
| `assignee` | The current user's identity. |
| `organization_id` | The current user's organization. |

---

## Return Value

An `app-embed` descriptor that opens the Navigator:

```js
{
  ok: true,
  type: 'app-embed',
  title: 'Running workflow "Pet recommendations"',
  app_embed: {
    app_slug: 'sommatic-workflow-navigator',
    route_path: '/run',
    launch_mode: 'command-center',
    input_payload: {
      run: {
        flow_definition_id: 'flow-def-abc123',
        flow_version_id: null,
        input: { text: 'Small dog, lives in an apartment' },
        organization_id: 'org-xyz',
        user_identity: 'user-123',
        execution_source: {
          source: 'command-center',
          app_slug: 'sommatic-workflow-navigator',
          actor: 'user-123',
          intent_text: 'pet recommendations'
        },
        name: 'Pet recommendations'
      }
    }
  },
  receipt_id: 'rcpt_1772075473717_abc'
}
```

### Error Cases

```js
{ ok: false, error: { code: 'MISSING_FLOW_ID', message: 'No workflow could be resolved. Provide flow_definition_id, flow_version_id, or a workflow_name that matches one in your organization.' } }
```

A failed name lookup is not an error by itself: it falls through to `MISSING_FLOW_ID`.

---

## Command Definition

```js
{
  id: 'command_center.exec.workflow.run',
  label: '/run-workflow',
  description: 'Run a workflow by intent. Hands the workflow to the Workflow Navigator app, which executes it, shows live per-node progress, and returns the result to continue the plan...',
  isPriority: true,
  schema: {
    type: 'object',
    properties: {
      workflow_name: { type: 'string' },
      flow_definition_id: { type: 'string' },
      flow_version_id: { type: 'string' },
      input: { type: 'object' }
    }
  },
  action: (args) => Exec.runWorkflow(args, registry),
}
```

The full description text lives in `commands/definitions.js`.

---

## Receipt

A receipt is pushed with `command_id: 'command_center.exec.workflow.run'` and `reversible: false`. A started run cannot be undone with `exec.undo`.
