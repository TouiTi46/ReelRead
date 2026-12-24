import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import MediaPoster from '../../components/MediaPoster';
import useAuthStore from '../../store/authStore';
import useFavoritesStore from '../../store/favoritesStore';
import {
  formatRating,
  getMediaKey,
  normalizeEmail,
} from '../../utils/media';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'movie', label: 'Movies' },
  { key: 'book', label: 'Books' },
];

export default function FavoritesScreen({ navigation }) {
  const [filter, setFilter] = useState('all');

  const user = useAuthStore((state) => state.user);
  const userEmail = normalizeEmail(user?.email);

  const favorites = useFavoritesStore((state) => state.favorites);
  const hasHydrated = useFavoritesStore((state) => state.hasHydrated);
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);

  const userFavorites = useMemo(
    () =>
      (Array.isArray(favorites) ? favorites : []).filter(
        (item) => normalizeEmail(item.userEmail) === userEmail
      ),
    [favorites, userEmail]
  );

  const filteredFavorites = useMemo(() => {
    if (filter === 'all') {
      return userFavorites;
    }

    return userFavorites.filter((item) => item.type === filter);
  }, [userFavorites, filter]);

  const counts = useMemo(
    () => ({
      all: userFavorites.length,
      movie: userFavorites.filter((item) => item.type === 'movie').length,
      book: userFavorites.filter((item) => item.type === 'book').length,
    }),
    [userFavorites]
  );

  const renderItem = ({ item }) => {
    const isBook = item.type === 'book';
    const ratingText = formatRating(item);

    return (
      <TouchableOpacity
        style={styles.card}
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

          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={() => toggleFavorite(item, userEmail)}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${item.title} from favorites`}
          >
            <Text style={styles.heart}>❤️</Text>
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
            {isBook ? 'Book' : 'Movie'}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  const emptyMessage =
    filter === 'movie'
      ? {
          icon: '🎬',
          title: 'No favorite movies yet',
          description:
            'Add movies from Home, Search, or Details to see them here.',
        }
      : filter === 'book'
        ? {
            icon: '📚',
            title: 'No favorite books yet',
            description:
              'Add books from Home, Search, or Details to see them here.',
          }
        : {
            icon: '🤍',
            title: 'No favorites yet',
            description:
              'Add movies or books to your favorites from Home, Search, or Details.',
          };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Favorites</Text>

      {/* All / Movies / Books Filter */}
      <View style={styles.filterRow}>
        {FILTERS.map((tab) => {
          const active = filter === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.filterTab,
                active && styles.filterTabActive,
              ]}
              onPress={() => setFilter(tab.key)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Text
                style={[
                  styles.filterText,
                  active && styles.filterTextActive,
                ]}
              >
                {tab.label} ({counts[tab.key]})
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {!hasHydrated ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#E50914" />
        </View>
      ) : filteredFavorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>{emptyMessage.icon}</Text>
          <Text style={styles.emptyTitle}>{emptyMessage.title}</Text>
          <Text style={styles.emptyDescription}>
            {emptyMessage.description}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredFavorites}
          renderItem={renderItem}
          keyExtractor={(item) => getMediaKey(item)}
          numColumns={2}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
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
    fontSize: 25,
    fontWeight: 'bold',
    marginHorizontal: 20,
    marginBottom: 14,
  },

  filterRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#242424',
    borderRadius: 10,
    padding: 4,
  },

  filterTab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center',
  },

  filterTabActive: {
    backgroundColor: '#E50914',
  },

  filterText: {
    color: '#AAAAAA',
    fontSize: 13,
    fontWeight: '600',
  },

  filterTextActive: {
    color: '#FFFFFF',
  },

  list: {
    paddingHorizontal: 12,
    paddingBottom: 24,
  },

  card: {
    flex: 1,
    margin: 8,
    maxWidth: '47%',
  },

  poster: {
    width: '100%',
    height: 230,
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

  cardTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 9,
  },

  author: {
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

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 35,
  },

  emptyIcon: {
    fontSize: 55,
    marginBottom: 15,
  },

  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  emptyDescription: {
    color: '#AAAAAA',
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 21,
  },
});
