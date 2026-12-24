import axios from 'axios';

const OPEN_LIBRARY_BASE_URL = 'https://openlibrary.org';
const COVERS_BASE_URL = 'https://covers.openlibrary.org/b/id';

const openLibrary = axios.create({
  baseURL: OPEN_LIBRARY_BASE_URL,
  timeout: 12000,
  headers: {
    Accept: 'application/json',
  },
});

const SEARCH_FIELDS =
  'key,title,author_name,first_publish_year,cover_i,edition_count,ratings_average,subject';

const getCoverUrl = (coverId, size = 'M') => {
  if (!coverId) {
    return null;
  }

  return `${COVERS_BASE_URL}/${coverId}-${size}.jpg`;
};

const normalizeDescription = (description) => {
  if (!description) {
    return '';
  }

  if (typeof description === 'string') {
    return description.trim();
  }

  if (typeof description === 'object' && typeof description.value === 'string') {
    return description.value.trim();
  }

  return '';
};

const normalizeWorkKey = (rawKey) => {
  if (!rawKey || typeof rawKey !== 'string') {
    return null;
  }

  const trimmed = rawKey.trim();
  if (!trimmed) {
    return null;
  }

  return trimmed.startsWith('/') ? trimmed : `/works/${trimmed}`;
};

const deduplicateByKey = (items) => {
  const seen = new Set();
  return items.filter((item) => {
    if (!item || !item.key || seen.has(item.key)) {
      return false;
    }

    seen.add(item.key);
    return true;
  });
};

export const normalizeBook = (book) => {
  if (!book) {
    return null;
  }

  const workKey = normalizeWorkKey(book.key);
  if (!workKey) {
    return null;
  }

  const coverId =
    book.cover_i ??
    (Array.isArray(book.covers) && book.covers.length > 0
      ? book.covers.find((id) => typeof id === 'number' && id > 0)
      : null);

  const rating =
    typeof book.ratings_average === 'number' &&
    Number.isFinite(book.ratings_average) &&
    book.ratings_average > 0
      ? book.ratings_average
      : null;

  const year =
    typeof book.first_publish_year === 'number' &&
    Number.isFinite(book.first_publish_year)
      ? book.first_publish_year
      : null;

  const authors = Array.isArray(book.author_name)
    ? book.author_name.filter((name) => typeof name === 'string' && name.trim())
    : [];

  const rawGenres = Array.isArray(book.subject)
    ? book.subject
    : Array.isArray(book.subjects)
      ? book.subjects
      : [];

  const genres = rawGenres
    .filter((subject) => typeof subject === 'string' && subject.trim())
    .slice(0, 6);

  return {
    key: `book:${workKey}`,
    type: 'book',
    id: workKey,
    title: typeof book.title === 'string' && book.title.trim()
      ? book.title.trim()
      : 'Untitled Book',
    imageUrl: getCoverUrl(coverId, 'M'),
    largeImageUrl: getCoverUrl(coverId, 'L'),
    rating,
    ratingScale: 5,
    year,
    releaseDate: year ? String(year) : null,
    overview: normalizeDescription(book.description),
    authors,
    genres,
  };
};

export const getDiscoverBooks = async () => {
  try {
    const response = await openLibrary.get('/trending/daily.json', {
      params: {
        limit: 20,
      },
    });

    const works = Array.isArray(response.data?.works)
      ? response.data.works
      : [];

    return deduplicateByKey(works.map(normalizeBook));
  } catch (error) {
    console.error(
      'Open Library discover error:',
      error.response?.data || error.message
    );

    throw error;
  }
};

export const searchBooks = async (query) => {
  try {
    const response = await openLibrary.get('/search.json', {
      params: {
        q: query,
        limit: 20,
        fields: SEARCH_FIELDS,
      },
    });

    const docs = Array.isArray(response.data?.docs)
      ? response.data.docs
      : [];

    return deduplicateByKey(docs.map(normalizeBook));
  } catch (error) {
    console.error(
      'Open Library search error:',
      error.response?.data || error.message
    );

    throw error;
  }
};

export const getBookDetails = async (workKey) => {
  const normalizedKey = normalizeWorkKey(workKey);
  if (!normalizedKey) {
    throw new Error('Invalid Open Library work key.');
  }

  try {
    const response = await openLibrary.get(`${normalizedKey}.json`);
    const data = response.data || {};

    const subjects = Array.isArray(data.subjects)
      ? data.subjects
          .filter((subject) => typeof subject === 'string' && subject.trim())
          .slice(0, 6)
      : [];

    const coverId = Array.isArray(data.covers)
      ? data.covers.find((id) => typeof id === 'number' && id > 0)
      : null;

    return {
      overview: normalizeDescription(data.description),
      genres: subjects,
      imageUrl: getCoverUrl(coverId, 'M'),
      largeImageUrl: getCoverUrl(coverId, 'L'),
    };
  } catch (error) {
    console.error(
      'Open Library details error:',
      error.response?.data || error.message
    );

    throw error;
  }
};
