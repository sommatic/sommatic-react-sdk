import { blockId } from '../../../cognitiveResource.utils.js';

export const newStep = () => ({ id: blockId('step'), text: '', owner: '', expected: '' });

export const newProcedure = () => ({ id: blockId('proc'), title: '', steps: [newStep()] });

export const newCallout = (kind = 'note') => ({ id: blockId('callout'), kind, text: '' });

export const newSection = () => ({ id: blockId('sec'), title: '', body: '', prerequisites: [], procedures: [], callouts: [] });

export const newChapter = () => ({ id: blockId('ch'), title: '', sections: [] });

export const newQuestion = () => ({ id: blockId('faq'), question: '', answer: '' });

export const replaceById = (entries, id, next) => entries.map((entry) => (entry.id === id ? next : entry));

export const withoutId = (entries, id) => entries.filter((entry) => entry.id !== id);

// "{count} sections" in the right form: `forms` is `{ one, other }`.
export const countLabel = (format, forms = {}, count) => format(count === 1 ? forms.one : forms.other, { count });
