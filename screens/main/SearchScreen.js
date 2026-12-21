
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { searchMovies } from '../../services/movieService';

export default function SearchScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) {
      setMovies([]);
      setError('Please enter a movie title.');
      setSearched(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSearched(true);

      const results = await searchMovies(query.trim());

      setMovies(results);
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderMovie = ({ item }) => (
    <TouchableOpacity
      style={styles.movieCard}
      onPress={() => navigation.navigate('Details', { movie: item })}
      activeOpacity={0.8}
    >
      {item.poster_path ? (
        <Image
          source={{
            uri: `https://image.tmdb.org/t/p/w500${item.poster_path}`,
          }}
          style={styles.poster}
        />
      ) : (
        <View style={[styles.poster, styles.noPoster]}>
          <Text style={styles.noPosterText}>No poster</Text>
        </View>
      )}

      <Text style={styles.movieTitle} numberOfLines={2}>
        {item.title}
      </Text>

      <Text style={styles.rating}>
        ★ {item.vote_average.toFixed(1)} / 10
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Search Movies</Text>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.input}
          placeholder="Search for a movie..."
          placeholderTextColor="#999"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />

        <TouchableOpacity
          style={styles.searchButton}
          onPress={handleSearch}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Search</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#E50914"
          style={styles.loader}
        />
      ) : error ? (
        <Text style={styles.message}>{error}</Text>
      ) : searched && movies.length === 0 ? (
        <Text style={styles.message}>No movies found.</Text>
      ) : (
        <FlatList
          data={movies}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderMovie}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.results}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#141414',
    paddingTop: 55,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginHorizontal: 20,
    marginBottom: 20,
  },

  searchContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 25,
  },

  input: {
    flex: 1,
    backgroundColor: '#292929',
    color: '#FFFFFF',
    paddingHorizontal: 15,
    borderRadius: 8,
    fontSize: 15,
  },

  searchButton: {
    backgroundColor: '#E50914',
    paddingHorizontal: 18,
    justifyContent: 'center',
    borderRadius: 8,
    marginLeft: 8,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  results: {
    paddingHorizontal: 15,
    paddingBottom: 30,
  },

  row: {
    justifyContent: 'space-between',
  },

  movieCard: {
    width: '48%',
    marginBottom: 25,
  },

  poster: {
    width: '100%',
    height: 230,
    borderRadius: 10,
    backgroundColor: '#333333',
  },

  noPoster: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  noPosterText: {
    color: '#BBBBBB',
  },

  movieTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 8,
  },

  rating: {
    color: '#F5C518',
    marginTop: 5,
  },

  loader: {
    marginTop: 40,
  },

  message: {
    color: '#BBBBBB',
    textAlign: 'center',
    marginTop: 30,
  },
});
