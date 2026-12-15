import { useAuthStore } from '../store/authStore'

export function useAuth() {
  const { session, expired, signIn, logout, restore } = useAuthStore()
  return {
    user: session.status === 'success' ? session.data : null,
    checking: session.status === 'loading' || session.status === 'idle',
    error: session.status === 'error' ? session.error : null,
    expired, signIn, logout, restore,
  }
}
