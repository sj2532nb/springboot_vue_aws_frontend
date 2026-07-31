<script setup>
import { ref } from 'vue'
import axios from '@/api/axios'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const email = ref('')
const password = ref('')
const router = useRouter()
const auth = useAuthStore()

const login = async () => {
  try {
    const res = await axios.post('/users/login', {
      email: email.value,
      password: password.value,
    })

    if (!res.data.accessToken || !res.data.user) {
      throw new Error()
    }

    auth.login(res.data.accessToken, res.data.user)

    alert('로그인 되었습니다')
    router.push('/')
  } catch {
    alert('이메일, 비밀번호를 확인해주세요')
  }
}
</script>

<template>
  <div class="flex flex-col items-center gap-3 text-gray-500 dark:text-gray-100">
    <h1 class="text-3xl font-bold py-3">로그인</h1>
    <input v-model="email" placeholder="email을 입력해주세요" class="border px-3 py-2 rounded w-80 dark:text-black" />
    <input v-model="password" placeholder="password를 입력해주세요" type="password"
      class="border px-3 py-2 rounded w-80 dark:text-black" />
    <button @click="login"
      class="border px-4 py-3 rounded w-80 hover:bg-gray-100 font-semibold dark:hover:bg-gray-600">로그인</button>
    <button @click="$router.push('/forgot-password')"
      class="border px-4 py-3 rounded w-80 hover:bg-gray-100 font-semibold dark:hover:bg-gray-600">비밀번호 찾기</button>
    <button @click="$router.push('/signup')"
      class="border px-4 py-3 rounded w-80 hover:bg-gray-100 font-semibold dark:hover:bg-gray-600">회원가입</button>
  </div>
</template>
