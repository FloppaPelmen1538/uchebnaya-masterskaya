export interface User {
  username: string
  name: string
}

export interface Credentials {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  user: User
}
