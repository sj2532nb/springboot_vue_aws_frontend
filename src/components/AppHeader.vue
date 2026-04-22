<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const doLogout = () => {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <header class="flex items-center justify-between bg-green-100 pt-8 p-4 mb-8">
    <div class="flex items-center gap-2">
      <button @click="$router.push('/')"
        class="border px-2 py-1 rounded bg-white hover:bg-gray-100 transition text-gray-500 dark:text-black">전체글</button>
      <router-link to="/posts/hot" class="border px-2 py-1 rounded">인기글</router-link>
    </div>
    <div>
      <button @click="$router.push('/')" class="bg-cover bg-center min-w-[40px] min-h-[30px] bg-transparent"
        style="background-image: url('/icon.png')"></button>
    </div>
    <div class="flex items-center">
      <div v-if="auth.isLogin" class="flex gap-2">
        <button @click="doLogout"
          class="border px-2 py-1 rounded bg-white hover:bg-gray-100 transition text-gray-500 dark:text-black">로그아웃</button>
        <router-link to="/mypage" class="border px-2 py-1 rounded">내 정보</router-link>
      </div>

      <div v-else class="flex gap-2">
        <button @click="$router.push('/login')"
          class="border px-2 py-1 rounded bg-white hover:bg-gray-100 transition text-gray-500 dark:text-black">로그인</button>
        <button @click="$router.push('/signup')"
          class="border px-2 py-1 rounded bg-white hover:bg-gray-100 transition text-gray-500 dark:text-black">회원가입</button>
      </div>
    </div>
  </header>
</template>
