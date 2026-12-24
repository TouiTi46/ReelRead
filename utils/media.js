export const normalizeEmail = (email) => {
  if (typeof email !== 'string') {
    return 'guest';
  }

  const trimmed = email.trim().toLowerCase();
  return trimmed || 'guest';
};

export const getMediaKey = (itemOrKey) => {
  if (!itemOrKey) {
    return null;
  }

  if (typeof itemOrKey === 'string') {
    return itemOrKey;
  }

  if (typeof itemOrKey === 'object') {
    if (typeof itemOrKey.key === 'string' && itemOrKey.key.trim()) {
      return itemOrKey.key.trim();
    }

    if (itemOrKey.id == null) {
      return null;
    }

    const type = itemOrKey.type === 'book' ? 'book' : 'movie';
    return `${type}:${itemOrKey.id}`;
  }

  return `movie:${itemOrKey}`;
};

export const toMediaSnapshot = (item) => {
  if (!item || typeof item !== 'object') {
    return null;
  }

  const type = item.type === 'book' ? 'book' : 'movie';
  const id = item.id;
  if (id == null) {
    return null;
  }

  const key = getMediaKey({ ...item, type, id });
  if (!key) {
    return null;
  }

  const rating =
    typeof item.rating === 'number' &&
    Number.isFinite(item.rating) &&
    item.rating > 0
      ? item.rating
      : null;

  const year =
    typeof item.year === 'number' && Number.isFinite(item.year)
      ? item.year
      : null;

  const imageUrl =
    typeof item.imageUrl === 'string' && item.imageUrl.trim()
      ? item.imageUrl.trim()
      : null;

  const largeImageUrl =
    typeof item.largeImageUrl === 'string' && item.largeImageUrl.trim()
      ? item.largeImageUrl.trim()
      : imageUrl;

  return {
    key,
    type,
    id,
    title:
      typeof item.title === 'string' && item.title.trim()
        ? item.title.trim()
        : type === 'book'
          ? 'Untitled Book'
          : 'Untitled Movie',
    imageUrl,
    largeImageUrl,
    rating,
    ratingScale: item.ratingScale === 5 || type === 'book' ? 5 : 10,
    year,
    releaseDate:
      typeof item.releaseDate === 'string' && item.releaseDate.trim()
        ? item.releaseDate.trim()
        : year
          ? String(year)
          : null,
    overview:
      typeof item.overview === 'string' ? item.overview.trim() : '',
    authors: Array.isArray(item.authors)
      ? item.authors.filter((a) => typeof a === 'string' && a.trim())
      : [],
    genres: Array.isArray(item.genres)
      ? item.genres.filter((g) => typeof g === 'string' && g.trim()).slice(0, 6)
      : [],
  };
};

export const formatRating = (item) => {
  if (
    !item ||
    typeof item.rating !== 'number' ||
    !Number.isFinite(item.rating) ||
    item.rating <= 0
  ) {
    return null;
  }

  const scale = item.ratingScale === 5 || item.type === 'book' ? 5 : 10;
  return `${item.rating.toFixed(1)} / ${scale}`;
};

export const getMediaShareUrl = (item) => {
  if (!item || item.id == null) {
    return null;
  }

  if (item.type === 'movie') {
    const numericId = Number(item.id);
    if (Number.isInteger(numericId) && numericId > 0) {
      return `https://www.themoviedb.org/movie/${numericId}`;
    }
    return null;
  }

  if (item.type === 'book' && typeof item.id === 'string') {
    const trimmed = item.id.trim();
    if (/^\/works\/OL\d+W$/i.test(trimmed)) {
      return `https://openlibrary.org${trimmed}`;
    }
  }

  return null;
};

export const formatShortDate = (isoString) => {
  if (!isoString) {
    return '';
  }

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};
