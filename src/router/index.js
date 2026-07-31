import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import PostsView from '@/views/PostsView.vue'
import LoginView from '@/views/LoginView.vue'
import PostWriteView from '@/views/PostWriteView.vue'
import PostEditView from '@/views/PostEditView.vue'
import SignupView from '@/views/SignupView.vue'
import MyPage from '@/views/MyPage.vue'
import PrivateWriteView from '@/views/PrivateWriteView.vue'
import ForgotPasswordView from '@/views/ForgotPasswordView.vue'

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
      component: () => import('@/views/AboutView.vue'),
    },
    {
      path: '/posts/:id',
      name: 'postDetail',
      component: () => import('@/views/PostDetailView.vue'),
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
    {
      path: '/mypage',
      name: 'mypage',
      component: MyPage,
      meta: { requiresAuth: true },
    },
    {
      path: '/admin',
      component: () => import('@/views/AdminUserView.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/private/write',
      component: PrivateWriteView,
      meta: { requiresAuth: true },
    },
    {
      path: '/posts/private/:id',
      component: () => import('@/views/PrivatePostDetailView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/forgot-password',
      component: ForgotPasswordView,
    },
  ],

  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  const authStore = useAuthStore()

  // 로그인 체크
  if (to.meta.requiresAuth && !authStore.isLogin) {
    alert('로그인 해주세요.')
    return '/login'
  }

  // 관리자 체크
  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    alert('관리자만 접근 가능합니다.')
    return '/'
  }
  return true
})

export default router
