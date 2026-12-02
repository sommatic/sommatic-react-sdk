import React, { useState, useCallback, useMemo } from 'react';
import { CodeEditor, TextEditor, serializeToMarkdown } from '@link-loom/react-sdk';
import {
  TextField,
  IconButton,
  Chip,
  Collapse,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Divider,
  useTheme,
} from '@mui/material';
import { WarningAmber as WarningAmberIcon } from '@mui/icons-material';
import { Add as AddIcon } from '@mui/icons-material';
import { DeleteOutline as DeleteOutlineIcon } from '@mui/icons-material';
import { ExpandMore as ExpandMoreIcon } from '@mui/icons-material';
import { ExpandLess as ExpandLessIcon } from '@mui/icons-material';
import { NotesOutlined as NotesOutlinedIcon } from '@mui/icons-material';
import { UnfoldMore as UnfoldMoreIcon } from '@mui/icons-material';
import { UnfoldLess as UnfoldLessIcon } from '@mui/icons-material';
import { OpenInFull as OpenInFullIcon } from '@mui/icons-material';
import { Close as CloseIcon } from '@mui/icons-material';
import styled from 'styled-components';
import { useSommaticLabels } from '../../../../i18n/SommaticLocale.context.jsx';

const EditorContainer = styled.section`
  background: var(--sommatic-bg-surface, #ffffff);
  border: 1px solid var(--sommatic-border, #e5e7eb);
  border-radius: 8px;
  padding: 16px;
`;

const CategoryCard = styled.article`
  background: var(--sommatic-bg-muted, #f9fafb);
  border: 1px solid var(--sommatic-border, #e5e7eb);
  border-radius: 6px;
  margin-bottom: 8px;
  overflow: hidden;
`;

const CategoryHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  cursor: pointer;
  &:hover {
    background: var(--sommatic-bg-hover, #f3f4f6);
  }
`;

const CategoryBody = styled.section`
  padding: 0 14px 14px;
  border-top: 1px solid var(--sommatic-border, #e5e7eb);
`;

const SubRow = styled.article`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 8px;
  border-radius: 4px;
  background: ${(props) => (props.$even ? 'var(--sommatic-bg-surface, #ffffff)' : 'var(--sommatic-bg-muted, #fafbfc)')};
  border: 1px solid ${(props) => (props.$showDesc ? 'var(--sommatic-border-strong, #d1d5db)' : 'transparent')};
  margin-top: 2px;

  &:hover {
    background: var(--sommatic-bg-hover, #f3f4f6);
    border-color: var(--sommatic-border, #e5e7eb);
  }
`;

const SubIndex = styled.span`
  font-size: 0.65rem;
  color: var(--sommatic-text-tertiary, #9ca3af);
  font-weight: 600;
  min-width: 20px;
  text-align: center;
  user-select: none;
`;

const SummaryBar = styled.section`
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
  padding: 12px 16px;
  background: var(--sommatic-bg-muted, #f9fafb);
  border-radius: 6px;
  border: 1px solid var(--sommatic-border, #e5e7eb);
`;

const SummaryItem = styled.article`
  text-align: center;
  & .label {
    font-size: 0.7rem;
    color: var(--sommatic-text-secondary, #6b7280);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  & .value {
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--sommatic-text-primary, #1f2937);
  }
`;

const CompactInput = styled.input`
  border: none;
  background: transparent;
  outline: none;
  font-size: 0.8rem;
  color: var(--sommatic-text-primary, #1f2937);
  width: 100%;
  padding: 2px 4px;
  border-radius: 3px;

  &:focus {
    background: var(--sommatic-bg-surface, #ffffff);
    box-shadow: 0 0 0 1px #3a2e4f;
  }

  &::placeholder {
    color: var(--sommatic-text-disabled, #c4c9d1);
    font-style: italic;
  }
`;

function markdownToHtml(md) {
  if (!md) return '';
  let html = md
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/~~(.+?)~~/g, '<s>$1</s>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');

  const lines = html.split('\n');
  const result = [];
  let inList = false;

  for (const line of lines) {
    if (/^- (.+)$/.test(line)) {
      if (!inList) { result.push('<ul>'); inList = true; }
      result.push(line.replace(/^- (.+)$/, '<li>$1</li>'));
    } else {
      if (inList) { result.push('</ul>'); inList = false; }
      if (line.startsWith('<h')) { result.push(line); }
      else if (line.trim() === '') { result.push(''); }
      else { result.push(`<p>${line}</p>`); }
    }
  }
  if (inList) result.push('</ul>');

  return result.join('');
}

function TaxonomyResourceEditor({ content = {}, onChange, ui = {} }) {
  const theme = useTheme();
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const common = labels.common || {};
  const copy = labels.taxonomyEditor || {};

  const [viewMode, setViewMode] = useState('builder');
  const [expandedCategories, setExpandedCategories] = useState({});
  const [expandedSubDescriptions, setExpandedSubDescriptions] = useState({});
  const [expandedCategoryDescriptions, setExpandedCategoryDescriptions] = useState({});
  const [modalEditor, setModalEditor] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const categories = content?.structured_data?.categories || [];
  const editorTheme = theme?.palette?.mode === 'dark' ? 'vs-dark' : 'vs-light';
  const totalSubcategories = categories.reduce((acc, cat) => acc + (cat?.subcategories?.length || 0), 0);

  const updateCategories = useCallback(
    (nextCategories) => {
      if (!onChange) {
        return;
      }

      onChange({
        ...content,
        format: 'json',
        structured_data: {
          ...content?.structured_data,
          categories: nextCategories,
        },
      });
    },
    [content, onChange]
  );

  const toggleCategory = useCallback((index) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  }, []);

  // Showing a category's description also opens the category, so the editor appears right below its header.
  const toggleCategoryDescription = useCallback(
    (catIndex) => {
      const nextShown = !expandedCategoryDescriptions[catIndex];
      setExpandedCategoryDescriptions((prev) => ({ ...prev, [catIndex]: nextShown }));
      if (nextShown) {
        setExpandedCategories((prev) => ({ ...prev, [catIndex]: true }));
      }
    },
    [expandedCategoryDescriptions]
  );

  const toggleSubDescription = useCallback((catIndex, subIndex) => {
    const key = `${catIndex}-${subIndex}`;
    setExpandedSubDescriptions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }, []);

  const expandAllCategories = useCallback(() => {
    const all = {};
    categories.forEach((_, i) => {
      all[i] = true;
    });
    setExpandedCategories(all);
  }, [categories]);

  const collapseAllCategories = useCallback(() => {
    setExpandedCategories({});
  }, []);

  const handleCategoryChange = useCallback(
    (index, field, value) => {
      const next = categories.map((cat, i) => (i === index ? { ...cat, [field]: value } : cat));
      updateCategories(next);
    },
    [categories, updateCategories]
  );

  const handleAddCategory = useCallback(() => {
    const next = [...categories, { name: '', description: '', subcategories: [] }];
    updateCategories(next);
    setExpandedCategories((prev) => ({ ...prev, [next.length - 1]: true }));
  }, [categories, updateCategories]);

  const handleRemoveCategory = useCallback(
    (index) => {
      updateCategories(categories.filter((_, i) => i !== index));
    },
    [categories, updateCategories]
  );

  const handleSubcategoryChange = useCallback(
    (catIndex, subIndex, field, value) => {
      const next = categories.map((cat, ci) => {
        if (ci !== catIndex) {
          return cat;
        }

        const nextSubs = (cat.subcategories || []).map((sub, si) => (si === subIndex ? { ...sub, [field]: value } : sub));

        return { ...cat, subcategories: nextSubs };
      });
      updateCategories(next);
    },
    [categories, updateCategories]
  );

  const handleAddSubcategory = useCallback(
    (catIndex) => {
      const next = categories.map((cat, ci) => {
        if (ci !== catIndex) {
          return cat;
        }

        return {
          ...cat,
          subcategories: [...(cat.subcategories || []), { name: '', description: '' }],
        };
      });
      updateCategories(next);
    },
    [categories, updateCategories]
  );

  const handleRemoveSubcategory = useCallback(
    (catIndex, subIndex) => {
      const next = categories.map((cat, ci) => {
        if (ci !== catIndex) {
          return cat;
        }

        return {
          ...cat,
          subcategories: (cat.subcategories || []).filter((_, si) => si !== subIndex),
        };
      });
      updateCategories(next);
    },
    [categories, updateCategories]
  );

  const handleJsonChange = useCallback(
    (jsonString) => {
      try {
        const parsed = JSON.parse(jsonString);

        onChange({
          ...content,
          format: 'json',
          structured_data: parsed,
        });
      } catch {
        // Invalid JSON
      }
    },
    [content, onChange]
  );

  const openDescriptionModal = useCallback((catIndex, subIndex = null) => {
    const category = categories[catIndex];
    if (!category) return;

    const isSubcategory = subIndex !== null;
    const target = isSubcategory ? (category.subcategories || [])[subIndex] : category;
    const name = isSubcategory
      ? target?.name || format(common.subcategoryFallback, { index: subIndex + 1 })
      : category.name || format(common.categoryFallback, { index: catIndex + 1 });

    const initialValue = target?.description || '';
    setModalEditor({
      catIndex,
      subIndex,
      name,
      value: initialValue,
      initialValue,
    });
  }, [categories, common, format]);

  const handleModalSave = useCallback(() => {
    if (!modalEditor) return;

    const { catIndex, subIndex, value } = modalEditor;

    if (subIndex !== null) {
      handleSubcategoryChange(catIndex, subIndex, 'description', value);
    } else {
      handleCategoryChange(catIndex, 'description', value);
    }

    setModalEditor(null);
    setConfirmDiscard(false);
  }, [modalEditor, handleCategoryChange, handleSubcategoryChange]);

  // Dirty-tracking + confirm-on-close so Esc/click-outside/Cancel can't
  // silently destroy work. Description edits can be hundreds of lines — a
  // misclick should not be catastrophic.
  const modalIsDirty = Boolean(
    modalEditor && modalEditor.value !== modalEditor.initialValue,
  );

  const handleModalClose = useCallback(() => {
    if (modalIsDirty) {
      setConfirmDiscard(true);
      return;
    }
    setModalEditor(null);
  }, [modalIsDirty]);

  const handleDiscardChanges = useCallback(() => {
    setModalEditor(null);
    setConfirmDiscard(false);
  }, []);

  const handleKeepEditing = useCallback(() => {
    setConfirmDiscard(false);
  }, []);

  // Initial HTML computed only when the edit session starts (i.e. catIndex /
  // subIndex changes). The modal uses `key` to re-mount on new sessions,
  // which is the trigger for recomputing this value.
  const modalInitialHtml = useMemo(() => {
    if (!modalEditor) return '';
    return encodeURIComponent(markdownToHtml(modalEditor.initialValue || ''));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalEditor?.catIndex, modalEditor?.subIndex]);

  const modalSessionKey = modalEditor
    ? `${modalEditor.catIndex}::${modalEditor.subIndex ?? 'root'}`
    : null;

  const anyExpanded = Object.values(expandedCategories).some(Boolean);
  const [deleteConfirmBefore = '', deleteConfirmAfter = ''] = (copy.deleteConfirm || '').split('{name}');

  return (
    <EditorContainer>
      <header className="d-flex justify-content-between align-items-center mb-3">
        <h6 className="mb-0" style={{ color: 'var(--sommatic-text-primary, #374151)', fontWeight: 600 }}>
          {ui?.title || copy.title}
        </h6>
        <section className="d-flex gap-2 align-items-center">
          {viewMode === 'builder' && categories.length > 1 && (
            <Tooltip title={anyExpanded ? copy.collapseAll : copy.expandAll} arrow>
              <IconButton
                size="small"
                onClick={anyExpanded ? collapseAllCategories : expandAllCategories}
                sx={{ padding: '3px', color: 'var(--sommatic-text-secondary, #6B7280)' }}
              >
                {anyExpanded ? <UnfoldLessIcon sx={{ fontSize: 18 }} /> : <UnfoldMoreIcon sx={{ fontSize: 18 }} />}
              </IconButton>
            </Tooltip>
          )}
          <Chip
            label={copy.builder}
            size="small"
            variant={viewMode === 'builder' ? 'filled' : 'outlined'}
            onClick={() => setViewMode('builder')}
            sx={{ cursor: 'pointer' }}
          />
          <Chip
            label={common.structuredJson}
            size="small"
            variant={viewMode === 'json' ? 'filled' : 'outlined'}
            onClick={() => setViewMode('json')}
            sx={{ cursor: 'pointer' }}
          />
        </section>
      </header>

      <SummaryBar>
        <SummaryItem>
          <div className="value">{categories.length}</div>
          <div className="label">{copy.categories}</div>
        </SummaryItem>
        <SummaryItem>
          <div className="value">{totalSubcategories}</div>
          <div className="label">{copy.subcategories}</div>
        </SummaryItem>
      </SummaryBar>

      {viewMode === 'builder' ? (
        <section>
          {categories.map((category, catIndex) => (
            <CategoryCard key={catIndex}>
              <CategoryHeader onClick={() => toggleCategory(catIndex)}>
                <section className="d-flex align-items-center gap-2">
                  {expandedCategories[catIndex] ? (
                    <ExpandLessIcon sx={{ fontSize: 20, color: 'var(--sommatic-text-secondary, #6B7280)' }} />
                  ) : (
                    <ExpandMoreIcon sx={{ fontSize: 20, color: 'var(--sommatic-text-secondary, #6B7280)' }} />
                  )}
                  <span style={{ fontWeight: 500, color: 'var(--sommatic-text-primary, #1F2937)', fontSize: '0.85rem' }}>
                    {category.name || copy.unnamedCategory}
                  </span>
                  <Chip
                    label={format(copy.subCount, { count: (category.subcategories || []).length })}
                    size="small"
                    variant="outlined"
                    sx={{ height: 20, fontSize: '0.65rem' }}
                  />
                </section>
                <section className="d-flex align-items-center" onClick={(e) => e.stopPropagation()}>
                  <Tooltip title={expandedCategoryDescriptions[catIndex] ? copy.hideDescription : copy.addDescription} arrow>
                    <IconButton
                      size="small"
                      onClick={() => toggleCategoryDescription(catIndex)}
                      sx={{
                        padding: '2px',
                        color: category.description ? '#3A2E4F' : 'var(--sommatic-text-disabled, #C4C9D1)',
                      }}
                    >
                      <NotesOutlinedIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={copy.expandEditor} arrow>
                    <IconButton
                      size="small"
                      onClick={() => openDescriptionModal(catIndex)}
                      sx={{ padding: '2px', color: 'var(--sommatic-text-secondary, #6B7280)' }}
                    >
                      <OpenInFullIcon sx={{ fontSize: 12 }} />
                    </IconButton>
                  </Tooltip>
                  <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
                  <IconButton
                    size="small"
                    onClick={() =>
                      setDeleteConfirm({
                        type: 'category',
                        catIndex,
                        name: category.name || format(common.categoryFallback, { index: catIndex + 1 }),
                      })
                    }
                    title={copy.removeCategory}
                    sx={{ padding: '2px' }}
                  >
                    <DeleteOutlineIcon sx={{ fontSize: 14, color: '#FB7185' }} />
                  </IconButton>
                </section>
              </CategoryHeader>

              <Collapse in={expandedCategories[catIndex]}>
                <CategoryBody>
                  <div className="row g-2 mt-2">
                    <div className="col-12">
                      <TextField
                        label={copy.categoryName}
                        value={category.name || ''}
                        onChange={(e) => handleCategoryChange(catIndex, 'name', e.target.value)}
                        size="small"
                        fullWidth
                        placeholder={copy.categoryNamePlaceholder}
                        helperText={copy.categoryNameHelper}
                        FormHelperTextProps={{ sx: { fontSize: '0.7rem', color: 'var(--sommatic-text-tertiary, #9CA3AF)' } }}
                      />
                    </div>
                    {!expandedCategoryDescriptions[catIndex] && !category.description && (
                      <div className="col-12">
                        <button
                          className="btn w-100 d-flex align-items-center justify-content-center"
                          style={{
                            color: '#3A2E4F',
                            border: '1px dashed var(--sommatic-border-strong, #D1D5DB)',
                            borderRadius: 8,
                            fontSize: '0.875rem',
                            padding: '14px 12px',
                            gap: 6,
                          }}
                          onClick={() => toggleCategoryDescription(catIndex)}
                        >
                          <AddIcon sx={{ fontSize: 18 }} /> {copy.addDescription}
                        </button>
                        <span style={{ fontSize: '0.7rem', color: 'var(--sommatic-text-tertiary, #9CA3AF)', display: 'block', marginTop: 4 }}>
                          {copy.descriptionHint}
                        </span>
                      </div>
                    )}
                    {expandedCategoryDescriptions[catIndex] && (
                      <div className="col-12">
                        <span className="d-block mb-1" style={{ fontSize: '0.7rem', color: 'var(--sommatic-text-tertiary, #9CA3AF)' }}>
                          {common.description}
                        </span>
                        <section style={{ border: '1px solid var(--sommatic-border, #E5E7EB)', borderRadius: 6, padding: '4px 8px', minHeight: 60 }}>
                          <TextEditor
                            key={`cat-desc-${catIndex}`}
                            id={`cat-desc-${catIndex}`}
                            modelraw={encodeURIComponent(markdownToHtml(category.description || ''))}
                            outputFormat="markdown"
                            syncMode="uncontrolled"
                            onModelChange={({ model }) => {
                              const newValue = decodeURIComponent(model);
                              if (newValue !== (category.description || '')) {
                                handleCategoryChange(catIndex, 'description', newValue);
                              }
                            }}
                            minRows={2}
                            maxRows={10}
                            toolbarOptions={[
                              'heading',
                              'bold',
                              'italic',
                              'underline',
                              'strike',
                              'code',
                              'list',
                              'blockquote',
                              'codeBlock',
                            ]}
                          />
                        </section>
                        <span style={{ fontSize: '0.7rem', color: 'var(--sommatic-text-tertiary, #9CA3AF)', display: 'block', marginTop: 4 }}>
                          {copy.descriptionHint}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="d-flex justify-content-between align-items-center mt-3 mb-1">
                    <h6 className="mb-0" style={{ fontSize: '0.75rem', color: 'var(--sommatic-text-secondary, #6B7280)', fontWeight: 600 }}>
                      {copy.subcategories}
                      <span style={{ fontWeight: 400, marginLeft: 4, color: 'var(--sommatic-text-tertiary, #9CA3AF)' }}>
                        ({(category.subcategories || []).length})
                      </span>
                    </h6>
                  </div>

                  {(category.subcategories || []).length === 0 && (
                    <p className="text-muted small fst-italic m-0 py-2" style={{ fontSize: '0.75rem' }}>
                      {copy.noSubcategories}
                    </p>
                  )}

                  {(category.subcategories || []).map((sub, subIndex) => {
                    const descKey = `${catIndex}-${subIndex}`;
                    const showDesc = expandedSubDescriptions[descKey];

                    return (
                      <React.Fragment key={subIndex}>
                        <SubRow $even={subIndex % 2 === 0} $showDesc={showDesc}>
                          <SubIndex>{subIndex + 1}</SubIndex>
                          <CompactInput
                            value={sub.name || ''}
                            onChange={(e) => handleSubcategoryChange(catIndex, subIndex, 'name', e.target.value)}
                            placeholder={copy.subcategoryPlaceholder}
                          />
                          <Tooltip title={showDesc ? copy.hideDescription : copy.addDescription} arrow>
                            <IconButton
                              size="small"
                              onClick={() => toggleSubDescription(catIndex, subIndex)}
                              sx={{
                                padding: '2px',
                                color: sub.description ? '#3A2E4F' : 'var(--sommatic-text-disabled, #C4C9D1)',
                              }}
                            >
                              <NotesOutlinedIcon sx={{ fontSize: 14 }} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title={copy.expandEditor} arrow>
                            <IconButton
                              size="small"
                              onClick={() => openDescriptionModal(catIndex, subIndex)}
                              sx={{ padding: '2px', color: 'var(--sommatic-text-secondary, #6B7280)' }}
                            >
                              <OpenInFullIcon sx={{ fontSize: 12 }} />
                            </IconButton>
                          </Tooltip>
                          <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
                          <IconButton
                            size="small"
                            onClick={() =>
                              setDeleteConfirm({
                                type: 'subcategory',
                                catIndex,
                                subIndex,
                                name: sub.name || format(common.subcategoryFallback, { index: subIndex + 1 }),
                              })
                            }
                            sx={{ padding: '2px' }}
                          >
                            <DeleteOutlineIcon sx={{ fontSize: 14, color: '#FB7185' }} />
                          </IconButton>
                        </SubRow>
                        {showDesc && (
                          <div
                            style={{
                              paddingLeft: 8,
                              paddingRight: 8,
                              paddingBottom: 6,
                              background: subIndex % 2 === 0 ? 'var(--sommatic-bg-surface, #ffffff)' : 'var(--sommatic-bg-muted, #fafbfc)',
                            }}
                          >
                            <section
                              style={{ border: '1px solid var(--sommatic-border, #E5E7EB)', borderRadius: 6, padding: '4px 8px', marginTop: 4 }}
                            >
                              <TextEditor
                                key={`sub-desc-${catIndex}-${subIndex}`}
                                id={`sub-desc-${catIndex}-${subIndex}`}
                                modelraw={encodeURIComponent(markdownToHtml(sub.description || ''))}
                                outputFormat="markdown"
                                syncMode="uncontrolled"
                                onModelChange={({ model }) => {
                                  const newValue = decodeURIComponent(model);
                                  if (newValue !== (sub.description || '')) {
                                    handleSubcategoryChange(catIndex, subIndex, 'description', newValue);
                                  }
                                }}
                                minRows={3}
                                maxRows={10}
                                toolbarOptions={[
                                  'heading',
                                  'bold',
                                  'italic',
                                  'underline',
                                  'strike',
                                  'code',
                                  'list',
                                  'blockquote',
                                  'codeBlock',
                                ]}
                              />
                            </section>
                            <span style={{ fontSize: '0.65rem', color: 'var(--sommatic-text-tertiary, #9CA3AF)', display: 'block', marginTop: 4 }}>
                              {copy.subDescriptionHint}
                            </span>
                          </div>
                        )}
                      </React.Fragment>
                    );
                  })}

                  <button
                    className="btn btn-sm mt-2"
                    style={{ color: '#3A2E4F', border: '1px dashed var(--sommatic-border-strong, #D1D5DB)', fontSize: '0.75rem', padding: '3px 10px' }}
                    onClick={() => handleAddSubcategory(catIndex)}
                  >
                    <AddIcon sx={{ fontSize: 14, marginRight: 0.5 }} /> {copy.addSubcategory}
                  </button>
                </CategoryBody>
              </Collapse>
            </CategoryCard>
          ))}

          <button
            className="btn btn-sm mt-2"
            style={{ color: '#3A2E4F', border: '1px dashed #3A2E4F' }}
            onClick={handleAddCategory}
          >
            <AddIcon sx={{ fontSize: 16, marginRight: 0.5 }} /> {copy.addCategory}
          </button>
        </section>
      ) : (
        <CodeEditor
          language="json"
          defaultValue={JSON.stringify(content?.structured_data || { categories: [] }, null, 2)}
          theme={editorTheme}
          height="400px"
          onChange={handleJsonChange}
        />
      )}
      {modalEditor && (
        <Dialog
          open={true}
          onClose={handleModalClose}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
            <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>
              {format(copy.editDescription, { name: modalEditor.name })}
              {modalIsDirty && (
                <span style={{ marginLeft: 8, fontSize: '0.75rem', color: '#B45309', fontWeight: 500 }}>
                  {copy.unsaved}
                </span>
              )}
            </span>
            <IconButton size="small" onClick={handleModalClose}>
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            <TextEditor
              key={modalSessionKey}
              id="taxonomy-description-editor"
              modelraw={modalInitialHtml}
              outputFormat="markdown"
              syncMode="uncontrolled"
              focusPosition="start"
              onModelChange={({ model }) => {
                setModalEditor((prev) =>
                  prev ? { ...prev, value: decodeURIComponent(model) } : prev,
                );
              }}
              autoFocus={true}
              minRows={10}
              maxRows={22}
              toolbarOptions={[
                'undo',
                'heading',
                'bold',
                'italic',
                'underline',
                'strike',
                'code',
                'blockquote',
                'codeBlock',
                'list',
                'align',
                'superscript',
                'subscript',
              ]}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 1.5 }}>
            <Button
              onClick={handleModalClose}
              size="small"
              sx={{ textTransform: 'none', color: 'var(--sommatic-text-secondary, #6B7280)' }}
            >
              {common.cancel}
            </Button>
            <Button
              onClick={handleModalSave}
              variant="contained"
              size="small"
              disabled={!modalIsDirty}
              sx={{
                textTransform: 'none',
                backgroundColor: '#3A2E4F',
                '&:hover': { backgroundColor: '#2D243E' },
              }}
            >
              {copy.apply}
            </Button>
          </DialogActions>
        </Dialog>
      )}
      {confirmDiscard && (
        <Dialog
          open={true}
          onClose={handleKeepEditing}
          maxWidth="xs"
          fullWidth
        >
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pb: 1 }}>
            <WarningAmberIcon sx={{ fontSize: 20, color: '#F59E0B' }} />
            <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>
              {copy.discardTitle}
            </span>
          </DialogTitle>
          <DialogContent>
            <p style={{ fontSize: '0.85rem', color: 'var(--sommatic-text-secondary, #4B5563)', margin: 0 }}>
              {copy.discardBody}
            </p>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 1.5 }}>
            <Button
              onClick={handleKeepEditing}
              size="small"
              sx={{ textTransform: 'none', color: 'var(--sommatic-text-secondary, #6B7280)' }}
            >
              {copy.keepEditing}
            </Button>
            <Button
              onClick={handleDiscardChanges}
              variant="contained"
              size="small"
              sx={{
                textTransform: 'none',
                backgroundColor: '#9F1239',
                '&:hover': { backgroundColor: '#7F0F2E' },
              }}
            >
              {copy.discard}
            </Button>
          </DialogActions>
        </Dialog>
      )}
      {deleteConfirm && (
        <Dialog
          open={true}
          onClose={() => setDeleteConfirm(null)}
          maxWidth="xs"
          fullWidth
        >
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pb: 1 }}>
            <WarningAmberIcon sx={{ fontSize: 20, color: '#F59E0B' }} />
            <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>
              {deleteConfirm.type === 'category' ? copy.deleteCategory : copy.deleteSubcategory}
            </span>
          </DialogTitle>
          <DialogContent>
            <p style={{ fontSize: '0.85rem', color: 'var(--sommatic-text-secondary, #4B5563)', margin: 0 }}>
              {deleteConfirmBefore}
              <strong>{deleteConfirm.name}</strong>
              {deleteConfirmAfter}
            </p>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 1.5 }}>
            <Button
              onClick={() => setDeleteConfirm(null)}
              size="small"
              sx={{ textTransform: 'none', color: 'var(--sommatic-text-secondary, #6B7280)' }}
            >
              {common.cancel}
            </Button>
            <Button
              onClick={() => {
                if (deleteConfirm.type === 'category') {
                  handleRemoveCategory(deleteConfirm.catIndex);
                } else {
                  handleRemoveSubcategory(deleteConfirm.catIndex, deleteConfirm.subIndex);
                }
                setDeleteConfirm(null);
              }}
              variant="contained"
              size="small"
              sx={{
                textTransform: 'none',
                backgroundColor: '#9F1239',
                '&:hover': { backgroundColor: '#7F0F2E' },
              }}
            >
              {copy.delete}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </EditorContainer>
  );
}

export default TaxonomyResourceEditor;
