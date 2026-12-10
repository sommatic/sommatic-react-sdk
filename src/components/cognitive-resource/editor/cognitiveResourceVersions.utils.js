const timestampOf = (version = {}) => {
  const created = version.created?.timestamp ?? version.created;
  const date = new Date(created);
  if (!Number.isNaN(date.getTime())) {
    return date;
  }

  const fromNumber = new Date(Number(created));
  return Number.isNaN(fromNumber.getTime()) ? null : fromNumber;
};

export const formatVersionDate = (version, locale) => {
  const date = timestampOf(version);
  return date ? date.toLocaleString(locale) : '—';
};

// Newest first: by version number, then by creation time.
export const sortVersions = (versions = []) =>
  [...versions].sort((left, right) => {
    const byNumber = (parseInt(right.version, 10) || 0) - (parseInt(left.version, 10) || 0);
    if (byNumber !== 0) {
      return byNumber;
    }
    return (timestampOf(right)?.getTime() || 0) - (timestampOf(left)?.getTime() || 0);
  });
