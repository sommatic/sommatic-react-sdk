import RichTextResourceEditor from './RichTextResourceEditor.component.jsx';
import ListResourceEditor from './ListResourceEditor.component.jsx';
import TaxonomyResourceEditor from './TaxonomyResourceEditor.component.jsx';
import DocumentResourceEditor from './DocumentResourceEditor.component.jsx';
import ReferenceResourceEditor from './ReferenceResourceEditor.component.jsx';
import DatasetResourceEditor from './DatasetResourceEditor.component.jsx';
import PolicyResourceEditor from './PolicyResourceEditor.component.jsx';
import ManualResourceEditor from './ManualResourceEditor.component.jsx';

/**
 * The visual editor of each resource type. Every editor receives
 * `{ resource, content, onChange(nextContent), modeToggle, renderAppSurface, ui }` and renders `ContentHeader` with
 * `modeToggle`, so the visual/code switch sits in the same place for every type. Each block of the content carries
 * `id={blockAnchor(block.id)}`, so the outline in the navigation can scroll to it.
 */
export const CONTENT_EDITORS = {
  text: RichTextResourceEditor,
  list: ListResourceEditor,
  taxonomy: TaxonomyResourceEditor,
  document: DocumentResourceEditor,
  reference: ReferenceResourceEditor,
  dataset: DatasetResourceEditor,
  policy: PolicyResourceEditor,
  manual: ManualResourceEditor,
};
