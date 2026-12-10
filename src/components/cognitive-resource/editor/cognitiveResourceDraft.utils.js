// The host changed some fields of the same resource (a rename, tags) while it had unsaved edits: those fields move
// onto the draft and every other field keeps what the person was editing.
export const rebaseDraft = ({ draft = {}, previousEntity = {}, nextEntity = {} }) => {
  const changedKeys = Object.keys({ ...previousEntity, ...nextEntity }).filter((key) => previousEntity[key] !== nextEntity[key]);

  return changedKeys.reduce((rebased, key) => ({ ...rebased, [key]: nextEntity[key] }), draft);
};
