import { create } from 'zustand'
import { getRequests } from '../api/requests'
import { errorMessage } from '../api/client'
import type { RepairRequest, RequestDraft } from '../types/request'
import type { RequestState } from '../types/api'

interface RequestStore {
  list: RequestState<RepairRequest[]>
  interruptedDraft: RequestDraft | null
  rememberDraft: (draft: RequestDraft | null) => void
  loadRequests: (signal: AbortSignal) => Promise<void>
}

export const useRequestStore = create<RequestStore>(set => ({
  list: { status: 'idle' },
  interruptedDraft: null,
  rememberDraft: draft => set({ interruptedDraft: draft }),
  async loadRequests(signal) {
    set({ list: { status: 'loading' } })
    try {
      const data = await getRequests(signal)
      if (!signal.aborted) set({ list: { status: 'success', data } })
    } catch (error) {
      if (!signal.aborted) set({ list: { status: 'error', error: errorMessage(error) } })
    }
  },
}))
