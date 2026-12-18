// src/index.js

export { configureSommatic, resolveSommaticBaseUrl } from './config/sommatic-config';
export { services } from './services/index';
export {
  BaseApi,
  fetchEntityCollection,
  fetchMultipleEntities,
  updateEntityRecord,
  createEntityRecord,
  deleteEntityRecord,
  TemplateService,
  ConversationManagementService,
  ConversationExecutionService,
  ConversationRecordService,
  FgnClassificatorService,
  CognitiveInfrastructureAgentProfileService,
  CognitiveInfrastructureCognitiveToolService,
  CognitiveInfrastructureLLMProviderService,
  CognitiveInfrastructureLLMInvocationService,
  CognitiveInfrastructurePromptTemplateService,
  CognitiveInfrastructureKnowledgeResourceService,
  CognitiveInfrastructureKnowledgeResourceBindingService,
  CognitiveInfrastructureDatasourceService,
  CognitiveInfrastructureMemoryStoreService,
  CognitiveInfrastructureMemoryEntryService,
  CognitiveInfrastructureMemorySourceService,
  CognitiveInfrastructureMemoryOperationService,
  CognitiveInfrastructureMemoryStoreProjectLinkService,
  NotificationManagementService,
  CommunicationUploadService,
  MessagingEnvelopeService,
  DeviceManagementService,
  IdentityOrganizationManagementService,
  IdentityUserManagementService,
  ProjectManagementService,
  WorkManagementTaskService,
  WorkflowOrchestrationFlowVersionService,
  WorkflowOrchestrationFlowDefinitionService,
  WorkflowOrchestrationFlowPolicyService,
  WorkflowOrchestrationConnectorService,
  WorkflowOrchestrationEndpointTemplateService,
  PlatformInfrastructureCredentialService,
  PlatformInfrastructureGitRepositoryService,
  PlatformInfrastructureGitSyncService,
  CatalogTemplateService,
  CatalogLearningResourceService,
  WorkflowOrchestrationDataSourceService,
  WorkflowOrchestrationMemoryStoreService,
  WorkflowOrchestrationOperatorService,
  WorkflowOrchestrationOperatorEntitlementService,
  WorkflowOrchestrationTriggerService,
  WorkflowOrchestrationTimerService,
  WorkflowOrchestrationExecutionService,
  WorkflowOrchestrationFlowInstanceResultService,
  WorkflowOrchestrationNodeExecutionService,
  WorkflowOrchestrationPayloadBlobService,
  WorkflowOrchestrationFlowInstanceService,
  WorkflowOrchestrationEnvelopeService,
  WorkflowOrchestrationExtensionPointService,
  WorkflowOrchestrationPluginService,
  WorkflowOrchestrationPlugingRuntimeHostService,
  WorkflowOrchestrationDeploymentService,
  WorkflowOrchestrationGraphService,
  WorkflowOrchestrationNodeDefinitionService,
  WorkflowOrchestrationNodeEdgeService,
  WorkflowOrchestrationIngressBindingService,
  CognitiveInfrastructureLLMProviderService as LlmProviderService,
  WorkflowOrchestrationOperatorService as WorkflowOperatorService,
  WorkflowOrchestrationTriggerService as WorkflowTriggerService,
  WorkflowOrchestrationFlowDefinitionService as WorkflowFlowDefinitionService,
  WorkflowOrchestrationFlowVersionService as WorkflowFlowVersionService,
} from './services/index';

export { useLocalStorage as useLocalStorage } from './hooks/useLocalStorage.hook.js';
export {
  NestableTree,
  NestableItem,
  NestableDropZone,
  NESTABLE_ROOT,
  DragHandle,
} from './components/shared/sortable/index.js';

import { withSommaticLocale } from './i18n/SommaticLocale.context.jsx';

import './styles/styles.css';
import './styles/fonts.css';
import './styles/bootstrap-namespaced.css';

