
import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import useFavoritesStore from '../../store/favoritesStore';

export default function FavoritesScreen({ navigation }) {
  const favorites = useFavoritesStore(
    (state) => state.favorites
  );

  const toggleFavorite = useFavoritesStore(
    (state) => state.toggleFavorite
  );

  const renderMovie = ({ item }) => (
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
        />

        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={() => toggleFavorite(item)}
        >
          <Text style={styles.heart}>❤️</Text>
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

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Favorites</Text>

      {favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🤍</Text>
          <Text style={styles.emptyTitle}>
            No favorites yet
          </Text>
          <Text style={styles.emptyDescription}>
            Add movies to your favorites from the Home screen.
          </Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          renderItem={renderMovie}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          contentContainerStyle={styles.movieList}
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
    marginBottom: 20,
  },

  movieList: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },

  movieCard: {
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
  },

  emptyDescription: {
    color: '#AAAAAA',
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 21,
  },
});
