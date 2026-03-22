import { create } from 'zustand';
import { getCurrentUser, signIn, signOut, signUp, confirmSignUp, fetchUserAttributes } from '@aws-amplify/auth';

interface AuthState {
  userId: string | null;
  email: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  // Actions
  checkAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  confirmCode: (email: string, code: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  userId: null,
  email: null,
  isLoading: true,
  isAuthenticated: false,

  checkAuth: async () => {
    try {
      const user = await getCurrentUser();
      const attrs = await fetchUserAttributes();
      set({ userId: user.userId, email: attrs.email ?? null, isAuthenticated: true, isLoading: false });
    } catch {
      set({ userId: null, email: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const { isSignedIn } = await signIn({ username: email, password });
      if (isSignedIn) {
        const user = await getCurrentUser();
        const attrs = await fetchUserAttributes();
        set({ userId: user.userId, email: attrs.email ?? null, isAuthenticated: true });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    await signOut();
    set({ userId: null, email: null, isAuthenticated: false });
  },

  register: async (email, password) => {
    set({ isLoading: true });
    try {
      await signUp({ username: email, password, options: { userAttributes: { email } } });
    } finally {
      set({ isLoading: false });
    }
  },

  confirmCode: async (email, code) => {
    set({ isLoading: true });
    try {
      await confirmSignUp({ username: email, confirmationCode: code });
    } finally {
      set({ isLoading: false });
    }
  },
}));
