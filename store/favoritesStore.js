import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  getMediaKey,
  normalizeEmail,
  toMediaSnapshot,
} from '../utils/media';

const sanitizeFavorites = (items) => {
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .map((entry) => {
      const snapshot = toMediaSnapshot(entry);
      if (!snapshot) {
        return null;
      }

      return {
        ...snapshot,
        userEmail: normalizeEmail(entry?.userEmail),
        addedAt:
          typeof entry?.addedAt === 'string' && entry.addedAt
            ? entry.addedAt
            : new Date().toISOString(),
      };
    })
    .filter(Boolean);
};

const useFavoritesStore = create(
  persist(
    (set, get) => ({
      favorites: [],
      hasHydrated: false,

      toggleFavorite: (mediaItem, userEmail) => {
        const snapshot = toMediaSnapshot(mediaItem);
        if (!snapshot) {
          return;
        }

        const ownerEmail = normalizeEmail(userEmail);

        set((state) => {
          const list = Array.isArray(state.favorites) ? state.favorites : [];
          const exists = list.some(
            (item) =>
              getMediaKey(item) === snapshot.key &&
              normalizeEmail(item.userEmail) === ownerEmail
          );

          if (exists) {
            return {
              favorites: list.filter(
                (item) =>
                  !(
                    getMediaKey(item) === snapshot.key &&
                    normalizeEmail(item.userEmail) === ownerEmail
                  )
              ),
            };
          }

          return {
            favorites: [
              {
                ...snapshot,
                userEmail: ownerEmail,
                addedAt: new Date().toISOString(),
              },
              ...list,
            ],
          };
        });
      },

      isFavorite: (itemOrKey, userEmail) => {
        const targetKey = getMediaKey(itemOrKey);
        if (!targetKey) {
          return false;
        }

        const ownerEmail = normalizeEmail(userEmail);
        const list = Array.isArray(get().favorites) ? get().favorites : [];

        return list.some(
          (item) =>
            getMediaKey(item) === targetKey &&
            normalizeEmail(item.userEmail) === ownerEmail
        );
      },

      getFavoritesForUser: (userEmail) => {
        const ownerEmail = normalizeEmail(userEmail);
        const list = Array.isArray(get().favorites) ? get().favorites : [];
        return list.filter(
          (item) => normalizeEmail(item.userEmail) === ownerEmail
        );
      },

      setHasHydrated: (value) => {
        set({ hasHydrated: value });
      },
    }),
    {
      name: 'reelread-favorites-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        favorites: sanitizeFavorites(state.favorites),
      }),
      merge: (persistedState, currentState) => ({
        ...currentState,
        favorites: sanitizeFavorites(persistedState?.favorites),
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.log('Favorites storage hydration error:', error);
        }

        state?.setHasHydrated(true);
      },
    }
  )
);

export default useFavoritesStore;
