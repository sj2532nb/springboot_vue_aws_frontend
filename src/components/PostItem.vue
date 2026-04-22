<script setup>
import { useRouter } from 'vue-router'
import { formatDate } from '@/utils/format';
import { computed } from 'vue';

const router = useRouter()

const props = defineProps({
  post: Object,
  keyword: String,  // 검색어 전달받기
  page: Number,
  from: String
})

const goDetail = () => {
  router.push({
    path: `/posts/${props.post.id}`,
    query: {
      from: props.from,
      page: props.page
    }
  })
}

// 제목 highlight 처리
const highlightedTitle = computed(() => {
  if (!props.keyword) return props.post.title
  const regex = new RegExp(`(${props.keyword.split(' ').join('|')})`, 'gi')
  return props.post.title.replace(regex, '<span class="text-red-500">$1</span>')
})
</script>

<template>
  <div :class="[
    'grid grid-cols-[40px_1fr_120px_60px_50px_40px] items-center border-b p-2 hover:bg-blue-50 transition text-sm bg-white text-gray-700 dark:bg-gray-900 dark:hover:bg-blue-800 dark:text-gray-100',
    post.author ? 'bg-yellow-100 dark:bg-yellow-900' : ''
  ]">
    <span class="text-center">{{ post.id }}</span>

    <div class="px-4 flex items-center gap-1">
      <span v-if="post.likeCount >= 10">⭐</span>
      <span @click="goDetail" class="truncate max-w-[400px] cursor-pointer hover:underline"
        v-html="highlightedTitle"></span>
      <span v-if="post.commentCount > 0" class="text-sm text-gray-400">[{{ post.commentCount }}]</span>
    </div>

    <span class="text-center text-gray-400 truncate">{{ post.authorNickname }}</span>
    <span class="text-center text-gray-400">{{ formatDate(post.createdAt) }}</span>
    <span class="text-center text-gray-400">{{ post.viewCount }}</span>
    <span class="text-center text-gray-400">{{ post.likeCount }}</span>
  </div>
</template>
