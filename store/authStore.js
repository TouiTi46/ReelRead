
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      hasHydrated: false,

      login: (userData) => {
        set({
          user: userData,
          isAuthenticated: true,
        });
      },

      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
        });
      },

      setHasHydrated: (value) => {
        set({ hasHydrated: value });
      },
    }),
    {
      name: 'reelread-auth-storage',
      storage: createJSONStorage(() => AsyncStorage),

      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.log('Storage hydration error:', error);
        }

        state?.setHasHydrated(true);
      },
    }
  )
);

export default useAuthStore;
