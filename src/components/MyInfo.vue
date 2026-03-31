<script setup>
import { ref, onMounted } from 'vue'
import axios from '@/api/axios'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { formatDateFull } from '@/utils/format';

const router = useRouter()
const authStore = useAuthStore()

const withdraw = async () => {
  if (!confirm('탈퇴 시 계정은 복구할 수 없습니다. 탈퇴하시겠습니까?')) return

  try {
    await axios.delete('/users/me')
    alert('탈퇴되었습니다.')

    authStore.logout()
    router.push('/')
  } catch (e) {
    alert(e.response?.data?.message || '탈퇴할 수 없습니다.')
  }
}

// 비밀번호 변경
const isPwEditing = ref(false)
const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')

const startPwEdit = () => {
  isPwEditing.value = true
}

const cancelPwEdit = () => {
  isPwEditing.value = false
  currentPassword.value = ''
  newPassword.value = ''
  confirmPassword.value = ''
}

const savePassword = async () => {
  if (!currentPassword.value || !newPassword.value || !confirmPassword.value) {
    alert('모든 항목을 입력해주세요.')
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    alert('새 비밀번호가 일치하지 않습니다.')
    return
  }
  if (newPassword.value === currentPassword.value) {
    alert('기존 비밀번호와 동일합니다.')
    return
  }

  try {
    await axios.patch('/users/password', {
      currentPassword: currentPassword.value,
      newPassword: newPassword.value,
      confirmPassword: confirmPassword.value
    })

    alert('비밀번호가 변경되었습니다.')
    cancelPwEdit()
  }
  catch (e) {
    alert(e.response?.data?.message || '비밀번호 변경 실패')
  }
}

// 닉네임 변경
const isNnEditing = ref(false)
const newNickname = ref('')

const startNnEdit = () => {
  isNnEditing.value = true
  newNickname.value = user.value.nickname
}

const cancelNnEdit = () => {
  isNnEditing.value = false
}

const saveNickname = async () => {
  if (newNickname.value === user.value.nickname) {
    alert('한 글자 이상 변경해주세요.')
    return
  }

  try {
    await axios.patch('/users/nickname', {
      nickname: newNickname.value
    })
    user.value.nickname = newNickname.value
    isNnEditing.value = false

    alert('변경 되었습니다.')
  }
  catch {
    alert('이미 존재하는 닉네임입니다.')
  }
}

const user = ref(null)
const loading = ref(true)

onMounted(async () => {
  try {
    const res = await axios.get('/users/me')
    user.value = res.data
  } catch {
    alert('정보를 불러오지 못했습니다.')
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="text-center py-8">
    <h2 class="text-xl font-bold pb-4">내 정보</h2>

    <div v-if="loading" class="text-3xl font-bold pt-7">Loading...</div>

    <div v-else-if="user">
      <p v-if="!isNnEditing" class="pb-2">
        닉네임: {{ user.nickname }}
        <button @click="startNnEdit" class="ml-2 text-blue-500 hover:text-blue-700">변경</button>
      </p>
      <p v-else class="pb-2">
        <input v-model="newNickname" class="border px-3 py-1 rounded w-40 dark:text-black">
        <button @click="saveNickname" class="ml-2 text-blue-500 hover:text-blue-700">저장</button>
        <button @click="cancelNnEdit" class="ml-2 hover:text-red-600">취소</button>
      </p>

      <p class="pb-2">이메일: {{ user.email }}</p>

      <p class="pb-2">
        가입일:
        {{ formatDateFull(user.createdAt) }}
      </p>

      <p class="pb-2">권한: {{ user.role }}
        <button v-if="authStore.isAdmin" @click="$router.push('/admin')"
          class="border px-2 py-1 ml-2 rounded bg-white hover:bg-gray-100 transition dark:text-gray-900">관리자</button>
      </p>

      <div class="mt-4">
        <button v-if="!isPwEditing" @click="startPwEdit"
          class="bg-gray-300 px-3 py-2 rounded font-bold text-gray-600 hover:text-gray-900 hover:bg-gray-400 transition">
          비밀번호 변경
        </button>

        <div v-else class="flex flex-col items-center gap-3">
          <input v-model="currentPassword" type="password" placeholder="현재 비밀번호를 입력해주세요"
            class="border py-1 pl-2 rounded w-60 dark:text-gray-900">
          <input v-model="newPassword" type="password" placeholder="새 비밀번호를 입력해주세요"
            class="border py-1 pl-2 rounded w-60 dark:text-gray-900">
          <input v-model="confirmPassword" type="password" placeholder="새 비밀번호를 한 번 더 입력해주세요"
            class="border py-1 pl-2 rounded w-60 dark:text-gray-900">

          <button @click="savePassword"
            class="text-green-500 border py-2 rounded w-60 hover:bg-gray-100 font-semibold transition">저장</button>
          <button @click="cancelPwEdit"
            class="text-gray-500 border py-2 rounded w-60 hover:bg-gray-100 font-semibold transition">취소</button>
        </div>
      </div>

      <!-- 회원 탈퇴 -->
      <div class="mt-32 flex items-center justify-start">
        <button @click="withdraw" class="p-1 bg-red-500 text-white rounded hover:bg-red-600">회원탈퇴</button>
      </div>
    </div>
  </div>
</template>
