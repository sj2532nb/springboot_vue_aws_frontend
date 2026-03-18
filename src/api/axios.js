import axios from 'axios'
import router from '@/router'
import { useAuthStore } from '@/stores/auth'

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

// request 전에 자동으로 토큰 붙이기
instance.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// 응답 에러 처리
instance.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    const token = localStorage.getItem('accessToken')

    if (
      token &&
      error.response &&
      (error.response.status === 401 || error.response.status === 403) &&
      !error.config.url.includes('/login')
    ) {
      const auth = useAuthStore()

      alert('로그아웃 되었습니다.')
      auth.logout()
      router.push('/login')
    }
    return Promise.reject(error)
  },
)

export default instance
