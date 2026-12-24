import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  Pressable,
} from 'react-native';

import useAuthStore from '../../store/authStore';
import useReviewsStore from '../../store/reviewsStore';
import { normalizeMovie } from '../../services/movieService';
import {
  getMediaKey,
  normalizeEmail,
  toMediaSnapshot,
} from '../../utils/media';

export default function ReviewScreen({ route, navigation }) {
  const inputRef = useRef(null);

  const rawItem = route.params?.item || route.params?.movie || null;

  const mediaItem = useMemo(() => {
    if (!rawItem) {
      return null;
    }

    if (rawItem.key && rawItem.type) {
      return toMediaSnapshot(rawItem);
    }

    return toMediaSnapshot(normalizeMovie(rawItem));
  }, [rawItem]);

  const user = useAuthStore((state) => state.user);
  const userEmail = normalizeEmail(user?.email);

  const reviews = useReviewsStore((state) => state.reviews);
  const saveReview = useReviewsStore((state) => state.saveReview);
  const deleteReview = useReviewsStore((state) => state.deleteReview);

  const existingReview = useMemo(() => {
    if (!mediaItem) {
      return null;
    }

    const mediaKey = getMediaKey(mediaItem);
    return (
      reviews.find(
        (entry) =>
          entry.mediaKey === mediaKey &&
          normalizeEmail(entry.userEmail) === userEmail
      ) || null
    );
  }, [reviews, mediaItem, userEmail]);

  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [review, setReview] = useState(existingReview?.text || '');
  const [errorMessage, setErrorMessage] = useState(null);

  const dismissKeyboard = () => {
    inputRef.current?.blur();
    Keyboard.dismiss();
  };

  if (!mediaItem) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          No item selected for review.
        </Text>
      </View>
    );
  }

  const mediaLabel = mediaItem.type === 'book' ? 'book' : 'movie';
  const isEditing = Boolean(existingReview);

  const submitReview = () => {
    dismissKeyboard();
    setErrorMessage(null);

    if (rating < 1 || rating > 5) {
      setErrorMessage('Please select a rating from 1 to 5 stars.');
      return;
    }

    const trimmed = review.trim();
    if (!trimmed) {
      setErrorMessage('Your review cannot be empty.');
      return;
    }

    if (trimmed.length < 5) {
      setErrorMessage('Your review must contain at least 5 characters.');
      return;
    }

    const saved = saveReview({
      mediaItem,
      userEmail,
      rating,
      text: trimmed,
    });

    if (!saved) {
      setErrorMessage('Unable to save your review. Please try again.');
      return;
    }

    navigation.goBack();
  };

  const handleDelete = () => {
    if (!existingReview) {
      return;
    }

    dismissKeyboard();

    Alert.alert(
      'Delete Review',
      `Are you sure you want to delete your review for "${mediaItem.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteReview(existingReview.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <Pressable accessible={false} onPress={dismissKeyboard}>
          <Text style={styles.title}>
            {isEditing ? 'Edit Review' : 'Write a Review'}
          </Text>

          <Text style={styles.mediaTitle}>
            {mediaItem.title}
          </Text>

          <Text style={styles.subtitle}>
            What did you think about this {mediaLabel}?
          </Text>

          {errorMessage ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* Rating */}
          <Text style={styles.label}>Your Rating</Text>

          <View style={styles.ratingContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                onPress={() => {
                  dismissKeyboard();
                  setRating(star);
                  setErrorMessage(null);
                }}
                hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                accessibilityRole="button"
                accessibilityLabel={`Rate ${star} out of 5 stars`}
              >
                <Text style={styles.star}>
                  {star <= rating ? '★' : '☆'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.ratingText}>
            {rating === 0
              ? 'Select your rating'
              : `${rating} out of 5 stars`}
          </Text>

          {/* Review input */}
          <Text style={styles.label}>Your Review</Text>

          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder={`Share your thoughts about this ${mediaLabel}...`}
            placeholderTextColor="#888888"
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            value={review}
            onChangeText={(text) => {
              setReview(text);
              if (errorMessage) {
                setErrorMessage(null);
              }
            }}
          />

          <Text style={styles.characterCount}>
            {review.trim().length} characters
          </Text>

          {/* Submit button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={submitReview}
            activeOpacity={0.8}
          >
            <Text style={styles.submitText}>
              {isEditing ? 'Save Changes' : 'Save Review'}
            </Text>
          </TouchableOpacity>

          {isEditing ? (
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={handleDelete}
              activeOpacity={0.8}
            >
              <Text style={styles.deleteText}>Delete Review</Text>
            </TouchableOpacity>
          ) : null}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#141414',
  },

  container: {
    flex: 1,
    backgroundColor: '#141414',
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  emptyContainer: {
    flex: 1,
    backgroundColor: '#141414',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  emptyText: {
    color: '#AAAAAA',
    fontSize: 15,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 14,
  },

  mediaTitle: {
    color: '#E50914',
    fontSize: 20,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#AAAAAA',
    fontSize: 14,
    marginTop: 8,
    marginBottom: 22,
  },

  errorBox: {
    backgroundColor: '#2E1416',
    borderColor: '#E50914',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 18,
  },

  errorText: {
    color: '#FF8A8A',
    fontSize: 13,
  },

  label: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  ratingContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },

  star: {
    color: '#F5C518',
    fontSize: 38,
  },

  ratingText: {
    color: '#AAAAAA',
    fontSize: 13,
    marginBottom: 26,
  },

  input: {
    backgroundColor: '#242424',
    color: '#FFFFFF',
    borderRadius: 10,
    padding: 15,
    minHeight: 150,
    fontSize: 14,
    lineHeight: 20,
  },

  characterCount: {
    color: '#888888',
    fontSize: 12,
    textAlign: 'right',
    marginTop: 8,
  },

  submitButton: {
    backgroundColor: '#E50914',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 22,
  },

  submitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  deleteButton: {
    backgroundColor: '#242424',
    borderColor: '#552222',
    borderWidth: 1,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },

  deleteText: {
    color: '#FF6B6B',
    fontSize: 15,
    fontWeight: '600',
  },
});
