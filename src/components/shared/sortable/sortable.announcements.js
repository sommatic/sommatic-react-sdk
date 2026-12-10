// Spoken feedback for people dragging with a keyboard or a screen reader. `nameOf(id)` turns a block id into the name
// a person recognizes; positions are 1-based.
export const announcementsFor = ({ labels = {}, nameOf, positionOf }) => {
  const fill = (template = '', values = {}) =>
    Object.entries(values).reduce((text, [key, value]) => text.replace(`{${key}}`, value), template);

  return {
    onDragStart: ({ active }) => fill(labels.pickedUp, { item: nameOf(active.id), position: positionOf(active.id) }),
    onDragOver: ({ active, over }) =>
      over ? fill(labels.movedTo, { item: nameOf(active.id), position: positionOf(over.id) }) : undefined,
    onDragEnd: ({ active, over }) =>
      over ? fill(labels.droppedAt, { item: nameOf(active.id), position: positionOf(over.id) }) : undefined,
    onDragCancel: ({ active }) => fill(labels.cancelled, { item: nameOf(active.id) }),
  };
};