/* Localization */
export { SommaticLocaleProvider, useSommaticLocale, useSommaticLabels } from './i18n/SommaticLocale.context.jsx';
export { SOMMATIC_LABELS } from './i18n/dictionaries/index.js';
export { SUPPORTED_LOCALES as SOMMATIC_LOCALES } from './i18n/labels.helpers.js';

/* Chat Components */
import CognitiveEntryManagerBase from './components/chat/CognitiveEntryManager.component.jsx';
export const CognitiveEntryManager = withSommaticLocale(CognitiveEntryManagerBase, 'chat');
import CognitiveEntryBase from './components/chat/CognitiveEntry.component.jsx';
export const CognitiveEntry = withSommaticLocale(CognitiveEntryBase, 'chat');
import ChatBubbleBase from './components/chat/ChatBubble.component.jsx';
export const ChatBubble = withSommaticLocale(ChatBubbleBase, 'chat');
import SystemResponseBase from './components/chat/SystemResponse.component.jsx';
export const SystemResponse = withSommaticLocale(SystemResponseBase, 'chat');
import ThoughtProcessBase from './components/chat/ThoughtProcess.component.jsx';
export const ThoughtProcess = withSommaticLocale(ThoughtProcessBase, 'chat');
import AppOutputCardBase from './components/chat/AppOutputCard.component.jsx';
export const AppOutputCard = withSommaticLocale(AppOutputCardBase, 'chat');

/* Command Center Components */
import CommandCenterSidebarBase from './components/command-center/CommandCenterSidebar.jsx';
export const CommandCenterSidebar = withSommaticLocale(CommandCenterSidebarBase, 'commandCenter');
import CommandCenterChatBase from './components/command-center/CommandCenterChat.jsx';
export const CommandCenterChat = withSommaticLocale(CommandCenterChatBase, 'commandCenter');
import CommandCenterTriggerBase from './components/command-center/CommandCenterTrigger.jsx';
export const CommandCenterTrigger = withSommaticLocale(CommandCenterTriggerBase, 'commandCenter');
import AppEmbedCardBase from './components/command-center/AppEmbedCard.component.jsx';
export const AppEmbedCard = withSommaticLocale(AppEmbedCardBase, 'commandCenter');
import AppEscalatedCardBase from './components/command-center/AppEscalatedCard.component.jsx';
export const AppEscalatedCard = withSommaticLocale(AppEscalatedCardBase, 'commandCenter');

/* Flows Components */
import FlowsManagerBase from './components/flows/FlowsManager.component.jsx';
export const FlowsManager = withSommaticLocale(FlowsManagerBase, 'flows');
import FlowsToolbarBase from './components/flows/toolbar/FlowsToolbar.component.jsx';
export const FlowsToolbar = withSommaticLocale(FlowsToolbarBase, 'flows');
import FlowsNodeConfigModalBase from './components/flows/flow-node-config/FlowsNodeConfigModal.component.jsx';
export const FlowsNodeConfigModal = withSommaticLocale(FlowsNodeConfigModalBase, 'flows');
import { FlowsSseConsole as FlowsSseConsoleBase } from './components/flows/sse-console/FlowsSseConsole.component.jsx';
export const FlowsSseConsole = withSommaticLocale(FlowsSseConsoleBase, 'flows');
export { useSseConsole } from './hooks/useSseConsole.js';

/* Command Center Features */
export { useCommandCenterAgent } from './features/command-center/hooks/useCommandCenterAgent.js';
export { CommandCenterProvider } from './features/command-center/context/CommandCenter.context.jsx';
export { useCommandCenter } from './features/command-center/hooks/useCommandCenter.hook.js';
export { useSommaticContextSource } from './features/command-center/hooks/useSommaticContextSource.hook.js';
export { useSommaticSurface } from './features/command-center/hooks/useSommaticSurface.hook.js';
export { useSommaticSelection } from './features/command-center/hooks/useSommaticSelection.hook.js';
export { useSommaticFocus } from './features/command-center/hooks/useSommaticFocus.hook.js';

