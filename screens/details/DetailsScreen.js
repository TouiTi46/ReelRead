import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Share,
  Alert,
  StyleSheet,
} from 'react-native';

import MediaPoster from '../../components/MediaPoster';
import { getBookDetails } from '../../services/bookService';
import { normalizeMovie } from '../../services/movieService';
import useAuthStore from '../../store/authStore';
import useFavoritesStore from '../../store/favoritesStore';
import useReviewsStore from '../../store/reviewsStore';
import {
  formatRating,
  formatShortDate,
  getMediaKey,
  getMediaShareUrl,
  normalizeEmail,
} from '../../utils/media';

export default function DetailsScreen({ route, navigation }) {
  const rawItem = route.params?.item || route.params?.movie || null;

  const baseItem = useMemo(() => {
    if (!rawItem) {
      return null;
    }

    if (rawItem.key && rawItem.type) {
      return rawItem;
    }

    return normalizeMovie(rawItem);
  }, [rawItem]);

  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState(null);

  const user = useAuthStore((state) => state.user);
  const userEmail = normalizeEmail(user?.email);

  const favorites = useFavoritesStore((state) => state.favorites);
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);

  const reviews = useReviewsStore((state) => state.reviews);
  const deleteReview = useReviewsStore((state) => state.deleteReview);

  const isBook = baseItem?.type === 'book';
  const bookWorkId = isBook ? baseItem?.id : null;
  const hasInitialOverview = Boolean(baseItem?.overview);

  const loadBookDetails = useCallback(async () => {
    if (!bookWorkId) {
      return;
    }

    try {
      setDetailsLoading(true);
      setDetailsError(null);

      const extra = await getBookDetails(bookWorkId);
      setDetails(extra);
    } catch (err) {
      console.error('Details fetch error:', err);
      setDetailsError('Unable to load full book details.');
    } finally {
      setDetailsLoading(false);
    }
  }, [bookWorkId]);

  useEffect(() => {
    setDetails(null);
    setDetailsError(null);

    if (!isBook || !bookWorkId || hasInitialOverview) {
      return undefined;
    }

    let isActive = true;

    const run = async () => {
      try {
        setDetailsLoading(true);
        const extra = await getBookDetails(bookWorkId);
        if (isActive) {
          setDetails(extra);
        }
      } catch (err) {
        console.error('Details fetch error:', err);
        if (isActive) {
          setDetailsError('Unable to load full book details.');
        }
      } finally {
        if (isActive) {
          setDetailsLoading(false);
        }
      }
    };

    run();

    return () => {
      isActive = false;
    };
  }, [isBook, bookWorkId, hasInitialOverview]);

  if (!baseItem) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Item unavailable</Text>
        <Text style={styles.emptyText}>
          We could not load details for this selection.
        </Text>
      </View>
    );
  }

  const item = {
    ...baseItem,
    overview: baseItem.overview || details?.overview || '',
    genres:
      baseItem.genres?.length > 0
        ? baseItem.genres
        : details?.genres || [],
    imageUrl: baseItem.imageUrl || details?.imageUrl || null,
    largeImageUrl:
      baseItem.largeImageUrl || details?.largeImageUrl || baseItem.imageUrl || null,
  };

  const mediaKey = getMediaKey(item);

  const favorite = favorites.some(
    (fav) =>
      getMediaKey(fav) === mediaKey &&
      normalizeEmail(fav.userEmail) === userEmail
  );

  const userReview = reviews.find(
    (entry) =>
      entry.mediaKey === mediaKey &&
      normalizeEmail(entry.userEmail) === userEmail
  );

  const ratingText = formatRating(item);
  const coverUri = item.largeImageUrl || item.imageUrl;

  const handleShare = async () => {
    const label = isBook ? 'book' : 'movie';
    const metaParts = [];

    if (isBook && item.authors?.length > 0) {
      metaParts.push(`by ${item.authors.join(', ')}`);
    }

    if (item.year) {
      metaParts.push(`(${item.year})`);
    }

    const header = [item.title, metaParts.join(' ')].filter(Boolean).join(' ');
    const ratingLine = ratingText ? `\nRating: ${ratingText}` : '';
    const snippet = item.overview
      ? `\n\n${item.overview.slice(0, 180)}${item.overview.length > 180 ? '...' : ''}`
      : '';
    const shareUrl = getMediaShareUrl(item);
    const linkLine = shareUrl ? `\n\nMore info: ${shareUrl}` : '';

    try {
      await Share.share({
        title: item.title,
        message: `Check out this ${label} on ReelRead: ${header}${ratingLine}${snippet}${linkLine}`,
      });
    } catch (err) {
      Alert.alert('Share failed', 'Unable to open the share menu.');
    }
  };

  const handleDeleteReview = () => {
    if (!userReview) {
      return;
    }

    Alert.alert(
      'Delete Review',
      `Remove your review for "${item.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteReview(userReview.id),
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Cover / Poster */}
      <MediaPoster
        uri={coverUri}
        type={item.type}
        title={item.title}
        style={styles.poster}
        showTitle={false}
        placeholderLabel={isBook ? 'Cover unavailable' : 'Poster unavailable'}
      />

      {/* Media Information */}
      <View style={styles.content}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {isBook ? 'BOOK' : 'MOVIE'}
          </Text>
        </View>

        <Text style={styles.title}>
          {item.title}
        </Text>

        {isBook && item.authors?.length > 0 ? (
          <Text style={styles.authors}>
            By {item.authors.join(', ')}
          </Text>
        ) : null}

        <View style={styles.infoRow}>
          <Text style={ratingText ? styles.rating : styles.metaMuted}>
            {ratingText ? `★ ${ratingText}` : 'Rating unavailable'}
          </Text>

          <Text style={styles.releaseDate}>
            {item.releaseDate || (item.year ? String(item.year) : 'Date unavailable')}
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              favorite && styles.favoriteButtonActive,
            ]}
            activeOpacity={0.8}
            onPress={() => toggleFavorite(item, userEmail)}
            accessibilityRole="button"
            accessibilityLabel={
              favorite
                ? `Remove ${item.title} from favorites`
                : `Add ${item.title} to favorites`
            }
          >
            <Text style={styles.actionButtonText}>
              {favorite ? '❤️ Favorited' : '🤍 Add to Favorites'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.shareButton}
            activeOpacity={0.8}
            onPress={handleShare}
            accessibilityRole="button"
            accessibilityLabel={`Share ${item.title}`}
          >
            <Text style={styles.actionButtonText}>Share</Text>
          </TouchableOpacity>
        </View>

        {/* Genres / Subjects */}
        {item.genres?.length > 0 ? (
          <View style={styles.genresContainer}>
            {item.genres.map((genre) => (
              <View key={genre} style={styles.genreChip}>
                <Text style={styles.genreText}>{genre}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* Description / Overview */}
        <Text style={styles.sectionTitle}>
          {isBook ? 'Description' : 'Overview'}
        </Text>

        {detailsLoading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color="#E50914" />
            <Text style={styles.loadingText}>Loading description...</Text>
          </View>
        ) : item.overview ? (
          <Text style={styles.overview}>
            {item.overview}
          </Text>
        ) : detailsError ? (
          <View style={styles.stateBox}>
            <Text style={styles.errorText}>{detailsError}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={loadBookDetails}
              activeOpacity={0.8}
            >
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Text style={styles.overviewMuted}>
            No description available.
          </Text>
        )}

        {/* User Review Section */}
        <Text style={[styles.sectionTitle, styles.reviewSectionTitle]}>
          Your Review
        </Text>

        {userReview ? (
          <View style={styles.userReviewCard}>
            <View style={styles.reviewHeaderRow}>
              <Text style={styles.reviewStars}>
                {'★'.repeat(userReview.rating)}
                {'☆'.repeat(5 - userReview.rating)}
              </Text>
              <Text style={styles.reviewDate}>
                {userReview.updatedAt !== userReview.createdAt
                  ? `Updated ${formatShortDate(userReview.updatedAt)}`
                  : formatShortDate(userReview.createdAt)}
              </Text>
            </View>

            <Text style={styles.reviewText}>
              {userReview.text}
            </Text>

            <View style={styles.reviewActionsRow}>
              <TouchableOpacity
                style={styles.editReviewButton}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('Review', { item })}
              >
                <Text style={styles.editReviewText}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteReviewButton}
                activeOpacity={0.8}
                onPress={handleDeleteReview}
              >
                <Text style={styles.deleteReviewText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.reviewButton}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Review', { item })}
          >
            <Text style={styles.reviewButtonText}>
              ✍️ Write a Review
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#141414',
  },

  emptyContainer: {
    flex: 1,
    backgroundColor: '#141414',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  emptyText: {
    color: '#AAAAAA',
    textAlign: 'center',
  },

  poster: {
    width: '100%',
    height: 430,
    backgroundColor: '#292929',
  },

  posterPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  placeholderIcon: {
    fontSize: 56,
    marginBottom: 12,
  },

  placeholderText: {
    color: '#AAAAAA',
    fontSize: 15,
  },

  content: {
    padding: 20,
    paddingBottom: 36,
  },

  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#292929',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 10,
  },

  badgeText: {
    color: '#E50914',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.8,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  authors: {
    color: '#CCCCCC',
    fontSize: 15,
    marginBottom: 12,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 18,
    gap: 15,
  },

  rating: {
    color: '#F5C518',
    fontSize: 15,
    fontWeight: 'bold',
  },

  metaMuted: {
    color: '#888888',
    fontSize: 14,
  },

  releaseDate: {
    color: '#AAAAAA',
    fontSize: 13,
  },

  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },

  actionButton: {
    flex: 1,
    backgroundColor: '#242424',
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333333',
  },

  favoriteButtonActive: {
    borderColor: '#E50914',
    backgroundColor: '#2E1416',
  },

  shareButton: {
    backgroundColor: '#242424',
    paddingVertical: 13,
    paddingHorizontal: 22,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333333',
  },

  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },

  genresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 22,
  },

  genreChip: {
    backgroundColor: '#242424',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },

  genreText: {
    color: '#CCCCCC',
    fontSize: 12,
  },

  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  reviewSectionTitle: {
    marginTop: 28,
  },

  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },

  loadingText: {
    color: '#AAAAAA',
    fontSize: 14,
  },

  overview: {
    color: '#CCCCCC',
    fontSize: 15,
    lineHeight: 24,
  },

  overviewMuted: {
    color: '#888888',
    fontSize: 15,
    fontStyle: 'italic',
  },

  stateBox: {
    backgroundColor: '#242424',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },

  errorText: {
    color: '#FF6B6B',
    fontSize: 14,
    textAlign: 'center',
  },

  retryButton: {
    marginTop: 10,
    backgroundColor: '#E50914',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 8,
  },

  retryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },

  userReviewCard: {
    backgroundColor: '#242424',
    borderRadius: 12,
    padding: 16,
  },

  reviewHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },

  reviewStars: {
    color: '#F5C518',
    fontSize: 18,
  },

  reviewDate: {
    color: '#888888',
    fontSize: 12,
  },

  reviewText: {
    color: '#DDDDDD',
    fontSize: 14,
    lineHeight: 21,
  },

  reviewActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },

  editReviewButton: {
    flex: 1,
    backgroundColor: '#333333',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },

  editReviewText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },

  deleteReviewButton: {
    flex: 1,
    backgroundColor: '#2E1416',
    borderColor: '#552222',
    borderWidth: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },

  deleteReviewText: {
    color: '#FF6B6B',
    fontWeight: '600',
    fontSize: 14,
  },

  reviewButton: {
    backgroundColor: '#E50914',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 6,
  },

  reviewButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
