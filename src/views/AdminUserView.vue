<script setup>
import { ref, onMounted } from 'vue';
import axios from '@/api/axios';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore()

const users = ref([])
const page = ref(0)
const totalPages = ref(0)
const size = 10
const sort = ref('id,desc')

const fetchUsers = async () => {
  const res = await axios.get('/admin/users', {
    params: {
      page: page.value,
      size,
      sort: sort.value
    }
  })
  users.value = res.data.content
  totalPages.value = res.data.totalPages
}

const removeUser = async (userId) => {
  if (!confirm('정말 해당 회원을 탈퇴하시겠습니까?')) return

  try {
    await axios.delete(`/admin/users/${userId}`)
    alert('탈퇴 되었습니다')
    fetchUsers()
  }
  catch (e) {
    alert(e.response?.data?.message || '탈퇴 실패')
  }
}

const nextPage = () => {
  if (page.value < totalPages.value - 1) {
    page.value++
    fetchUsers()
  }
}

const prevPage = () => {
  if (page.value > 0) {
    page.value--
    fetchUsers()
  }
}

onMounted(fetchUsers)
</script>

<template>
  <div class="max-w-4xl mx-auto p-4 text-gray-500">
    <h2 class="text-xl font-bold mb-4">👑 관리자 - 유저 목록</h2>

    <!-- 유저 테이블 -->
    <table class="w-full border">
      <thead class="bg-gray-100 dark:bg-gray-300 dark:text-gray-900">
        <tr>
          <th class="p-2 border">ID</th>
          <th class="p-2 border">이메일</th>
          <th class="p-2 border">닉네임</th>
          <th class="p-2 border">가입일</th>
          <th class="p-2 border">권한</th>
          <th class="p-2 border">관리</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="user in users" :key="user.id" class="text-center">
          <td class="p-2 border">{{ user.id }}</td>
          <td class="p-2 border">{{ user.email }}</td>
          <td class="p-2 border">{{ user.nickname }}</td>
          <td class="p-2 border">{{ user.createdAt }}</td>
          <td class="p-2 border"><span :class="user.role === 'ADMIN' ? 'text-red-500 font-bold' : ''">{{ user.role
          }}</span>
          </td>
          <td class="p-2 border"><button v-if="user.id !== authStore.user?.id" @click="removeUser(user.id)"
              class="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600">탈퇴</button>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- 페이징 -->
    <div class="flex justify-center items-center gap-4 mt-4">
      <button @click="prevPage"
        class="border px-3 py-1 rounded hover:bg-gray-200 transition dark:hover:bg-gray-600">이전</button>
      <span>{{ page + 1 }} / {{ totalPages }}</span>
      <button @click="nextPage"
        class="border px-3 py-1 rounded hover:bg-gray-200 transition dark:hover:bg-gray-600">다음</button>
    </div>
  </div>
</template>
