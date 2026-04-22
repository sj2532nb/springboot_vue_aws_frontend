<script setup>
import { ref } from 'vue';
import axios from '@/api/axios';
import { useRouter } from 'vue-router';

const email = ref('')
const password = ref('')
const passwordConfirm = ref('')
const nickname = ref('')
const router = useRouter()

const signup = async () => {
  // 빈 칸 체크
  if (!email.value || !password.value || !passwordConfirm.value || !nickname.value) {
    alert('모든 항목을 입력해주세요')
    return
  }
  // 비밀번호 길이 체크(10자 이상)
  if (password.value.length < 10) {
    alert('비밀번호는 10자 이상 입력해주세요')
    return
  }
  // 비밀번호 확인
  if (password.value !== passwordConfirm.value) {
    alert('비밀번호가 일치하지 않습니다')
    return
  }

  try {
    await axios.post('/users/signup', {
      email: email.value,
      password: password.value,
      nickname: nickname.value
    })
    alert('회원가입 되었습니다')
    router.push('/login')
  }
  catch (error) {
    if (error.response?.status === 409) {
      const message = error.response.data.message;

      if (message.includes('이메일')) {
        alert('사용중인 이메일입니다.')
      }
      else if (message.includes('닉네임')) {
        alert('사용중인 닉네임입니다.')
      }
    }
    else {
      alert('회원가입 실패')
    }
  }
}
</script>

<template>
  <div class="flex flex-col items-center gap-3 text-gray-500 dark:text-gray-100">
    <h1 class="text-3xl font-bold py-3">회원가입</h1>

    <input v-model="email" placeholder="이메일을 입력해주세요" class="border px-3 py-2 rounded w-80 dark:text-black">
    <input v-model="password" type="password" placeholder="비밀번호를 입력해주세요"
      class="border px-3 py-2 rounded w-80 dark:text-black">
    <input v-model="passwordConfirm" type="password" placeholder="비밀번호를 한 번 더 입력해주세요"
      class="border px-3 py-2 rounded w-80 dark:text-black">
    <input v-model="nickname" placeholder="닉네임을 입력해주세요" class="border px-3 py-2 rounded w-80 dark:text-black">

    <button @click="signup"
      class="border px-4 py-3 rounded w-80 hover:bg-gray-100 font-semibold dark:hover:bg-gray-600">회원가입</button>
  </div>
</template>
