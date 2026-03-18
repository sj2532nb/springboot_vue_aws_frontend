import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import PostsView from '@/views/PostsView.vue'
import LoginView from '@/views/LoginView.vue'
import PostWriteView from '@/views/PostWriteView.vue'
import PostEditView from '@/views/PostEditView.vue'
import SignupView from '@/views/SignupView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: PostsView,
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/posts/:id',
      name: 'postDetail',
      component: () => import('../views/PostDetailView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/signup',
      component: SignupView,
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/posts/write',
      component: PostWriteView,
      meta: { requiresAuth: true },
    },
    {
      path: '/posts/edit/:id',
      component: PostEditView,
      meta: { requiresAuth: true },
    },
    {
      path: '/posts/hot',
      component: () => import('@/views/HotPostsView.vue'),
      meta: { requiresAuth: true },
    },
  ],
})

router.beforeEach((to) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isLogin) {
    alert('로그인이 필요합니다.')
    return '/login'
  }
  return true
})

export default router
