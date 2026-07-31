<script setup>
import { ref } from 'vue';
import axios from '@/api/axios';
import { useRouter } from 'vue-router';

const email = ref('')
const router = useRouter()

const submit = async () => {
  if (!email.value) {
    alert('이메일을 입력해주세요')
    return
  }
  try {
    await axios.post('/users/forgot-password', { email: email.value })
    alert('임시 비밀번호가 전송되었습니다')
    router.push('/login')
  } catch (e) {
    alert(e.response?.data?.message || '임시 비밀번호 전송 실패')
  }
}
</script>

<template>
  <div class="flex flex-col items-center gap-3 text-gray-500 dark:text-gray-100">
    <h1 class="text-3xl font-bold py-3">비밀번호 찾기</h1>
    <p class="text-sm">가입된 이메일을 입력하면 임시 비밀번호가 발급됩니다.</p>
    <input v-model="email" placeholder="email을 입력해주세요" class="border px-3 py-2 rounded w-80 dark:text-black" />
    <button @click="submit"
      class="border px-4 py-3 rounded w-80 hover:bg-gray-100 font-semibold dark:hover:bg-gray-600">전송</button>
  </div>
</template>
