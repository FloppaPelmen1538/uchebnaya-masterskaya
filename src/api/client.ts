import axios from 'axios'

export const client = axios.create({ baseURL: '/api', timeout: 10000 })
export const tokenKey = 'workshop.token'

client.interceptors.request.use(config => {
  const token = localStorage.getItem(tokenKey)
  if (token && config.url !== '/auth/login') {
    config.headers.Authorization = 'Bearer ' + token
  }
  return config
})

export function onSessionExpired(expire: () => void) {
  client.interceptors.response.use(response => response, (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && error.config?.url !== '/auth/login') {
      const token = localStorage.getItem(tokenKey)
      if (!token || error.config?.headers.Authorization === 'Bearer ' + token) expire()
    }
    return Promise.reject(error)
  })
}

export function errorMessage(error: unknown) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    if (!error.response) return 'Нет связи с сервером. Проверьте подключение и повторите попытку.'
    if (error.response.data.message) return error.response.data.message
  }
  return 'Не удалось выполнить запрос. Попробуйте ещё раз.'
}
