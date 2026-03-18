<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { createPost } from '@/api/post';
import { QuillEditor } from '@vueup/vue-quill';
import '@vueup/vue-quill/dist/vue-quill.snow.css'

const router = useRouter()

const title = ref('')
const content = ref('')

const submit = async () => {
  if (!title.value) {
    alert('제목을 입력해주세요')
    return
  }
  if (content.value.replace(/<[^>]*>/g, '').trim().length === 0) {
    alert('내용을 입력해주세요')
    return
  }

  await createPost({
    title: title.value,
    content: content.value
  })
  router.push('/')
}
</script>

<template>
  <div class="flex flex-col items-center gap-3">
    <h2 class="text-3xl font-bold py-3">게시글 작성</h2>

    <input v-model="title" placeholder="제목을 입력해주세요" class="border px-3 py-2 rounded w-[700px] focus:outline-gray-300">

    <div class="w-[700px]">
      <QuillEditor v-model:content="content" contentType="html" theme="snow" />
    </div>

    <button @click="submit" class="border px-4 py-3 rounded w-[700px] hover:bg-gray-100 font-semibold">작성</button>
  </div>
</template>

<style>
.ql-container {
  height: 350px;
}

.ql-editor {
  overflow-y: auto;
}
</style>
