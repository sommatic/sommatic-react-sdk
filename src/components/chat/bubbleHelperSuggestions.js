import { Search as SearchIcon } from '@mui/icons-material';
import { TaskAlt as TaskAltIcon } from '@mui/icons-material';
import { Explore as ExploreIcon } from '@mui/icons-material';
import { NearMe as NearMeIcon } from '@mui/icons-material';
import { Bolt as BoltIcon } from '@mui/icons-material';
import { EditNote as EditNoteIcon } from '@mui/icons-material';
import { ViewList as ViewListIcon } from '@mui/icons-material';
import { Widgets as WidgetsIcon } from '@mui/icons-material';
import { SmartToy as SmartToyIcon } from '@mui/icons-material';
import { Description as DescriptionIcon } from '@mui/icons-material';
import { AddTask as AddTaskIcon } from '@mui/icons-material';
import { Apps as AppsIcon } from '@mui/icons-material';
import { Person as PersonIcon } from '@mui/icons-material';
import { AccountTree as AccountTreeIcon } from '@mui/icons-material';
import { commandCenterLabels } from '../../i18n/dictionaries/command-center.labels.js';

const BUBBLE_HELPER_GROUPS = [
  {
    routePatterns: ['dashboard'],
    suggestions: [
      { key: 'whatsOnPage', icon: SearchIcon },
      { key: 'pendingTasks', icon: TaskAltIcon },
      { key: 'scopeSummary', icon: ExploreIcon },
      { key: 'goToProjects', icon: NearMeIcon },
      { key: 'commandCenterCapabilities', icon: BoltIcon },
    ],
  },
  {
    routePatterns: ['project/management', 'project'],
    suggestions: [
      { key: 'listPageData', icon: ViewListIcon },
      { key: 'actionsHere', icon: BoltIcon },
      { key: 'findProject', icon: SearchIcon },
      { key: 'pageOutline', icon: DescriptionIcon },
      { key: 'pageSurfaces', icon: WidgetsIcon },
    ],
  },
  {
    routePatterns: ['workflow-orchestration', 'flow-design'],
    suggestions: [
      { key: 'describeWorkflows', icon: AccountTreeIcon },
      { key: 'availableCapabilities', icon: BoltIcon },
      { key: 'controlPlaneOverview', icon: ExploreIcon },
      { key: 'pageActions', icon: WidgetsIcon },
      { key: 'goToOperators', icon: NearMeIcon },
    ],
  },
  {
    routePatterns: ['identity/organization', 'identity/users'],
    suggestions: [
      { key: 'pageData', icon: SearchIcon },
      { key: 'formsAndFields', icon: ViewListIcon },
      { key: 'fillForm', icon: EditNoteIcon },
      { key: 'availableSurfaces', icon: WidgetsIcon },
      { key: 'actionsHere', icon: BoltIcon },
    ],
  },
  {
    routePatterns: ['work-management', 'task'],
    suggestions: [
      { key: 'taskInbox', icon: TaskAltIcon },
      { key: 'tasksToClaim', icon: SearchIcon },
      { key: 'currentTaskDetails', icon: DescriptionIcon },
      { key: 'completeTask', icon: EditNoteIcon },
      { key: 'createTask', icon: AddTaskIcon },
    ],
  },
  {
    routePatterns: ['cognitive-infrastructure'],
    suggestions: [
      { key: 'cognitiveTools', icon: SmartToyIcon },
      { key: 'agentProfiles', icon: ViewListIcon },
      { key: 'commandCenterCapabilities', icon: BoltIcon },
      { key: 'promptTemplates', icon: DescriptionIcon },
      { key: 'goToLlmProviders', icon: NearMeIcon },
    ],
  },
  {
    routePatterns: ['chat', 'conversation'],
    suggestions: [
      { key: 'commandCenterAbilities', icon: BoltIcon },
      { key: 'myCapabilities', icon: ExploreIcon },
      { key: 'goToDashboard', icon: NearMeIcon },
      { key: 'pendingTasks', icon: TaskAltIcon },
      { key: 'whatIsOnPage', icon: SearchIcon },
    ],
  },
  {
    routePatterns: ['account', 'profile'],
    suggestions: [
      { key: 'pageInformation', icon: PersonIcon },
      { key: 'updateProfile', icon: EditNoteIcon },
      { key: 'interactiveForms', icon: WidgetsIcon },
      { key: 'goToDashboard', icon: NearMeIcon },
      { key: 'pageOutline', icon: DescriptionIcon },
    ],
  },
  {
    routePatterns: ['app-engine'],
    suggestions: [
      { key: 'availableApps', icon: AppsIcon },
      { key: 'pageOutline', icon: DescriptionIcon },
      { key: 'pageActionsHere', icon: BoltIcon },
      { key: 'interactiveSurfaces', icon: WidgetsIcon },
      { key: 'goToDashboard', icon: NearMeIcon },
    ],
  },
];

const FALLBACK_SUGGESTIONS = [
  { key: 'whatsOnPage', icon: SearchIcon },
  { key: 'whatCanIDo', icon: BoltIcon },
  { key: 'myPendingTasks', icon: TaskAltIcon },
  { key: 'commandCenterCapabilities', icon: ExploreIcon },
  { key: 'goToDashboard', icon: NearMeIcon },
  { key: 'describeScope', icon: DescriptionIcon },
];

export function selectBubbleHelpers(pathname, count = 4, suggestionLabels = commandCenterLabels.en.suggestions) {
  const resolveText = (item) => ({ ...item, text: suggestionLabels?.[item.key] || commandCenterLabels.en.suggestions[item.key] });

  if (!pathname) {
    return FALLBACK_SUGGESTIONS.slice(0, count).map(resolveText);
  }

  const lowerPath = pathname.toLowerCase();

  const matchingGroups = BUBBLE_HELPER_GROUPS.filter((group) =>
    group.routePatterns.some((pattern) => lowerPath.includes(pattern.toLowerCase())),
  );

  let pool = (
    matchingGroups.length > 0 ? matchingGroups.flatMap((group) => group.suggestions) : [...FALLBACK_SUGGESTIONS]
  ).map(resolveText);

  const seen = new Set();
  pool = pool.filter((item) => {
    if (seen.has(item.text)) {
      return false;
    }
    seen.add(item.text);
    return true;
  });

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, count);
}
