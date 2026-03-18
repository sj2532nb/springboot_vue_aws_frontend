<script setup>
import { ref, onMounted, watch, computed } from 'vue'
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
      page: p,
      keyword: keyword.value,
      type: type.value
    }
  })
}

const search = () => {
  router.push({
    query: {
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
})

onMounted(loadPosts)
</script>

<template>
  <div>

    <h1 class="p-4 text-3xl text-green-600 font-bold">전체보기</h1>

    <div class="mx-4">
      <!-- 게시판 헤더 -->
      <PostHeader />

      <!-- 글 목록 -->
      <PostItem v-for="post in posts" :key="post.id" :post="post" :keyword="keyword" />
    </div>

    <!-- 페이지 버튼 -->
    <div v-if="totalPages > 1" class="mt-4 text-center">
      <button class="mx-1 px-2 py-1 hover:bg-gray-100" v-if="startPage > 0"
        @click="changePage(startPage - 1)">이전</button>

      <button v-for="p in endPage - startPage" :key="p" @click="changePage(startPage + p - 1)"
        :disabled="page === startPage + p - 1"
        :class="['mx-1 px-2 py-1', page === startPage + p - 1 ? 'border-b border-red-600 text-red-600 font-bold cursor-default' : 'hover:bg-gray-100 cursor-pointer']">{{
          startPage + p
        }}</button>

      <button class="mx-1 px-2 py-1 hover:bg-gray-100" v-if="endPage < totalPages"
        @click="changePage(endPage)">다음</button>
    </div>

    <!-- 글쓰기 버튼 -->
    <div class="flex items-center justify-between p-4">
      <div class="flex items-center gap-2">
        <button @click="$router.push('/')" class="border px-2 py-1 rounded bg-white hover:bg-gray-50">전체글</button>
        <router-link to="/posts/hot" class="border px-2 py-1 rounded">인기글</router-link>
      </div>
      <router-link to="/posts/write" class="border px-2 py-1 rounded">
        <button>글쓰기</button>
      </router-link>
    </div>

    <!-- 검색 -->
    <div class="flex items-center justify-center gap-1 mt-4">
      <select v-model="type" class="border px-4 py-2 rounded focus:outline-none">
        <option value="all">전체</option>
        <option value="title">제목</option>
        <option value="content">내용</option>
      </select>
      <div class="border rounded">
        <input v-model="keyword" placeholder="검색어를 입력해주세요" @keyup.enter="search"
          class="px-3 py-2 rounded focus:outline-none w-80">
        <button @click="search" class="border-l px-3 py-2 hover:bg-gray-50">검색</button>
      </div>
    </div>
  </div>
</template>
