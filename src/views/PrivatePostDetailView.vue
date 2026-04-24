<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api/axios'
import CommentList from '@/components/CommentList.vue'
import { deletePost } from '@/api/post'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import hljs from 'highlight.js'
import CodeBlock from '@tiptap/extension-code-block'
import { TextStyle } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import { Underline } from '@tiptap/extension-underline'
import { TextAlign } from '@tiptap/extension-text-align'
import { FontFamily } from '@tiptap/extension-font-family'
import { Heading } from '@tiptap/extension-heading'
import '@/assets/editor.css'

hljs.configure({
  ignoreUnescapedHTML: true,
})

const CustomCodeBlock = CodeBlock.extend({
  addAttributes() {
    return {
      language: {
        default: 'javascript',
      },
    }
  },

  renderHTML({ node }) {
    return [
      'pre',
      {},
      [
        'code',
        {
          class: `language-${node.attrs.language}`,
        },
        0,
      ],
    ]
  },
})

const addCopyButtons = () => {
  setTimeout(() => {
    document.querySelectorAll('pre').forEach((block) => {
      if (block.querySelector('.code-header')) return

      const code = block.querySelector('code')

      // 헤더
      const header = document.createElement('div')
      header.className = 'code-header'

      // 복사 버튼
      const button = document.createElement('button')
      button.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75" />
</svg>`
      button.className = 'copy-btn'

      button.onclick = () => {
        const text = code?.innerText || ''
        navigator.clipboard.writeText(text)

        button.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
  <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>`

        setTimeout(() => {
          button.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75" />
</svg>`
        }, 1500)
      }

      header.appendChild(button)

      block.prepend(header)
    })
  }, 0)
}

const viewer = useEditor({
  editable: false,
  extensions: [
    StarterKit.configure({
      codeBlock: false,
      heading: false,
      underline: false
    }),
    Image,
    CustomCodeBlock,
    TextStyle,
    Color.configure({
      types: ['textStyle'],
    }),
    Underline,
    FontFamily,
    TextAlign.configure({
      types: ['heading', 'paragraph'],
    }),
    Heading.configure({
      levels: [1, 2, 3],
    }),
  ],
  content: ''
})

const formatDateTime = (dateStr) => {
  return dateStr.slice(0, 16).replaceAll('-', '.')
}

const route = useRoute()
const router = useRouter()

const remove = async () => {
  if (!confirm('삭제하시겠습니까?')) return
  try {
    await deletePost(route.params.id)
    router.push('/mypage?tab=private')
  }
  catch {
    alert('삭제할 수 없습니다')
  }
}

const post = ref(null)

const loadPost = async () => {
  try {
    const res = await axios.get(`/posts/${route.params.id}`)
    post.value = res.data

    if (viewer.value) {
      viewer.value.commands.setContent(res.data.content)

      addCopyButtons()

      setTimeout(() => {
        document.querySelectorAll('pre code').forEach((block) => {
          delete block.dataset.highlighted
          hljs.highlightElement(block)
        })
      }, 0)
    }
  }
  catch (e) {
    if (e.response?.status !== 401 && e.response?.status !== 403) {
      // console.error(e)
      alert('접근 권한이 없습니다')
      router.push('/mypage?tab=private')
    }
  }
}

const adjacent = ref({})

const loadAdjacent = async () => {
  const res = await axios.get(`/posts/${route.params.id}/adjacent/private`)
  adjacent.value = res.data
}

onMounted(() => {
  loadPost()
  loadAdjacent()
})

watch(() => route.params.id, () => {
  loadPost()
  loadAdjacent()
})
</script>

<template>
  <!-- 본문 -->
  <div v-if="post" class="p-2 text-gray-500 dark:text-gray-100">
    <!-- 제목 -->
    <h2 class="border-b border-gray-900 px-4 py-1 font-bold text-xl">{{ post.title }}</h2>

    <!-- 글 정보 -->
    <div
      class="flex items-center justify-between border-b border-gray-300 px-4 py-1 text-sm font-bold text-gray-400 bg-gray-50 dark:bg-gray-500 dark:text-black">

      <div class="flex items-center gap-4">
        <span>{{ post.writer }}</span>
        <span class="text-xs font-light">{{ formatDateTime(post.createdAt) }}</span>
      </div>

      <div class="flex items-center gap-4 text-xs">
        <span>조회 {{ post.viewCount }}</span>
        <span>댓글 {{ post.commentCount }}</span>
      </div>
    </div>

    <!-- 본문 -->
    <div class="viewer">
      <EditorContent v-if="viewer" :editor="viewer" />
    </div>

    <!-- 첨부파일 -->
    <div v-if="post.attachments && post.attachments.length" class="border-y py-4">
      <div class="font-semibold mb-2">첨부파일</div>

      <div v-for="file in post.attachments" :key="file.url"
        class="flex justify-between items-center border p-2 text-sm bg-gray-50 rounded mb-1 dark:bg-gray-500">

        <span class="text-blue-600 dark:text-blue-800">
          📎 {{ file.originalName }}
        </span>

        <a :href="file.url" target="_blank">
          다운로드
        </a>
      </div>
    </div>

    <!-- 수정, 삭제 -->
    <div class="flex items-center justify-end gap-2 border-b font-semibold py-2">
      <router-link :to="`/posts/edit/${route.params.id}?from=private`" class="border py-1 px-2 rounded">
        <button>수정</button>
      </router-link>
      <button @click="remove"
        class="border py-1 px-2 rounded hover:bg-gray-100 transition dark:hover:bg-gray-600">삭제</button>
    </div>

    <!-- 댓글 -->
    <CommentList :postId="post.id" :commentCount="post.commentCount" @refresh-post="loadPost" />
  </div>

  <div class="mt-6 border-t text-gray-500 dark:text-gray-100">
    <div class="flex items-center justify-between p-2">

      <button v-if="adjacent.prevId" @click="router.push(`/posts/private/${adjacent.prevId}?from=private`)"
        class="border border-gray-400 px-3 py-1 rounded bg-white hover:bg-gray-100 transition dark:text-black">이전글</button>
      <span v-else class="px-8 py-1"></span>

      <button @click="router.push('/mypage?tab=private')"
        class="border border-gray-400 px-4 py-1 rounded bg-white hover:bg-gray-100 transition dark:text-black">목록</button>

      <button v-if="adjacent.nextId" @click="router.push(`/posts/private/${adjacent.nextId}?from=private`)"
        class="border border-gray-400 px-3 py-1 rounded bg-white hover:bg-gray-100 transition dark:text-black">다음글</button>
      <span v-else class="px-8 py-1"></span>
    </div>

  </div>
</template>
