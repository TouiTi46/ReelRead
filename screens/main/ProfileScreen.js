import React, { useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import MediaPoster from '../../components/MediaPoster';
import useAuthStore from '../../store/authStore';
import useFavoritesStore from '../../store/favoritesStore';
import useReviewsStore from '../../store/reviewsStore';
import { formatShortDate, normalizeEmail } from '../../utils/media';

export default function ProfileScreen({ navigation }) {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const userEmail = normalizeEmail(user?.email);

  const favorites = useFavoritesStore((state) => state.favorites);
  const favoritesHydrated = useFavoritesStore((state) => state.hasHydrated);
  const reviews = useReviewsStore((state) => state.reviews);
  const reviewsHydrated = useReviewsStore((state) => state.hasHydrated);

  const isHydrated = favoritesHydrated && reviewsHydrated;

  const userFavoritesCount = useMemo(
    () =>
      (Array.isArray(favorites) ? favorites : []).filter(
        (item) => normalizeEmail(item.userEmail) === userEmail
      ).length,
    [favorites, userEmail]
  );

  const userReviews = useMemo(
    () =>
      (Array.isArray(reviews) ? reviews : []).filter(
        (item) => normalizeEmail(item.userEmail) === userEmail
      ),
    [reviews, userEmail]
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </Text>
        </View>

        <Text style={styles.name}>
          {user?.name || 'ReelRead User'}
        </Text>

        <Text style={styles.email}>
          {user?.email || 'No email available'}
        </Text>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <TouchableOpacity
          style={styles.statCard}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Favorites')}
          accessibilityRole="button"
          accessibilityLabel={`View ${userFavoritesCount} favorites`}
        >
          <Text style={styles.statNumber}>
            {isHydrated ? userFavoritesCount : '—'}
          </Text>
          <Text style={styles.statLabel}>Favorites</Text>
        </TouchableOpacity>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {isHydrated ? userReviews.length : '—'}
          </Text>
          <Text style={styles.statLabel}>Reviews</Text>
        </View>
      </View>

      {/* Saved Reviews */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Your Reviews
        </Text>

        {!reviewsHydrated ? (
          <View style={styles.infoCard}>
            <ActivityIndicator size="small" color="#E50914" />
          </View>
        ) : userReviews.length === 0 ? (
          <View style={styles.infoCard}>
            <Text style={styles.emptyReviewsText}>
              You have not written any reviews yet. Open a movie or book to share your thoughts.
            </Text>
          </View>
        ) : (
          userReviews.map((review) => {
            const media = review.media;
            const isBook = media?.type === 'book';

            return (
              <TouchableOpacity
                key={review.id}
                style={styles.reviewCard}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('Details', { item: media })}
                accessibilityRole="button"
                accessibilityLabel={`Open details for ${media?.title || 'saved item'}`}
              >
                <MediaPoster
                  uri={media?.imageUrl}
                  type={media?.type || 'movie'}
                  title={media?.title || ''}
                  style={styles.reviewThumbnail}
                  compact
                />

                <View style={styles.reviewContent}>
                  <Text style={styles.reviewType}>
                    {isBook ? 'BOOK' : 'MOVIE'}
                  </Text>
                  <Text style={styles.reviewMediaTitle} numberOfLines={1}>
                    {media?.title || 'Untitled'}
                  </Text>
                  <Text style={styles.reviewStars}>
                    {'★'.repeat(review.rating)}
                    {'☆'.repeat(5 - review.rating)}
                    {'  '}
                    <Text style={styles.reviewDate}>
                      {formatShortDate(review.updatedAt || review.createdAt)}
                    </Text>
                  </Text>
                  <Text style={styles.reviewSnippet} numberOfLines={2}>
                    {review.text}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>

      {/* Account information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Account Information
        </Text>

        <View style={styles.infoCard}>
          <Text style={styles.label}>Full Name</Text>
          <Text style={styles.value}>
            {user?.name || 'Not available'}
          </Text>

          <View style={styles.separator} />

          <Text style={styles.label}>Email Address</Text>
          <Text style={styles.value}>
            {user?.email || 'Not available'}
          </Text>
        </View>
      </View>

      {/* App information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          About ReelRead
        </Text>

        <View style={styles.infoCard}>
          <Text style={styles.aboutText}>
            ReelRead is your space to discover movies and books,
            explore stories and share your opinions.
          </Text>

          <Text style={styles.version}>
            Version 1.0.0 — Local demo storage
          </Text>
        </View>
      </View>

      {/* Logout */}
      <TouchableOpacity
        style={styles.logoutButton}
        onPress={logout}
        activeOpacity={0.8}
      >
        <Text style={styles.logoutText}>
          Logout
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#141414',
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  header: {
    alignItems: 'center',
    marginVertical: 20,
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#E50914',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  avatarText: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: 'bold',
  },

  name: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
  },

  email: {
    color: '#AAAAAA',
    fontSize: 14,
    marginTop: 5,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    marginBottom: 8,
  },

  statCard: {
    flex: 1,
    backgroundColor: '#242424',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
  },

  statNumber: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
  },

  statLabel: {
    color: '#AAAAAA',
    fontSize: 13,
    marginTop: 4,
  },

  section: {
    marginTop: 22,
  },

  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  infoCard: {
    backgroundColor: '#242424',
    padding: 18,
    borderRadius: 12,
  },

  emptyReviewsText: {
    color: '#AAAAAA',
    fontSize: 14,
    lineHeight: 20,
  },

  reviewCard: {
    flexDirection: 'row',
    backgroundColor: '#242424',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    gap: 12,
  },

  reviewThumbnail: {
    width: 60,
    height: 90,
    borderRadius: 8,
    backgroundColor: '#292929',
  },

  thumbnailPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  placeholderIcon: {
    fontSize: 24,
  },

  reviewContent: {
    flex: 1,
    justifyContent: 'center',
  },

  reviewType: {
    color: '#E50914',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.7,
    marginBottom: 2,
  },

  reviewMediaTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  reviewStars: {
    color: '#F5C518',
    fontSize: 13,
    marginTop: 4,
  },

  reviewDate: {
    color: '#888888',
    fontSize: 11,
  },

  reviewSnippet: {
    color: '#CCCCCC',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 5,
  },

  label: {
    color: '#AAAAAA',
    fontSize: 13,
  },

  value: {
    color: '#FFFFFF',
    fontSize: 15,
    marginTop: 5,
  },

  separator: {
    height: 1,
    backgroundColor: '#444444',
    marginVertical: 15,
  },

  aboutText: {
    color: '#CCCCCC',
    fontSize: 14,
    lineHeight: 21,
  },

  version: {
    color: '#777777',
    fontSize: 12,
    marginTop: 15,
  },

  logoutButton: {
    backgroundColor: '#E50914',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 28,
  },

  logoutText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
