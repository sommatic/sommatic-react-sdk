// Chain validation rules for flow designer nodes.
// Mirrors `chain_constraints` declared in orchestrator .definition.js files.
// Keyed by operator slug. `messageKey` resolves against the `flows.chainRules` labels.

export const CHAIN_RULES = {
  'human.task.create': {
    next: [
      {
        when: { has_hag: true },
        required_slug: 'human.approval.gate',
        messageKey: 'approvalGateRequired',
      },
    ],
  },
  'human.approval.gate': {
    prev: {
      required_slug: 'human.task.create',
      messageKey: 'taskCreateRequired',
    },
  },
};
