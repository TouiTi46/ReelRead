
import React from 'react';

import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

export default function DetailsScreen({ route, navigation }) {
  const { movie } = route.params;

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Movie Poster */}
      <Image
        source={{
          uri: movie.poster_path
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            : undefined,
        }}
        style={styles.poster}
        resizeMode="cover"
      />

      {/* Movie Information */}
      <View style={styles.content}>

        <Text style={styles.title}>
          {movie.title}
        </Text>

        <View style={styles.infoRow}>
          <Text style={styles.rating}>
            ★ {movie.vote_average?.toFixed(1) || 'N/A'} / 10
          </Text>

          <Text style={styles.releaseDate}>
            {movie.release_date || 'Release date unavailable'}
          </Text>
        </View>

        {/* Overview */}
        <Text style={styles.sectionTitle}>
          Overview
        </Text>

        <Text style={styles.overview}>
          {movie.overview || 'No description available.'}
        </Text>

        {/* Review Button */}
        <TouchableOpacity
          style={styles.reviewButton}
          activeOpacity={0.8}
          onPress={() =>
            navigation.navigate('Review', { movie })
          }
        >
          <Text style={styles.reviewButtonText}>
            ✍️ Write a Review
          </Text>
        </TouchableOpacity>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#141414',
  },

  poster: {
    width: '100%',
    height: 450,
    backgroundColor: '#292929',
  },

  content: {
    padding: 20,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
    gap: 15,
  },

  rating: {
    color: '#F5C518',
    fontSize: 15,
    fontWeight: 'bold',
  },

  releaseDate: {
    color: '#AAAAAA',
    fontSize: 13,
  },

  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  overview: {
    color: '#CCCCCC',
    fontSize: 15,
    lineHeight: 24,
  },

  reviewButton: {
    backgroundColor: '#E50914',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 30,
  },

  reviewButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
