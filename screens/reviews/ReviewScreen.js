
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';

export default function ReviewScreen({ route, navigation }) {
  const { movie } = route.params;

  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');

  const submitReview = () => {
    if (rating === 0) {
      Alert.alert('Missing rating', 'Please select a rating.');
      return;
    }

    if (review.trim().length < 5) {
      Alert.alert(
        'Invalid review',
        'Your review must contain at least 5 characters.'
      );
      return;
    }

    // Temporary submission for testing
    Alert.alert(
      'Review submitted!',
      `Your rating: ${rating}/5\n\nYour review: ${review}`,
      [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Write a Review</Text>

      <Text style={styles.movieTitle}>
        {movie.title}
      </Text>

      <Text style={styles.subtitle}>
        What did you think about this movie?
      </Text>

      {/* Rating */}
      <Text style={styles.label}>Your Rating</Text>

      <View style={styles.ratingContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => setRating(star)}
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
        style={styles.input}
        placeholder="Share your thoughts about this movie..."
        placeholderTextColor="#888888"
        multiline
        numberOfLines={6}
        textAlignVertical="top"
        value={review}
        onChangeText={setReview}
      />

      <Text style={styles.characterCount}>
        {review.length} characters
      </Text>

      {/* Submit button */}
      <TouchableOpacity
        style={styles.submitButton}
        onPress={submitReview}
        activeOpacity={0.8}
      >
        <Text style={styles.submitText}>
          Submit Review
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#141414',
    padding: 20,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  movieTitle: {
    color: '#E50914',
    fontSize: 20,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#AAAAAA',
    fontSize: 14,
    marginTop: 8,
    marginBottom: 30,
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
    marginBottom: 30,
  },

  input: {
    backgroundColor: '#242424',
    color: '#FFFFFF',
    borderRadius: 10,
    padding: 15,
    height: 150,
    fontSize: 14,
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
    marginTop: 25,
    marginBottom: 40,
  },

  submitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
