import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    isLogin: !!localStorage.getItem('accessToken'),
    user: JSON.parse(localStorage.getItem('user') || 'null'),
  }),
  getters: {
    isAdmin: (state) => state.user?.role === 'ADMIN',
  },
  actions: {
    login(token, user) {
      if (!token || !user) return

      localStorage.setItem('accessToken', token)
      localStorage.setItem('user', JSON.stringify(user))

      this.isLogin = true
      this.user = user
    },
    logout() {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('user')

      this.isLogin = false
      this.user = null
    },
  },
})
