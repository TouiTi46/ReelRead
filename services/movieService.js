
import axios from 'axios';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

const tmdb = axios.create({
  baseURL: TMDB_BASE_URL,
  headers: {
    Authorization: `Bearer ${process.env.EXPO_PUBLIC_TMDB_ACCESS_TOKEN}`,
    accept: 'application/json',
  },
});

const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

export const normalizeMovie = (movie) => {
  if (!movie || movie.id == null) {
    return null;
  }

  const releaseDate =
    typeof movie.release_date === 'string' && movie.release_date.trim()
      ? movie.release_date.trim()
      : null;

  const parsedYear = releaseDate ? Number(releaseDate.slice(0, 4)) : null;
  const year = Number.isFinite(parsedYear) && parsedYear > 0 ? parsedYear : null;

  const rating =
    typeof movie.vote_average === 'number' &&
    Number.isFinite(movie.vote_average) &&
    movie.vote_average > 0
      ? movie.vote_average
      : null;

  return {
    key: `movie:${movie.id}`,
    type: 'movie',
    id: movie.id,
    title:
      typeof movie.title === 'string' && movie.title.trim()
        ? movie.title.trim()
        : 'Untitled Movie',
    imageUrl: movie.poster_path
      ? `${TMDB_IMAGE_BASE_URL}${movie.poster_path}`
      : null,
    largeImageUrl: movie.poster_path
      ? `${TMDB_IMAGE_BASE_URL}${movie.poster_path}`
      : null,
    rating,
    ratingScale: 10,
    year,
    releaseDate,
    overview:
      typeof movie.overview === 'string' ? movie.overview.trim() : '',
    authors: [],
    genres: [],
  };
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

export const getPopularMovies = async () => {
  try {
    const response = await tmdb.get('/movie/popular', {
      params: {
        language: 'en-US',
        page: 1,
      },
    });

    const results = Array.isArray(response.data?.results)
      ? response.data.results
      : [];

    return deduplicateByKey(results.map(normalizeMovie));
  } catch (error) {
    console.error(
      'TMDB error:',
      error.response?.data || error.message
    );

    throw error;
  }
};

export const searchMovies = async (query) => {
  try {
    const response = await tmdb.get('/search/movie', {
      params: {
        query: query,
        language: 'en-US',
        page: 1,
        include_adult: false,
      },
    });

    const results = Array.isArray(response.data?.results)
      ? response.data.results
      : [];

    return deduplicateByKey(results.map(normalizeMovie));
  } catch (error) {
    console.error(
      'TMDB Search Error:',
      error.response?.data || error.message
    );

    throw error;
  }
};
