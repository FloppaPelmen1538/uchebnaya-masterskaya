import { client } from './client'
import type { Credentials, LoginResponse, User } from '../types/auth'

export async function login(credentials: Credentials) {
  const response = await client.post<LoginResponse>('/auth/login', credentials)
  return response.data
}

export async function getCurrentUser() {
  const response = await client.get<User>('/auth/me')
  return response.data
}
