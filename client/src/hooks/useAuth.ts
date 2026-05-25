import { useAuthStore } from '../store/authStore';

export const useAuth = () => {
  const { user, profile, isAuthenticated, logout } = useAuthStore();
  return { user, profile, isAuthenticated, logout };
};
