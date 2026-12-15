import { client } from './client'
import type { RepairRequest, RequestDraft } from '../types/request'

export async function getRequests(signal: AbortSignal) {
  const response = await client.get<RepairRequest[]>('/requests', { signal })
  return response.data
}

export async function getRequest(id: number, signal: AbortSignal) {
  const response = await client.get<RepairRequest>('/requests/' + id, { signal })
  return response.data
}

export async function createRequest(draft: RequestDraft) {
  const response = await client.post<RepairRequest>('/requests', draft)
  return response.data
}
