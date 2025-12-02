import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from 'firebase/auth';
import { UserProfile, signIn, signUp, signOut, getUserProfile, onAuthChange } from '@/services/firebase/auth';

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;

  // Actions
  initialize: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  setProfile: (profile: UserProfile | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      profile: null,
      isLoading: false,
      isInitialized: false,
      error: null,

      initialize: () => {
        onAuthChange(async (user) => {
          if (user) {
            const profile = await getUserProfile(user.uid);
            set({ user, profile, isInitialized: true });
          } else {
            set({ user: null, profile: null, isInitialized: true });
          }
        });
      },

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const user = await signIn(email, password);
          const profile = await getUserProfile(user.uid);
          set({ user, profile, isLoading: false });
        } catch (error) {
          const message = error instanceof Error ? error.message : '로그인에 실패했습니다.';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      register: async (email: string, password: string, displayName: string) => {
        set({ isLoading: true, error: null });
        try {
          const user = await signUp(email, password, displayName);
          const profile = await getUserProfile(user.uid);
          set({ user, profile, isLoading: false });
        } catch (error) {
          const message = error instanceof Error ? error.message : '회원가입에 실패했습니다.';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        set({ isLoading: true });
        try {
          await signOut();
          set({ user: null, profile: null, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      clearError: () => set({ error: null }),

      setProfile: (profile) => set({ profile }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        // 민감한 정보 제외
      }),
    }
  )
);