/* Command Center Commands */
export { getReadCommands, getExecCommands } from './features/command-center/commands/index.js';

/* Task Notification Components */
import {
  TaskNotificationToast as TaskNotificationToastBase,
  TaskQuickViewOverlay as TaskQuickViewOverlayBase,
} from './components/task-notification/index.js';
export const TaskNotificationToast = withSommaticLocale(TaskNotificationToastBase, 'taskNotification');
export const TaskQuickViewOverlay = withSommaticLocale(TaskQuickViewOverlayBase, 'taskNotification');
export {
  useNotificationPreferences,
  readNotificationPreferences,
  writeNotificationPreferences,
  isQuietNow,
  shouldNotify,
  NOTIFICATION_PREFS_KEY,
  NOTIFICATION_PREFS_EVENT,
} from './hooks/useNotificationPreferences.js';

/* Task Components */
import TaskDetailWorkspaceBase from './components/tasks/detail/TaskDetailWorkspace.component.jsx';
export const TaskDetailWorkspace = withSommaticLocale(TaskDetailWorkspaceBase, 'tasks');
import TaskDetailHeaderBase from './components/tasks/detail/TaskDetailHeader.component.jsx';
export const TaskDetailHeader = withSommaticLocale(TaskDetailHeaderBase, 'tasks');
import TaskOverviewTabBase from './components/tasks/detail/tabs/TaskOverviewTab.component.jsx';
export const TaskOverviewTab = withSommaticLocale(TaskOverviewTabBase, 'tasks');
import TaskEvidenceTabBase from './components/tasks/detail/tabs/TaskEvidenceTab.component.jsx';
export const TaskEvidenceTab = withSommaticLocale(TaskEvidenceTabBase, 'tasks');
import TaskOutputTabBase from './components/tasks/detail/tabs/TaskOutputTab.component.jsx';
export const TaskOutputTab = withSommaticLocale(TaskOutputTabBase, 'tasks');
import TaskActivityTabBase from './components/tasks/detail/tabs/TaskActivityTab.component.jsx';
export const TaskActivityTab = withSommaticLocale(TaskActivityTabBase, 'tasks');
import TaskOutputFormBase from './components/tasks/output/TaskOutputForm.component.jsx';
export const TaskOutputForm = withSommaticLocale(TaskOutputFormBase, 'tasks');
import SchemaFieldBuilderBase from './components/tasks/create/SchemaFieldBuilder.component.jsx';
export const SchemaFieldBuilder = withSommaticLocale(SchemaFieldBuilderBase, 'tasks');
import EvidenceBlockBuilderBase from './components/tasks/create/EvidenceBlockBuilder.component.jsx';
export const EvidenceBlockBuilder = withSommaticLocale(EvidenceBlockBuilderBase, 'tasks');
import TaskManagerQuickCreateBase from './components/tasks/quick-actions/create/TaskManagerQuickCreate.component.jsx';
export const TaskManagerQuickCreate = withSommaticLocale(TaskManagerQuickCreateBase, 'tasks');
import TaskManagerEditBase from './components/tasks/edit/TaskManagerEdit.component.jsx';
export const TaskManagerEdit = withSommaticLocale(TaskManagerEditBase, 'tasks');

/* Task Hooks */
export { useTaskSLAMonitor } from './hooks/useTaskSLAMonitor.js';
export { useTaskInbox } from './hooks/useTaskInbox.js';

/* Event Stream */
export { useEventStream } from './hooks/useEventStream.js';

/* App Engine Hooks */
export { default as useAppStateSync } from './hooks/useAppStateSync.js';

/* Streams */
export { BaseStream, WorkManagementTaskStreamService, WorkflowOrchestrationExecutionStreamService } from './streams/index.js';

/* Task Sidebar */
import TasksSidebarBase from './components/tasks/sidebar/TasksSidebar.component.jsx';
export const TasksSidebar = withSommaticLocale(TasksSidebarBase, 'tasks');

