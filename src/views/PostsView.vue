<script setup>
import { ref, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api/axios'
import PostItem from '@/components/PostItem.vue'
import PostHeader from '@/components/PostHeader.vue'

const route = useRoute()
const router = useRouter()

const posts = ref([])
const totalPages = ref(0)

const page = ref(Number(route.query.page) || 0)
const size = 10
const blockSize = 5;

const startPage = computed(() => {
  return Math.floor(page.value / blockSize) * blockSize
})

const endPage = computed(() => {
  return Math.min(startPage.value + blockSize, totalPages.value)
})

const visiblePages = computed(() => {
  return Array.from(
    { length: endPage.value - startPage.value },
    (_, i) => startPage.value + i
  )
})

const prevGroup = () => {
  changePage(startPage.value - 1)
}

const nextGroup = () => {
  changePage(endPage.value)
}

const keyword = ref(route.query.keyword || '')
const type = ref(route.query.type || 'all')

const loadPosts = async () => {
  const res = await axios.get('/posts', {
    params: {
      page: page.value,
      size: size,
      keyword: keyword.value,
      type: type.value
    }
  })
  posts.value = res.data.content
  totalPages.value = res.data.totalPages
}

const changePage = (p) => {
  router.push({
    query: {
      ...route.query,
      page: p,
      keyword: keyword.value,
      type: type.value
    }
  })
}

const search = () => {
  router.push({
    query: {
      ...route.query,
      page: 0,
      keyword: keyword.value,
      type: type.value
    }
  })
}

watch(() => route.query, () => {
  page.value = Number(route.query.page) || 0
  keyword.value = route.query.keyword || ''
  type.value = route.query.type || 'all'

  loadPosts()
}, { immediate: true })
</script>

<template>
  <div>

    <h1 class="p-4 text-4xl text-green-600 font-bold dark:text-green-700">전체보기</h1>

    <div v-if="posts.length > 0" class="mx-4">
      <!-- 게시판 헤더 -->
      <PostHeader />

      <!-- 글 목록 -->
      <PostItem v-for="post in posts" :key="post.id" :post="post" :keyword="keyword" :page="page" :from="'all'" />
    </div>

    <div v-else class="text-center p-8 text-xl text-gray-500">작성된 글이 없습니다.</div>

    <!-- 페이징 -->
    <div v-if="totalPages > 1" class="mt-4 text-center text-gray-500 dark:text-gray-100">
      <!-- << 버튼 -->
      <button v-if="startPage > 0" @click="prevGroup" class="px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-600">
        &lt;&lt;
      </button>

      <!-- 이전 버튼 -->
      <button v-if="page > 0" @click="changePage(page - 1)" class="px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-600">
        이전
      </button>

      <!-- 페이지 번호 -->
      <button v-for="p in visiblePages" :key="p" @click="changePage(p)" :class="[
        'px-2 py-1',
        page === p
          ? 'border-b border-red-600 text-red-600 font-bold cursor-default'
          : 'hover:bg-gray-100 cursor-pointer dark:hover:bg-gray-600'
      ]">
        {{ p + 1 }}
      </button>

      <!-- 다음 버튼 -->
      <button v-if="page + 1 < totalPages" @click="changePage(page + 1)"
        class="px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-600">
        다음
      </button>

      <!-- >> 버튼 -->
      <button v-if="endPage < totalPages" @click="nextGroup" class="px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-600">
        &gt;&gt;
      </button>
    </div>

    <!-- 글쓰기 버튼 -->
    <div class="flex items-center justify-end p-4">
      <router-link to="/posts/write" class="border px-2 py-1 rounded">
        <button>글쓰기</button>
      </router-link>
    </div>

    <!-- 검색 -->
    <div class="flex items-center justify-center gap-1 mt-4 text-gray-500 dark:text-gray-100">
      <select v-model="type" class="border px-4 py-2 rounded focus:outline-none dark:bg-gray-800 cursor-pointer">
        <option value="all">전체</option>
        <option value="title">제목</option>
        <option value="content">내용</option>
      </select>
      <div class="border rounded">
        <input v-model="keyword" placeholder="검색어를 입력해주세요" @keyup.enter="search"
          class="px-3 py-2 rounded-l focus:outline-none w-80 dark:text-black">
        <button @click="search"
          class="border-l px-3 py-2 bg-white hover:bg-gray-100 transition dark:bg-gray-800 dark:hover:bg-gray-600">검색</button>
      </div>
    </div>
  </div>
</template>
