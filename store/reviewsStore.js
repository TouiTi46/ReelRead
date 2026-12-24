import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { normalizeEmail, toMediaSnapshot } from '../utils/media';

const sanitizeReviews = (items) => {
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .map((entry) => {
      if (!entry || typeof entry !== 'object') {
        return null;
      }

      const media = toMediaSnapshot(entry.media);
      const rating = Number(entry.rating);
      const text = typeof entry.text === 'string' ? entry.text.trim() : '';

      if (!media || !Number.isFinite(rating) || rating < 1 || rating > 5 || !text) {
        return null;
      }

      const now = new Date().toISOString();

      return {
        id:
          typeof entry.id === 'string' && entry.id
            ? entry.id
            : `${normalizeEmail(entry.userEmail)}::${media.key}`,
        mediaKey: media.key,
        userEmail: normalizeEmail(entry.userEmail),
        rating,
        text,
        createdAt:
          typeof entry.createdAt === 'string' && entry.createdAt
            ? entry.createdAt
            : now,
        updatedAt:
          typeof entry.updatedAt === 'string' && entry.updatedAt
            ? entry.updatedAt
            : now,
        media,
      };
    })
    .filter(Boolean);
};

const useReviewsStore = create(
  persist(
    (set, get) => ({
      reviews: [],
      hasHydrated: false,

      saveReview: ({ mediaItem, userEmail, rating, text }) => {
        const snapshot = toMediaSnapshot(mediaItem);
        const numericRating = Number(rating);
        const trimmedText = typeof text === 'string' ? text.trim() : '';

        if (
          !snapshot ||
          !Number.isFinite(numericRating) ||
          numericRating < 1 ||
          numericRating > 5 ||
          !trimmedText
        ) {
          return null;
        }

        const ownerEmail = normalizeEmail(userEmail);
        const now = new Date().toISOString();
        let savedRecord = null;

        set((state) => {
          const list = Array.isArray(state.reviews) ? state.reviews : [];
          const existingIndex = list.findIndex(
            (review) =>
              review.mediaKey === snapshot.key &&
              normalizeEmail(review.userEmail) === ownerEmail
          );

          if (existingIndex >= 0) {
            const existing = list[existingIndex];
            savedRecord = {
              ...existing,
              rating: numericRating,
              text: trimmedText,
              updatedAt: now,
              media: snapshot,
            };

            const nextList = [...list];
            nextList[existingIndex] = savedRecord;
            return { reviews: nextList };
          }

          savedRecord = {
            id: `${ownerEmail}::${snapshot.key}`,
            mediaKey: snapshot.key,
            userEmail: ownerEmail,
            rating: numericRating,
            text: trimmedText,
            createdAt: now,
            updatedAt: now,
            media: snapshot,
          };

          return {
            reviews: [savedRecord, ...list],
          };
        });

        return savedRecord;
      },

      deleteReview: (reviewId) => {
        if (!reviewId) {
          return;
        }

        set((state) => ({
          reviews: (Array.isArray(state.reviews) ? state.reviews : []).filter(
            (review) => review.id !== reviewId
          ),
        }));
      },

      getUserReviewForMedia: (mediaKey, userEmail) => {
        if (!mediaKey) {
          return null;
        }

        const ownerEmail = normalizeEmail(userEmail);
        const list = Array.isArray(get().reviews) ? get().reviews : [];
        return (
          list.find(
            (review) =>
              review.mediaKey === mediaKey &&
              normalizeEmail(review.userEmail) === ownerEmail
          ) || null
        );
      },

      getReviewsForUser: (userEmail) => {
        const ownerEmail = normalizeEmail(userEmail);
        const list = Array.isArray(get().reviews) ? get().reviews : [];
        return list.filter(
          (review) => normalizeEmail(review.userEmail) === ownerEmail
        );
      },

      setHasHydrated: (value) => {
        set({ hasHydrated: value });
      },
    }),
    {
      name: 'reelread-reviews-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        reviews: sanitizeReviews(state.reviews),
      }),
      merge: (persistedState, currentState) => ({
        ...currentState,
        reviews: sanitizeReviews(persistedState?.reviews),
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.log('Reviews storage hydration error:', error);
        }

        state?.setHasHydrated(true);
      },
    }
  )
);

export default useReviewsStore;
