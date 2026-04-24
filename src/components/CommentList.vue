<script setup>
import { ref, onMounted, watch } from 'vue'
import axios from '@/api/axios'
import { useRoute, useRouter } from 'vue-router'
import CommentItem from './CommentItem.vue'
import CommentForm from './CommentForm.vue'

const props = defineProps({
  postId: Number,
  commentCount: Number
})

const route = useRoute()
const router = useRouter()

const goToList = () => {
  const from = route.query.from
  const currentPage = Number(route.query.page) || 0
  if (from === 'private') {
    router.push({ path: '/mypage', query: { tab: 'private' } })
  } else if (from === 'hot') {
    router.push({ path: '/posts/hot', query: { page: currentPage } })
  } else {
    router.push({ path: '/', query: { page: currentPage } })
  }
}

const activeReply = ref(null)
const activeEdit = ref(null)

const openReply = (id) => {
  activeEdit.value = null
  activeReply.value = activeReply.value === id ? null : id
}

const openEdit = (id) => {
  activeReply.value = null
  activeEdit.value = activeEdit.value === id ? null : id
}

const emit = defineEmits(['refresh-post'])

const comments = ref([])
const page = ref(0)
const totalPages = ref(0)
const size = 10

const isLogin = () => !!localStorage.getItem('accessToken')

const loadComments = async () => {
  const res = await axios.get(`/comments/post/${props.postId}`, {
    params: {
      page: page.value,
      size: size
    }
  })
  comments.value = res.data.content
  totalPages.value = res.data.totalPages
}

const changePage = (p) => {
  page.value = p
  loadComments()
}

const refresh = () => {
  loadComments()
  emit('refresh-post')
}

onMounted(loadComments)

watch(() => props.postId, () => {
  page.value = 0
  loadComments()
})
</script>

<template>
  <div>
    <div class="flex items-center justify-between border-b p-2 mb-4">
      <h3 class="flex items-center gap-1 font-semibold">댓글<span class="font-light">[{{ commentCount }}]</span></h3>
      <button @click="goToList"
        class="border border-gray-400 px-4 py-1 rounded bg-white hover:bg-gray-100 transition dark:text-black">목록</button>
    </div>

    <!-- 댓글 목록 -->
    <div v-if="comments.length === 0" class="border p-4 bg-gray-50 mb-4 dark:text-black dark:bg-gray-500">댓글이 없습니다.
    </div>

    <CommentItem v-for="comment in comments" :key="comment.id" :comment="comment" :postId="postId"
      :activeReply="activeReply" :activeEdit="activeEdit" @openReply="openReply" @openEdit="openEdit"
      @refresh="refresh" />

    <!-- 페이지 -->
    <div v-if="totalPages > 1" class="mt-4 text-center">
      <button v-for="p in totalPages" :key="p" @click="changePage(p - 1)" :disabled="page === p - 1"
        :class="['mx-1 px-2 py-1', page === p - 1 ? 'border-b border-red-600 text-red-600 font-bold cursor-default' : 'hover:bg-gray-100 cursor-pointer dark:hover:bg-gray-600']">
        {{ p }}</button>
    </div>

    <!-- 댓글 작성 -->
    <div v-if="!isLogin()" class="border mt-4 p-4 bg-gray-50">로그인 후 댓글을 작성해주세요.</div>
    <CommentForm v-else :postId="postId" :parentId="null" @created="refresh" />
  </div>
</template>
