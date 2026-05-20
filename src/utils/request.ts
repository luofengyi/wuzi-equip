import axios, { type AxiosRequestConfig } from 'axios'

const baseUrl = import.meta.env.VITE_APP_BASE_API || ''

export function request<T = any>(config: AxiosRequestConfig): Promise<T> {
  const instance = axios.create({
    baseURL: baseUrl,
    timeout: 60000,
  })

  instance.interceptors.request.use(
    (cfg) => cfg,
    (err) => Promise.reject(err)
  )

  instance.interceptors.response.use(
    (res) => res.data as T,
    (err) => Promise.reject(err)
  )

  return instance(config)
}
