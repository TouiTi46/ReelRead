
import { getPopularMovies } from './services/movieService';

async function testTMDB() {
  try {
    const movies = await getPopularMovies();

    console.log('TMDB connection successful!');
    console.log('Number of movies:', movies.length);

    console.log('First movie:', movies[0].title);
    console.log('Movie overview:', movies[0].overview);

  } catch (error) {
    console.log('TMDB connection failed!');
  }
}

testTMDB();