/* HITL Constants */
export {
  APPROVAL_TYPES,
  APPROVAL_TYPE_BY_NAME,
  APPROVAL_TYPES_BY_TASK_TYPE,
  HITL_APP_SLUG,
  HITL_EXTRAS_TEMPLATES,
} from './constants/hitl-approval-types.js';

/* HITL Components */
import HitlApprovalGateBase from './components/tasks/detail/hitl/HitlApprovalGate.component.jsx';
export const HitlApprovalGate = withSommaticLocale(HitlApprovalGateBase, 'tasks');
import HitlDynamicFieldsBase from './components/tasks/create/HitlDynamicFields.component.jsx';
export const HitlDynamicFields = withSommaticLocale(HitlDynamicFieldsBase, 'tasks');

/* Shared Components */
import ProjectPickerBase from './components/shared/project-picker/ProjectPicker.component.jsx';
export const ProjectPicker = withSommaticLocale(ProjectPickerBase, 'shared');

/* Cognitive Resource Components */
import KnowledgeResourceTypeBadgeBase from './components/cognitive-resource/KnowledgeResourceTypeBadge.component.jsx';
export const KnowledgeResourceTypeBadge = withSommaticLocale(KnowledgeResourceTypeBadgeBase, 'cognitiveResource');
import KnowledgeResourceStatusBadgeBase from './components/cognitive-resource/KnowledgeResourceStatusBadge.component.jsx';
export const KnowledgeResourceStatusBadge = withSommaticLocale(KnowledgeResourceStatusBadgeBase, 'cognitiveResource');

/* Cognitive Resource Content Editors */
import RichTextResourceEditorBase from './components/cognitive-resource/editor/content-editors/RichTextResourceEditor.component.jsx';
export const RichTextResourceEditor = withSommaticLocale(RichTextResourceEditorBase, 'cognitiveResource');
import ListResourceEditorBase from './components/cognitive-resource/editor/content-editors/ListResourceEditor.component.jsx';
export const ListResourceEditor = withSommaticLocale(ListResourceEditorBase, 'cognitiveResource');
import TaxonomyResourceEditorBase from './components/cognitive-resource/editor/content-editors/TaxonomyResourceEditor.component.jsx';
export const TaxonomyResourceEditor = withSommaticLocale(TaxonomyResourceEditorBase, 'cognitiveResource');
import DocumentResourceEditorBase from './components/cognitive-resource/editor/content-editors/DocumentResourceEditor.component.jsx';
export const DocumentResourceEditor = withSommaticLocale(DocumentResourceEditorBase, 'cognitiveResource');
import ReferenceResourceEditorBase from './components/cognitive-resource/editor/content-editors/ReferenceResourceEditor.component.jsx';
export const ReferenceResourceEditor = withSommaticLocale(ReferenceResourceEditorBase, 'cognitiveResource');
import DatasetResourceEditorBase from './components/cognitive-resource/editor/content-editors/DatasetResourceEditor.component.jsx';
export const DatasetResourceEditor = withSommaticLocale(DatasetResourceEditorBase, 'cognitiveResource');

/* Cognitive Resource Editor */
import CognitiveResourceEditorBase from './components/cognitive-resource/editor/CognitiveResourceEditor.component.jsx';
export const CognitiveResourceEditor = withSommaticLocale(CognitiveResourceEditorBase, 'cognitiveResource');
import CognitiveResourceEditorHeaderBase from './components/cognitive-resource/editor/CognitiveResourceEditorHeader.component.jsx';
export const CognitiveResourceEditorHeader = withSommaticLocale(CognitiveResourceEditorHeaderBase, 'cognitiveResource');
import CognitiveResourceContextPanelBase from './components/cognitive-resource/editor/CognitiveResourceContextPanel.component.jsx';
export const CognitiveResourceContextPanel = withSommaticLocale(CognitiveResourceContextPanelBase, 'cognitiveResource');
import CognitiveResourcePreviewPanelBase from './components/cognitive-resource/editor/CognitiveResourcePreviewPanel.component.jsx';
export const CognitiveResourcePreviewPanel = withSommaticLocale(CognitiveResourcePreviewPanelBase, 'cognitiveResource');
import CognitiveResourceValidationPanelBase from './components/cognitive-resource/editor/CognitiveResourceValidationPanel.component.jsx';
export const CognitiveResourceValidationPanel = withSommaticLocale(CognitiveResourceValidationPanelBase, 'cognitiveResource');

