
import axios from 'axios';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

const tmdb = axios.create({
  baseURL: TMDB_BASE_URL,
  headers: {
    Authorization: `Bearer ${process.env.EXPO_PUBLIC_TMDB_ACCESS_TOKEN}`,
    accept: 'application/json',
  },
});

export const getPopularMovies = async () => {
  try {
    const response = await tmdb.get('/movie/popular', {
      params: {
        language: 'en-US',
        page: 1,
      },
    });

    return response.data.results;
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

    return response.data.results;
  } catch (error) {
    console.error(
      'TMDB Search Error:',
      error.response?.data || error.message
    );

    throw error;
  }
};
