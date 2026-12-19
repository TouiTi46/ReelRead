

import React, { useEffect } from 'react';
import { View, Text } from 'react-native';

import { getPopularMovies } from '../../services/movieService';

export default function HomeScreen() {

  useEffect(() => {
    const testMovies = async () => {
      try {
        const movies = await getPopularMovies();

        console.log('TMDB connection successful!');
        console.log('Number of movies:', movies.length);
        console.log('First movie:', movies[0].title);

      } catch (error) {
        console.log('TMDB connection failed!');
      }
    };

    testMovies();
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Testing TMDB API...</Text>
    </View>
  );
}
  































