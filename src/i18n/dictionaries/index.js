import { commandCenterLabels } from './command-center.labels.js';
import { chatLabels } from './chat.labels.js';
import { flowsLabels } from './flows.labels.js';
import { flowsNodeConfigLabels } from './flows-node-config.labels.js';
import { tasksFormLabels } from './tasks-form.labels.js';
import { tasksDetailLabels } from './tasks-detail.labels.js';
import { taskNotificationLabels } from './task-notification.labels.js';
import { cognitiveResourceLabels } from './cognitive-resource.labels.js';
import { cognitiveResourceEditorLabelsOf } from './cognitive-resource-editors/index.js';
import { sharedLabels } from './shared.labels.js';
import { SUPPORTED_LOCALES } from '../labels.helpers.js';

const buildLocale = (locale) => ({
  commandCenter: commandCenterLabels[locale],
  chat: chatLabels[locale],
  flows: { ...flowsLabels[locale], nodeConfig: flowsNodeConfigLabels[locale] },
  tasks: { form: tasksFormLabels[locale], detail: tasksDetailLabels[locale] },
  taskNotification: taskNotificationLabels[locale],
  cognitiveResource: { ...cognitiveResourceLabels[locale], ...cognitiveResourceEditorLabelsOf(locale) },
  shared: sharedLabels[locale],
});

// Every user-facing string of the SDK, per locale. The three trees are structurally identical.
export const SOMMATIC_LABELS = Object.freeze(
  SUPPORTED_LOCALES.reduce((dictionaries, locale) => ({ ...dictionaries, [locale]: buildLocale(locale) }), {}),
);
