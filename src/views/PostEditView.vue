<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getPost, updatePost } from '@/api/post';
import { QuillEditor } from '@vueup/vue-quill';
import '@vueup/vue-quill/dist/vue-quill.snow.css'

const route = useRoute()
const router = useRouter()

const title = ref('')
const content = ref('')

onMounted(async () => {
  const res = await getPost(route.params.id)

  title.value = res.data.title
  content.value = res.data.content
})

const submit = async () => {
  if (!title.value) {
    alert('제목을 입력해주세요')
    return
  }

  if (content.value.replace(/<[^>]*>/g, '').trim().length === 0) {
    alert('내용을 입력해주세요')
    return
  }

  await updatePost(route.params.id, {
    title: title.value,
    content: content.value
  })
  router.push(`/posts/${route.params.id}`)
}
</script>

<template>
  <div class="flex flex-col items-center gap-3">
    <h2 class="text-3xl font-bold py-3">게시글 수정</h2>

    <input v-model="title" class="border px-3 py-2 rounded w-[700px] focus:outline-gray-300" />

    <div class="w-[700px]">
      <QuillEditor v-model:content="content" contentType="html" theme="snow" />
    </div>

    <button @click="submit" class="border px-4 py-3 rounded w-[700px] hover:bg-gray-100 font-semibold">수정</button>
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
