
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  FlatList,
  Image,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

import { getPopularMovies } from '../../services/movieService';
import useFavoritesStore from '../../store/favoritesStore';

export default function HomeScreen({ navigation }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const toggleFavorite = useFavoritesStore(
    (state) => state.toggleFavorite
  );

  const favorites = useFavoritesStore(
    (state) => state.favorites
  );

  // Fetch popular movies from TMDB
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await getPopularMovies();
        setMovies(data);
      } catch (err) {
        console.error('Home screen error:', err);
        setError('Unable to load movies. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  // Display each movie
  const renderMovie = ({ item }) => {
    const favorite = favorites.some(
      (movie) => movie.id === item.id
    );

    return (
      <TouchableOpacity
        style={styles.movieCard}
        activeOpacity={0.8}
        onPress={() =>
          navigation.navigate('Details', { movie: item })
        }
      >
        <View>
          <Image
            source={{
              uri: item.poster_path
                ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
                : undefined,
            }}
            style={styles.poster}
            resizeMode="cover"
          />

          {/* Favorite button */}
          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={() => toggleFavorite(item)}
            activeOpacity={0.7}
          >
            <Text style={styles.heart}>
              {favorite ? '❤️' : '🤍'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.movieTitle} numberOfLines={2}>
          {item.title}
        </Text>

        <Text style={styles.rating}>
          ★ {item.vote_average?.toFixed(1) || 'N/A'} / 10
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>
          Reel<Text style={styles.logoAccent}>Read</Text>
        </Text>

        <Text style={styles.subtitle}>
          Discover your next favorite story.
        </Text>
      </View>

      {/* Welcome section */}
      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeTitle}>
          Welcome to ReelRead
        </Text>

        <Text style={styles.welcomeDescription}>
          Explore movies, discover stories and share your reviews.
        </Text>
      </View>

      {/* Popular movies */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Popular Movies
        </Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#E50914"
            style={styles.loader}
          />
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : movies.length === 0 ? (
          <Text style={styles.emptyText}>
            No movies found.
          </Text>
        ) : (
          <FlatList
            data={movies}
            renderItem={renderMovie}
            keyExtractor={(item) => item.id.toString()}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.movieList}
          />
        )}
      </View>

      {/* Books section */}
      <View style={styles.booksSection}>
        <Text style={styles.sectionTitle}>
          Explore Books
        </Text>

        <View style={styles.booksCard}>
          <Text style={styles.booksIcon}>📚</Text>

          <Text style={styles.booksTitle}>
            Discover your next book
          </Text>

          <Text style={styles.booksDescription}>
            Books discovery is coming soon to ReelRead.
          </Text>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          ReelRead — Movies and Books in one place.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#141414',
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 15,
  },

  logo: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  logoAccent: {
    color: '#E50914',
  },

  subtitle: {
    color: '#AAAAAA',
    fontSize: 14,
    marginTop: 5,
  },

  welcomeSection: {
    paddingHorizontal: 20,
    paddingVertical: 25,
  },

  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  welcomeDescription: {
    color: '#AAAAAA',
    fontSize: 14,
    lineHeight: 21,
  },

  section: {
    marginTop: 10,
  },

  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: 'bold',
    marginHorizontal: 20,
    marginBottom: 15,
  },

  loader: {
    marginVertical: 40,
  },

  errorText: {
    color: '#FF6B6B',
    marginHorizontal: 20,
    marginVertical: 20,
  },

  emptyText: {
    color: '#AAAAAA',
    marginHorizontal: 20,
    marginVertical: 20,
  },

  movieList: {
    paddingHorizontal: 15,
    paddingBottom: 10,
  },

  movieCard: {
    width: 145,
    marginHorizontal: 5,
  },

  poster: {
    width: 145,
    height: 215,
    borderRadius: 10,
    backgroundColor: '#292929',
  },

  favoriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 20,
    padding: 7,
  },

  heart: {
    fontSize: 18,
  },

  movieTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 9,
  },

  rating: {
    color: '#F5C518',
    fontSize: 12,
    marginTop: 5,
  },

  booksSection: {
    marginTop: 30,
    marginBottom: 20,
  },

  booksCard: {
    backgroundColor: '#242424',
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },

  booksIcon: {
    fontSize: 40,
    marginBottom: 10,
  },

  booksTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },

  booksDescription: {
    color: '#AAAAAA',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },

  footer: {
    padding: 20,
    alignItems: 'center',
  },

  footerText: {
    color: '#666666',
    fontSize: 12,
  },
});








