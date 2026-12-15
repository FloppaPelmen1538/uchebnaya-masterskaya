import { create } from 'zustand'
import { getCurrentUser, login } from '../api/auth'
import { errorMessage, onSessionExpired, tokenKey } from '../api/client'
import type { Credentials, User } from '../types/auth'
import type { RequestState } from '../types/api'
import { useRequestStore } from './requestStore'

interface AuthStore {
  session: RequestState<User | null>
  expired: boolean
  restore: () => Promise<void>
  signIn: (credentials: Credentials) => Promise<void>
  logout: (expired?: boolean) => void
}

export const useAuthStore = create<AuthStore>(set => ({
  session: { status: 'idle' },
  expired: false,
  async restore() {
    const token = localStorage.getItem(tokenKey)
    if (!token) {
      set({ session: { status: 'success', data: null } })
      return
    }
    set({ session: { status: 'loading' } })
    try {
      const data = await getCurrentUser()
      if (token === localStorage.getItem(tokenKey)) set({ session: { status: 'success', data } })
    } catch (error) {
      if (token === localStorage.getItem(tokenKey)) {
        set({ session: { status: 'error', error: errorMessage(error) } })
      }
    }
  },
  async signIn(credentials) {
    const { user, token } = await login(credentials)
    localStorage.setItem(tokenKey, token)
    set({ session: { status: 'success', data: user }, expired: false })
  },
  logout(expired = false) {
    localStorage.removeItem(tokenKey)
    if (!expired) useRequestStore.getState().rememberDraft(null)
    set({ session: { status: 'success', data: null }, expired })
  },
}))

onSessionExpired(() => useAuthStore.getState().logout(true))
