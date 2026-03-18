<script setup>
import { ref, watch } from 'vue'
import axios from '@/api/axios'
import CommentForm from './CommentForm.vue'

const formatDateTime = (dateStr) => {
  return dateStr.slice(0, 16).replaceAll('-', '.')
}

const loginUser = JSON.parse(localStorage.getItem('user') || 'null')
const loginUserId = loginUser?.id

const props = defineProps({
  comment: Object,
  postId: Number,
  activeReply: Number,
  activeEdit: Number
})

const emit = defineEmits(['refresh', 'openEdit', 'openReply'])

const handleReplyCreated = () => {
  emit('openReply', null)
  emit('refresh')
}

// 댓글 삭제
const deleteComment = async (commentId) => {
  if (!confirm('댓글을 삭제하시겠습니까?')) return
  try {
    await axios.delete(`/comments/${commentId}`)
    emit('refresh')
  }
  catch {
    alert('댓글 삭제에 실패했습니다.')
  }
}

// 댓글 수정
const editContent = ref('')

const saveEdit = async () => {
  await axios.put(`/comments/${props.comment.id}`, {
    content: editContent.value
  })
  emit('openEdit', null)
  emit('refresh')
}

watch(() => props.activeEdit, (id) => {
  if (id === props.comment.id) {
    editContent.value = props.comment.content
  }
})
</script>

<template>
  <div class="bg-red-50">
    <div :class="['border-t p-3 pb-2', comment.userId == loginUserId ? 'bg-blue-50' : '']">
      <div v-if="comment.deleted" class="text-gray-400 text-sm">삭제된 댓글입니다.</div>

      <div v-else>
        <div class="flex items-center justify-between text-sm pb-2">

          <div class="flex items-center gap-2 text-gray-600">
            <span v-if="comment.parentId">↳</span>
            <span>{{ comment.username }}</span>
          </div>

          <span class="text-gray-400 text-xs">{{ formatDateTime(comment.createdAt) }}</span>
        </div>

        <div v-if="activeEdit === comment.id">
          <textarea v-model="editContent" class="w-full border p-2 text-sm resize-none" rows="4"></textarea>

          <div class="flex items-center justify-end gap-2">
            <button @click="saveEdit"
              class="px-4 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600">저장</button>

            <button @click="$emit('openEdit', null)"
              class="border border-gray-300 px-4 py-1 text-sm bg-white-500 rounded hover:bg-gray-200">취소</button>
          </div>
        </div>
        <div v-else class="mt-1 whitespace-pre-line">
          <div v-if="comment.parentId" class="pl-4">{{ comment.content }}</div>
          <div v-else>{{ comment.content }}</div>
        </div>

        <div v-if="activeEdit !== comment.id" class="flex items-center justify-between text-xs text-gray-500 mt-3">
          <div>
            <button v-if="!comment.deleted && comment.parentId === null" @click="$emit('openReply', comment.id)">
              답글
            </button>
          </div>
          <div class="flex gap-3">
            <button v-if="!comment.deleted && comment.userId == loginUserId" @click="$emit('openEdit', comment.id)">
              수정
            </button>
            <button v-if="!comment.deleted && comment.userId == loginUserId" @click="deleteComment(comment.id)">
              삭제
            </button>
          </div>
        </div>
      </div>

      <CommentForm v-if="activeReply === comment.id && comment.parentId === null" :postId="postId"
        :parentId="comment.id" @created="handleReplyCreated" @cancel="$emit('openReply', null)" />

      <!-- 대댓글 -->
      <div v-if="comment.replies?.length" class="pl-6 border-l mt-2">
        <CommentItem v-for="child in comment.replies" :key="child.id" :comment="child" :postId="postId"
          :activeReply="activeReply" :activeEdit="activeEdit" @openReply="$emit('openReply', $event)"
          @openEdit="$emit('openEdit', $event)" @refresh="$emit('refresh')" />
      </div>
    </div>
  </div>
</template>
