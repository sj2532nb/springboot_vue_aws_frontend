<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import axios from '@/api/axios';
import { useRouter } from 'vue-router';
import { formatDateFull } from '@/utils/format';

const router = useRouter()

const goDetail = (post) => {
  if (post.isPrivate) {
    router.push(`/posts/private/${post.id}?from=private`)
  } else {
    router.push(`/posts/${post.id}`)
  }
}

const myPosts = ref([])
const page = ref(0)
const totalPages = ref(0)
const size = 5
const totalElements = ref(0)
const pageGroupSize = 5

const currentGroup = computed(() => Math.floor(page.value / pageGroupSize))

const startPage = computed(() => currentGroup.value * pageGroupSize)

const endPage = computed(() => {
  return Math.min(startPage.value + pageGroupSize, totalPages.value)
})

const visiblePages = computed(() => {
  return Array.from(
    { length: endPage.value - startPage.value },
    (_, i) => startPage.value + i
  )
})

const prevGroup = () => {
  page.value = startPage.value - 1
}

const nextGroup = () => {
  page.value = endPage.value
}

const fetchMyPosts = async () => {
  const res = await axios.get('/posts/me', {
    params: {
      page: page.value,
      size
    }
  })
  myPosts.value = res.data.content
  totalPages.value = res.data.totalPages
  totalElements.value = res.data.totalElements
}

onMounted(fetchMyPosts)
watch(page, fetchMyPosts)
</script>

<template>
  <div class="py-8">
    <!-- 게시판 헤더 -->
    <div
      class="grid grid-cols-[50px_1fr_100px_50px_40px] border-t-4 border-b-2 border-gray-600 p-2 bg-gray-100 font-bold dark:bg-gray-300 dark:text-gray-900">
      <span class="text-center">번호</span>
      <span class="text-center">제목</span>
      <span class="text-center">작성일</span>
      <span class="text-center">조회</span>
      <span class="text-center">추천</span>
    </div>

    <!-- 작성한 글 목록 -->
    <div v-if="myPosts.length > 0">
      <div v-for="(post, index) in myPosts" :key="post.id"
        class="grid grid-cols-[50px_1fr_100px_50px_40px] items-center border-b p-2 hover:bg-blue-50 transition text-gray-700 dark:bg-gray-900 dark:hover:bg-blue-800 dark:text-gray-100">
        <span class="text-center">{{ totalElements - (page * size + index) }}</span>

        <div class="px-4 flex items-center gap-1">
          <span v-if="post.likeCount >= 10">⭐</span>
          <span @click="goDetail(post)" class="truncate max-w-[400px] cursor-pointer hover:underline">{{ post.title
            }}</span>
          <span v-if="post.commentCount > 0" class="text-sm text-gray-400">[{{ post.commentCount }}]</span>
        </div>

        <span class="text-center text-gray-400">{{ formatDateFull(post.createdAt) }}</span>
        <span class="text-center text-gray-400">{{ post.viewCount }}</span>
        <span class="text-center text-gray-400">{{ post.likeCount }}</span>
      </div>
    </div>

    <div v-else class="text-center p-8 text-xl">작성한 글이 없습니다.</div>

    <!-- 페이징 -->
    <div class="mt-4 text-center flex justify-center items-center">
      <!-- << 버튼 -->
      <button v-if="startPage > 0" @click="prevGroup" class="px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-600">
        &lt;&lt;
      </button>

      <!-- 이전 버튼 -->
      <button v-if="page > 0" @click="page--" class="px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-600">
        이전
      </button>

      <!-- 페이지 번호 -->
      <button v-for="p in visiblePages" :key="p" @click="page = p" :class="[
        'px-2 py-1',
        page === p
          ? 'border-b border-red-600 text-red-600 font-bold cursor-default'
          : 'hover:bg-gray-100 cursor-pointer dark:hover:bg-gray-600'
      ]">
        {{ p + 1 }}
      </button>

      <!-- 다음 버튼 -->
      <button v-if="page + 1 < totalPages" @click="page++" class="px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-600">
        다음
      </button>

      <!-- >> 버튼 -->
      <button v-if="endPage < totalPages" @click="nextGroup" class="px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-600">
        &gt;&gt;
      </button>
    </div>
  </div>
</template>
