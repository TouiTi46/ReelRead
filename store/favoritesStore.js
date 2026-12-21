
import { create } from 'zustand';

const useFavoritesStore = create((set) => ({
  // Array containing favorite movies
  favorites: [],

  // Add or remove a movie
  toggleFavorite: (movie) =>
    set((state) => {
      const alreadyFavorite = state.favorites.some(
        (item) => item.id === movie.id
      );

      if (alreadyFavorite) {
        return {
          favorites: state.favorites.filter(
            (item) => item.id !== movie.id
          ),
        };
      }

      return {
        favorites: [...state.favorites, movie],
      };
    }),

  // Check whether a movie is already a favorite
  isFavorite: (movieId) =>
    useFavoritesStore.getState().favorites.some(
      (movie) => movie.id === movieId
    ),
}));

export default useFavoritesStore;