/* Cognitive Resource Editor Tabs */
import CognitiveResourceOverviewTabBase from './components/cognitive-resource/editor/tabs/CognitiveResourceOverviewTab.component.jsx';
export const CognitiveResourceOverviewTab = withSommaticLocale(CognitiveResourceOverviewTabBase, 'cognitiveResource');
import CognitiveResourceContentTabBase from './components/cognitive-resource/editor/tabs/CognitiveResourceContentTab.component.jsx';
export const CognitiveResourceContentTab = withSommaticLocale(CognitiveResourceContentTabBase, 'cognitiveResource');
import CognitiveResourceGovernanceTabBase from './components/cognitive-resource/editor/tabs/CognitiveResourceGovernanceTab.component.jsx';
export const CognitiveResourceGovernanceTab = withSommaticLocale(CognitiveResourceGovernanceTabBase, 'cognitiveResource');
import CognitiveResourceUsageTabBase from './components/cognitive-resource/editor/tabs/CognitiveResourceUsageTab.component.jsx';
export const CognitiveResourceUsageTab = withSommaticLocale(CognitiveResourceUsageTabBase, 'cognitiveResource');
import CognitiveResourceBindingsTabBase from './components/cognitive-resource/editor/tabs/CognitiveResourceBindingsTab.component.jsx';
export const CognitiveResourceBindingsTab = withSommaticLocale(CognitiveResourceBindingsTabBase, 'cognitiveResource');

/* Cognitive Resource Quick Create */
import CognitiveResourceQuickCreateBase from './components/cognitive-resource/create/CognitiveResourceQuickCreate.component.jsx';
export const CognitiveResourceQuickCreate = withSommaticLocale(CognitiveResourceQuickCreateBase, 'cognitiveResource');

/* Cognitive Resource Detail */
import CognitiveResourceDetailBase from './components/cognitive-resource/detail/CognitiveResourceDetail.component.jsx';
export const CognitiveResourceDetail = withSommaticLocale(CognitiveResourceDetailBase, 'cognitiveResource');
import CognitiveResourcePropertiesCardBase from './components/cognitive-resource/detail/CognitiveResourcePropertiesCard.component.jsx';
export const CognitiveResourcePropertiesCard = withSommaticLocale(CognitiveResourcePropertiesCardBase, 'cognitiveResource');
import CognitiveResourceSummaryCardBase from './components/cognitive-resource/detail/CognitiveResourceSummaryCard.component.jsx';
export const CognitiveResourceSummaryCard = withSommaticLocale(CognitiveResourceSummaryCardBase, 'cognitiveResource');
import CognitiveResourceContentSnapshotCardBase from './components/cognitive-resource/detail/CognitiveResourceContentSnapshotCard.component.jsx';
export const CognitiveResourceContentSnapshotCard = withSommaticLocale(CognitiveResourceContentSnapshotCardBase, 'cognitiveResource');
import CognitiveResourceUsageCardBase from './components/cognitive-resource/detail/CognitiveResourceUsageCard.component.jsx';
export const CognitiveResourceUsageCard = withSommaticLocale(CognitiveResourceUsageCardBase, 'cognitiveResource');
import CognitiveResourceBindingsCardBase from './components/cognitive-resource/detail/CognitiveResourceBindingsCard.component.jsx';
export const CognitiveResourceBindingsCard = withSommaticLocale(CognitiveResourceBindingsCardBase, 'cognitiveResource');
export { normalizeKnowledgeResourceContent, readImportedKnowledgeContent } from './components/cognitive-resource/knowledgeResourceContent.schemas.js';

