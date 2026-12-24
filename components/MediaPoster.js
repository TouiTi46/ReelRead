import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

export default function MediaPoster({
  uri,
  type = 'movie',
  title = '',
  style,
  resizeMode = 'cover',
  compact = false,
  showTitle = true,
  placeholderLabel,
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [uri]);

  const isBook = type === 'book';
  const validUri = typeof uri === 'string' && uri.trim() ? uri.trim() : null;

  if (!validUri || failed) {
    const label =
      placeholderLabel ||
      (showTitle && title ? title : isBook ? 'No cover' : 'No poster');

    return (
      <View
        style={[style, styles.placeholder]}
        accessible
        accessibilityLabel={`${isBook ? 'Book cover' : 'Movie poster'} unavailable${title ? ` for ${title}` : ''}`}
      >
        <Text style={compact ? styles.iconCompact : styles.icon}>
          {isBook ? '📚' : '🎬'}
        </Text>
        {!compact ? (
          <Text style={styles.label} numberOfLines={2}>
            {label}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <Image
      source={{ uri: validUri }}
      style={style}
      resizeMode={resizeMode}
      onError={() => setFailed(true)}
      accessibilityLabel={`${title || (isBook ? 'Book' : 'Movie')} ${isBook ? 'cover' : 'poster'}`}
    />
  );
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: '#292929',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },

  icon: {
    fontSize: 30,
    marginBottom: 8,
  },

  iconCompact: {
    fontSize: 24,
  },

  label: {
    color: '#AAAAAA',
    fontSize: 12,
    textAlign: 'center',
  },
});
