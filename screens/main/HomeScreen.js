import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

import MediaPoster from '../../components/MediaPoster';
import { getPopularMovies } from '../../services/movieService';
import { getDiscoverBooks } from '../../services/bookService';
import useAuthStore from '../../store/authStore';
import useFavoritesStore from '../../store/favoritesStore';
import {
  formatRating,
  getMediaKey,
  normalizeEmail,
} from '../../utils/media';

export default function HomeScreen({ navigation }) {
  const [movies, setMovies] = useState([]);
  const [moviesLoading, setMoviesLoading] = useState(true);
  const [moviesError, setMoviesError] = useState(null);

  const [books, setBooks] = useState([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [booksError, setBooksError] = useState(null);

  const user = useAuthStore((state) => state.user);
  const userEmail = normalizeEmail(user?.email);

  const toggleFavorite = useFavoritesStore(
    (state) => state.toggleFavorite
  );

  const favorites = useFavoritesStore(
    (state) => state.favorites
  );

  const fetchMovies = useCallback(async () => {
    try {
      setMoviesLoading(true);
      setMoviesError(null);

      const data = await getPopularMovies();
      setMovies(data);
    } catch (err) {
      console.error('Home movies error:', err);
      setMoviesError('Unable to load movies. Check your connection or TMDB token.');
    } finally {
      setMoviesLoading(false);
    }
  }, []);

  const fetchBooks = useCallback(async () => {
    try {
      setBooksLoading(true);
      setBooksError(null);

      const data = await getDiscoverBooks();
      setBooks(data);
    } catch (err) {
      console.error('Home books error:', err);
      setBooksError('Unable to load books. Please check your connection and try again.');
    } finally {
      setBooksLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMovies();
    fetchBooks();
  }, [fetchMovies, fetchBooks]);

  const isItemFavorite = (mediaItem) =>
    favorites.some(
      (fav) =>
        getMediaKey(fav) === mediaItem.key &&
        normalizeEmail(fav.userEmail) === userEmail
    );

  const renderMediaCard = ({ item }) => {
    const favorite = isItemFavorite(item);
    const ratingText = formatRating(item);
    const isBook = item.type === 'book';

    return (
      <TouchableOpacity
        style={styles.mediaCard}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('Details', { item })}
      >
        <View>
          <MediaPoster
            uri={item.imageUrl}
            type={item.type}
            title={item.title}
            style={styles.poster}
          />

          {/* Favorite button */}
          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={() => toggleFavorite(item, userEmail)}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={
              favorite
                ? `Remove ${item.title} from favorites`
                : `Add ${item.title} to favorites`
            }
          >
            <Text style={styles.heart}>
              {favorite ? '❤️' : '🤍'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.mediaTitle} numberOfLines={2}>
          {item.title}
        </Text>

        {isBook && item.authors?.length > 0 ? (
          <Text style={styles.subtitleMeta} numberOfLines={1}>
            {item.authors[0]}
          </Text>
        ) : null}

        {ratingText ? (
          <Text style={styles.rating}>★ {ratingText}</Text>
        ) : (
          <Text style={styles.metaMuted}>
            {item.year ? String(item.year) : 'No rating'}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  const homeContent = (
    <View>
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
          Explore movies, discover books and share your reviews.
        </Text>
      </View>

      {/* Popular movies */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Popular Movies
        </Text>

        {moviesLoading ? (
          <ActivityIndicator
            size="large"
            color="#E50914"
            style={styles.loader}
          />
        ) : moviesError ? (
          <View style={styles.stateBox}>
            <Text style={styles.errorText}>{moviesError}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={fetchMovies}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Retry loading movies"
            >
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : movies.length === 0 ? (
          <Text style={styles.emptyText}>
            No movies found.
          </Text>
        ) : (
          <FlatList
            data={movies}
            renderItem={renderMediaCard}
            keyExtractor={(item) => item.key}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.mediaList}
          />
        )}
      </View>

      {/* Books section */}
      <View style={styles.booksSection}>
        <Text style={styles.sectionTitle}>
          Explore Books
        </Text>

        {booksLoading ? (
          <ActivityIndicator
            size="large"
            color="#E50914"
            style={styles.loader}
          />
        ) : booksError ? (
          <View style={styles.stateBox}>
            <Text style={styles.errorText}>{booksError}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={fetchBooks}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Retry loading books"
            >
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : books.length === 0 ? (
          <Text style={styles.emptyText}>
            No books found right now.
          </Text>
        ) : (
          <FlatList
            data={books}
            renderItem={renderMediaCard}
            keyExtractor={(item) => item.key}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.mediaList}
          />
        )}
      </View>
    </View>
  );

  return (
    <FlatList
      style={styles.container}
      data={[]}
      renderItem={null}
      keyExtractor={(_, index) => String(index)}
      ListHeaderComponent={homeContent}
      ListFooterComponent={
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            ReelRead — Movies and Books in one place.
          </Text>
        </View>
      }
      showsVerticalScrollIndicator={false}
    />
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
    paddingVertical: 20,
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

  booksSection: {
    marginTop: 30,
    marginBottom: 15,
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

  stateBox: {
    backgroundColor: '#242424',
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },

  errorText: {
    color: '#FF6B6B',
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
  },

  retryButton: {
    marginTop: 12,
    backgroundColor: '#E50914',
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 8,
  },

  retryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },

  emptyText: {
    color: '#AAAAAA',
    marginHorizontal: 20,
    marginVertical: 20,
  },

  mediaList: {
    paddingHorizontal: 15,
    paddingBottom: 10,
  },

  mediaCard: {
    width: 145,
    marginHorizontal: 5,
  },

  poster: {
    width: 145,
    height: 215,
    borderRadius: 10,
    backgroundColor: '#292929',
  },

  posterPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },

  placeholderIcon: {
    fontSize: 30,
    marginBottom: 8,
  },

  placeholderText: {
    color: '#AAAAAA',
    fontSize: 12,
    textAlign: 'center',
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

  mediaTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 9,
  },

  subtitleMeta: {
    color: '#AAAAAA',
    fontSize: 12,
    marginTop: 3,
  },

  rating: {
    color: '#F5C518',
    fontSize: 12,
    marginTop: 5,
  },

  metaMuted: {
    color: '#888888',
    fontSize: 12,
    marginTop: 5,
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
