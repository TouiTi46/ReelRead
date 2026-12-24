import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Keyboard,
  Pressable,
  StyleSheet,
} from 'react-native';

import MediaPoster from '../../components/MediaPoster';
import { searchMovies } from '../../services/movieService';
import { searchBooks } from '../../services/bookService';
import useFavoritesStore from '../../store/favoritesStore';
import useAuthStore from '../../store/authStore';
import {
  formatRating,
  getMediaKey,
  normalizeEmail,
} from '../../utils/media';

export default function SearchScreen({ navigation }) {
  const inputRef = useRef(null);

  const [mediaType, setMediaType] = useState('movie');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);

  const user = useAuthStore((state) => state.user);
  const userEmail = normalizeEmail(user?.email);

  const favorites = useFavoritesStore((state) => state.favorites);
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);

  const dismissKeyboard = () => {
    inputRef.current?.blur();
    Keyboard.dismiss();
  };

  const performSearch = async (targetType, rawQuery) => {
    dismissKeyboard();

    const trimmed = rawQuery.trim();
    if (!trimmed) {
      setResults([]);
      setError(
        targetType === 'book'
          ? 'Please enter a book title or author.'
          : 'Please enter a movie title.'
      );
      setSearched(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSearched(true);

      const data =
        targetType === 'book'
          ? await searchBooks(trimmed)
          : await searchMovies(trimmed);

      setResults(data);
    } catch (err) {
      setResults([]);
      setError(
        targetType === 'book'
          ? 'Unable to search books right now. Please try again.'
          : 'Unable to search movies right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => performSearch(mediaType, query);

  const handleSwitchType = (nextType) => {
    dismissKeyboard();

    if (nextType === mediaType) {
      return;
    }

    setMediaType(nextType);
    setError(null);

    if (query.trim()) {
      performSearch(nextType, query);
    } else {
      setResults([]);
      setSearched(false);
    }
  };

  const isItemFavorite = (mediaItem) =>
    favorites.some(
      (fav) =>
        getMediaKey(fav) === mediaItem.key &&
        normalizeEmail(fav.userEmail) === userEmail
    );

  const renderItem = ({ item }) => {
    const favorite = isItemFavorite(item);
    const ratingText = formatRating(item);
    const isBook = item.type === 'book';

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => {
          dismissKeyboard();
          navigation.navigate('Details', { item });
        }}
        activeOpacity={0.8}
      >
        <View>
          <MediaPoster
            uri={item.imageUrl}
            type={item.type}
            title={item.title}
            style={styles.poster}
            showTitle={false}
          />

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

        <Text style={styles.cardTitle} numberOfLines={2}>
          {item.title}
        </Text>

        {isBook && item.authors?.length > 0 ? (
          <Text style={styles.author} numberOfLines={1}>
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

  const showResultsList = !loading && !error && searched && results.length > 0;

  return (
    <View style={styles.container}>
      <Pressable accessible={false} onPress={dismissKeyboard}>
        <Text style={styles.title}>
          {mediaType === 'book' ? 'Search Books' : 'Search Movies'}
        </Text>

        {/* Media type selector */}
        <View style={styles.selector}>
          <TouchableOpacity
            style={[
              styles.selectorTab,
              mediaType === 'movie' && styles.selectorTabActive,
            ]}
            onPress={() => handleSwitchType('movie')}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.selectorText,
                mediaType === 'movie' && styles.selectorTextActive,
              ]}
            >
              🎬 Movies
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.selectorTab,
              mediaType === 'book' && styles.selectorTabActive,
            ]}
            onPress={() => handleSwitchType('book')}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.selectorText,
                mediaType === 'book' && styles.selectorTextActive,
              ]}
            >
              📚 Books
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder={
              mediaType === 'book'
                ? 'Search by title or author...'
                : 'Search for a movie...'
            }
            placeholderTextColor="#888888"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
            submitBehavior="blurAndSubmit"
            autoCorrect={false}
          />

          <TouchableOpacity
            style={styles.searchButton}
            onPress={handleSearch}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>Search</Text>
          </TouchableOpacity>
        </View>
      </Pressable>

      {showResultsList ? (
        <FlatList
          data={results}
          keyExtractor={(item) => item.key}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.results}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onScrollBeginDrag={dismissKeyboard}
        />
      ) : (
        <Pressable
          accessible={false}
          style={styles.emptyArea}
          onPress={dismissKeyboard}
        >
          {loading ? (
            <ActivityIndicator
              size="large"
              color="#E50914"
              style={styles.loader}
            />
          ) : error ? (
            <View style={styles.stateBox}>
              <Text style={styles.errorText}>{error}</Text>
              {query.trim() ? (
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={handleSearch}
                  activeOpacity={0.8}
                >
                  <Text style={styles.retryText}>Retry</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : searched && results.length === 0 ? (
            <Text style={styles.message}>
              No {mediaType === 'book' ? 'books' : 'movies'} found.
            </Text>
          ) : (
            <Text style={styles.message}>
              Search for your favorite {mediaType === 'book' ? 'books' : 'movies'}.
            </Text>
          )}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#141414',
    paddingTop: 20,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
    marginHorizontal: 20,
    marginBottom: 16,
  },

  selector: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#242424',
    borderRadius: 10,
    padding: 4,
  },

  selectorTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },

  selectorTabActive: {
    backgroundColor: '#E50914',
  },

  selectorText: {
    color: '#AAAAAA',
    fontSize: 14,
    fontWeight: '600',
  },

  selectorTextActive: {
    color: '#FFFFFF',
  },

  searchContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
  },

  input: {
    flex: 1,
    backgroundColor: '#292929',
    color: '#FFFFFF',
    paddingHorizontal: 15,
    paddingVertical: 12,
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

  emptyArea: {
    flex: 1,
  },

  results: {
    paddingHorizontal: 15,
    paddingBottom: 30,
  },

  row: {
    justifyContent: 'space-between',
  },

  card: {
    width: '48%',
    marginBottom: 24,
  },

  poster: {
    width: '100%',
    height: 230,
    borderRadius: 10,
    backgroundColor: '#292929',
  },

  noPoster: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },

  noPosterIcon: {
    fontSize: 32,
    marginBottom: 6,
  },

  noPosterText: {
    color: '#AAAAAA',
    fontSize: 13,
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

  cardTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 8,
  },

  author: {
    color: '#AAAAAA',
    fontSize: 12,
    marginTop: 3,
  },

  rating: {
    color: '#F5C518',
    fontSize: 13,
    marginTop: 5,
  },

  metaMuted: {
    color: '#888888',
    fontSize: 12,
    marginTop: 5,
  },

  loader: {
    marginTop: 40,
  },

  stateBox: {
    backgroundColor: '#242424',
    marginHorizontal: 20,
    marginTop: 15,
    padding: 18,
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

  message: {
    color: '#AAAAAA',
    textAlign: 'center',
    marginTop: 30,
    marginHorizontal: 20,
    fontSize: 14,
  },
});
