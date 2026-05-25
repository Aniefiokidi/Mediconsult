import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Patient, Doctor, Admin } from '../types';

interface AuthState {
  user: User | null;
  profile: Patient | Doctor | Admin | null;
  isAuthenticated: boolean;
  setAuth: (user: User, profile: Patient | Doctor | Admin | null) => void;
  updateProfile: (profile: Partial<Patient | Doctor | Admin>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      profile: null,
      isAuthenticated: false,

      setAuth: (user, profile) => set({ user, profile, isAuthenticated: true }),

      updateProfile: (data) =>
        set((state) => ({
          profile: state.profile ? { ...state.profile, ...data } : null,
        })),

      logout: () => set({ user: null, profile: null, isAuthenticated: false }),
    }),
    {
      name: 'mediconsult-auth',
      partialize: (state) => ({
        user: state.user,
        profile: state.profile,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
