<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api/axios'
import CommentList from '@/components/CommentList.vue'
import { deletePost } from '@/api/post'
import { likePost } from '@/api/post'
import '@vueup/vue-quill/dist/vue-quill.snow.css'

const formatDateTime = (dateStr) => {
  return dateStr.slice(0, 16).replaceAll('-', '.')
}

const liked = ref(false)

const like = async () => {
  if (liked.value) {
    alert('추천은 한 번만 할 수 있습니다.')
    return
  }
  try {
    await likePost(route.params.id)
    post.value.likeCount++
    liked.value = true

    alert('추천되었습니다')
  }
  catch (e) {
    alert(e.response?.data?.message || '오류가 발생했습니다')
  }
}

const route = useRoute()
const router = useRouter()

const remove = async () => {
  if (!confirm('삭제하시겠습니까?')) return
  try {
    await deletePost(route.params.id)
    router.push('/')
  }
  catch {
    alert('작성자만 삭제할 수 있습니다.')
  }
}

const post = ref(null)

const loadPost = async () => {
  try {
    const res = await axios.get(`/posts/${route.params.id}`)
    post.value = res.data
    liked.value = res.data.liked
  }
  catch (e) {
    if (e.response?.status !== 401 && e.response?.status !== 403) {
      console.error(e)
    }
  }
}

onMounted(loadPost)
</script>

<template>
  <div v-if="post" class="p-2">
    <h2 class="border-b border-gray-900 px-4 py-1 font-bold text-xl">{{ post.title }}</h2>
    <div
      class="flex items-center justify-between border-b border-gray-300 px-4 py-1 text-sm font-bold text-gray-400 bg-gray-50">

      <div class="flex items-center gap-4">
        <span>{{ post.writer }}</span>
        <span class="text-xs font-light">{{ formatDateTime(post.createdAt) }}</span>
      </div>

      <div class="flex items-center gap-4 text-xs">
        <span>조회 {{ post.viewCount }}</span>
        <span>추천 {{ post.likeCount }}</span>
        <span>댓글 {{ post.commentCount }}</span>
      </div>
    </div>

    <div class="ql-editor rounded p-4 bg-white" v-html="post.content"></div>

    <div class="flex items-center justify-center gap-2 border-b p-10">
      <button @click="like" class="border rounded p-2 bg-gray-50 hover:bg-gray-100 font-bold text-blue-500">⭐추천</button>
      <span class="text-lg font-bold text-blue-500">{{ post.likeCount }}</span>
    </div>
    <div v-if="post.author" class="flex items-center justify-end gap-2 border-b font-semibold py-2">
      <router-link :to="`/posts/edit/${route.params.id}`" class="border py-1 px-2 rounded">
        <button>수정</button>
      </router-link>
      <button @click="remove" class="border py-1 px-2 rounded hover:bg-gray-100">삭제</button>
    </div>

    <CommentList :postId="post.id" :commentCount="post.commentCount" @refresh-post="loadPost" />
  </div>
</template>

<style>
.ql-editor {
  line-height: 1.6;
}

.ql-editor h1 {
  font-size: 2em;
  font-weight: bold;
}

.ql-editor h2 {
  font-size: 1.5em;
  font-weight: bold;
}

.ql-editor h3 {
  font-size: 1.25em;
  font-weight: bold;
}
</style>
