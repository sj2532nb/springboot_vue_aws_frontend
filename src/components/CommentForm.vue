<script setup>
import { ref } from 'vue'
import axios from '@/api/axios'

const props = defineProps({
  postId: Number,
  parentId: Number,
})

const emit = defineEmits(['created', 'cancel'])
const content = ref('')

const submit = async () => {
  if (!content.value.trim()) {
    alert('댓글을 입력해주세요')
    return
  }
  try {
    await axios.post(`/comments/${props.postId}`, {
      content: content.value,
      parentId: props.parentId || null,
    })
    content.value = ''
    emit('created')
  } catch (error) {
    if (error.response?.status === 403) {
      alert('로그인 해주세요')
    } else {
      alert('댓글 작성 실패')
    }
  }
}
</script>

<template>
  <div class="mt-4">

    <textarea v-model="content" :placeholder="parentId ? '답글을 작성해주세요' : '댓글을 작성해주세요'"
      class="w-full border p-2 text-sm resize-none focus:outline-none dark:text-black" rows="4"></textarea>

    <div class="flex items-center justify-end gap-2">
      <button @click="submit"
        class="px-4 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition">등록</button>

      <button v-if="parentId" @click="$emit('cancel')"
        class="border border-gray-300 px-4 py-1 text-sm bg-white-500 rounded hover:bg-gray-200 transition dark:text-black dark:bg-gray-400 dark:hover:bg-gray-300">취소</button>
    </div>
  </div>
</template>
