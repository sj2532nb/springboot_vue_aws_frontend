<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getPost, updatePost } from '@/api/post';
import { EditorContent, useEditor } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import axios from '@/api/axios';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { createLowlight } from 'lowlight';
import javascript from 'highlight.js/lib/languages/javascript'
import java from 'highlight.js/lib/languages/java'
import { TextStyle } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import { Underline } from '@tiptap/extension-underline'
import { TextAlign } from '@tiptap/extension-text-align'
import { FontFamily } from '@tiptap/extension-font-family'
import { Heading } from '@tiptap/extension-heading'
import '@/assets/editor.css'

const lowlight = createLowlight()

lowlight.register('javascript', javascript)
lowlight.register('java', java)

const route = useRoute()
const router = useRouter()

const title = ref('')

const uploadToS3 = async (file) => {
  try {
    const formData = new FormData()
    formData.append('file', file)

    const res = await axios.post('/s3/upload', formData)
    return res.data.url
  } catch (e) {
    console.error(e)
    alert('파일 업로드 실패')
    return null
  }
}

const editor = useEditor({
  extensions: [
    StarterKit.configure({
      codeBlock: false,  // 기본 코드블록 끄기
      heading: false,
      underline: false
    }),
    Image,
    CodeBlockLowlight.configure({
      lowlight
    }),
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
  content: '',

  editorProps: {
    handleDrop: async (view, event) => {
      const files = event.dataTransfer?.files
      if (!files || files.length === 0) return false

      for (const file of files) {
        if (!file.type.startsWith('image/')) continue
        if (file.size > 5 * 1024 * 1024) {
          alert('5MB 이하만 업로드 가능합니다')
          continue
        }

        const url = await uploadToS3(file)
        if (!url) continue

        editor.value.chain().focus().setImage({ src: url }).run()
      }
      return true
    }
  }
})

const addCodeBlock = () => {
  editor.value.chain().focus().toggleCodeBlock().run()
}


// 이미지 업로드
const fileInput = ref(null)

const addImage = () => {
  fileInput.value.click()
}

const handleImageUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    alert('이미지 파일만 업로드 가능합니다')
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    alert('5MB 이하만 업로드 가능합니다')
    return
  }

  const url = await uploadToS3(file)
  if (!url) return

  editor.value.chain().focus().setImage({ src: url }).run()

  event.target.value = ''
}

// 첨부파일 업로드
const fileUrls = ref([])
const fileNames = ref([])
const fileInputFiles = ref(null)

const addFile = () => {
  fileInputFiles.value.click()
}

const handleFileUpload = async (event) => {
  const files = event.target.files
  if (!files) return

  for (const file of files) {

    if (file.size > 10 * 1024 * 1024) {
      alert('10MB 이하만 업로드 가능합니다')
      return
    }

    try {
      const url = await uploadToS3(file)
      if (!url) continue

      fileUrls.value.push(url)
      fileNames.value.push(file.name)
    } catch (e) {
      console.error(e)
      alert('파일 업로드 실패')
    }
  }
  event.target.value = ''
}

const removeFile = (index) => {
  fileUrls.value.splice(index, 1)
  fileNames.value.splice(index, 1)
}

onMounted(async () => {
  const res = await getPost(route.params.id)

  title.value = res.data.title

  if (editor.value) {
    editor.value.commands.setContent(res.data.content)
  }

  // 기존 첨부파일 세팅
  if (res.data.attachments) {
    fileUrls.value = res.data.attachments.map(f => f.url)
    fileNames.value = res.data.attachments.map(f => f.originalName)
  }
})



const submit = async () => {

  if (!editor.value) return

  const html = editor.value.getHTML()

  if (!title.value) {
    alert('제목을 입력해주세요')
    return
  }

  if (html.replace(/<[^>]*>/g, '').trim().length === 0) {
    alert('내용을 입력해주세요')
    return
  }

  if (!confirm('수정하시겠습니까?')) return

  try {
    await updatePost(route.params.id, {
      title: title.value,
      content: html,
      fileUrls: fileUrls.value,
      fileNames: fileNames.value
    })
    const from = route.query.from
    if (from === 'private') {
      router.push(`/posts/private/${route.params.id}`)
    } else {
      router.push(`/posts/${route.params.id}`)
    }
  } catch {
    alert('수정할 수 없습니다')
  }
}
</script>

<template>
  <div class="flex flex-col items-center gap-3 text-gray-500 dark:text-gray-100">
    <h2 class="text-3xl font-bold py-3"><!-- 게시글 수정 --></h2>

    <input v-model="title" placeholder="제목을 입력해주세요"
      class="border px-3 py-2 rounded w-[700px] focus:outline-gray-300 dark:bg-gray-900">

    <!-- 툴바 -->
    <div class="w-[700px] px-2">
      <div class="flex items-center justify-start gap-2 mb-2">
        <!-- 글씨체 -->
        <button @click="editor.chain().focus().setFontFamily('Arial').run()"
          :class="['px-2', editor?.isActive('textStyle', { fontFamily: 'Arial' }) ? 'font-bold text-blue-500' : 'hover:bg-gray-200 dark:hover:bg-gray-600']">Arial</button>
        <button @click="editor.chain().focus().setFontFamily('Courier New').run()"
          :class="['px-2', editor?.isActive('textStyle', { fontFamily: 'Courier New' }) ? 'font-bold text-blue-500' : 'hover:bg-gray-200 dark:hover:bg-gray-600']">코드체</button>
        <!-- 글씨 크기 -->
        <button @click="editor.chain().focus().toggleHeading({ level: 1 }).run()"
          :class="['px-2', editor?.isActive('heading', { level: 1 }) ? 'font-bold text-blue-500' : 'hover:bg-gray-200 dark:hover:bg-gray-600']">H1</button>
        <button @click="editor.chain().focus().toggleHeading({ level: 2 }).run()"
          :class="['px-2', editor?.isActive('heading', { level: 2 }) ? 'font-bold text-blue-500' : 'hover:bg-gray-200 dark:hover:bg-gray-600']">H2</button>
        <button @click="editor.chain().focus().setParagraph().run()"
          :class="['px-2', editor?.isActive('paragraph') ? 'font-bold text-blue-500' : 'hover:bg-gray-200 dark:hover:bg-gray-600']">P</button>
        <!-- 글씨 굵기 -->
        <button @click="editor?.chain().focus().toggleBold().run()"
          :class="['px-2', editor?.isActive('bold') ? 'font-bold text-blue-500' : 'hover:bg-gray-200 dark:hover:bg-gray-600']">B</button>
        <!-- Italic -->
        <button @click="editor?.chain().focus().toggleItalic().run()"
          :class="['px-2', editor?.isActive('italic') ? 'font-bold text-blue-500' : 'hover:bg-gray-200 dark:hover:bg-gray-600']">I</button>
        <!-- 밑줄 -->
        <button @click="editor.chain().focus().toggleUnderline().run()"
          :class="['px-2', editor?.isActive('underline') ? 'font-bold text-blue-500' : 'hover:bg-gray-200 dark:hover:bg-gray-600']">U</button>
        <!-- 취소선 -->
        <button @click="editor.chain().focus().toggleStrike().run()"
          :class="['px-2', editor?.isActive('strike') ? 'font-bold text-blue-500' : 'hover:bg-gray-200 dark:hover:bg-gray-600']">S</button>
        <!-- 글씨 색 -->
        <input type="color" @input="e => editor.chain().focus().setColor(e.target.value).run()"
          class="hover:bg-gray-200 cursor-pointer dark:hover:bg-gray-600" />
        <!-- 리스트 -->
        <button @click="editor?.chain().focus().toggleBulletList().run()"
          :class="['px-2', editor?.isActive('bulletList') ? 'font-bold text-blue-500' : 'hover:bg-gray-200 dark:hover:bg-gray-600']">•
          리스트</button>
        <button @click="editor.chain().focus().toggleOrderedList().run()"
          :class="['px-2', editor?.isActive('orderedList') ? 'font-bold text-blue-500' : 'hover:bg-gray-200 dark:hover:bg-gray-600']">1.
          리스트</button>
        <!-- 이미지 -->
        <button @click="addImage" class="px-2 hover:bg-gray-200 dark:hover:bg-gray-600">이미지</button>
      </div>

      <div class="w-[700px] flex items-center justify-start gap-2 mb-2">
        <!-- 정렬 -->
        <button @click="editor.chain().focus().setTextAlign('left').run()"
          :class="['px-2', editor?.isActive({ textAlign: 'left' }) ? 'font-bold text-blue-500' : 'hover:bg-gray-200 dark:hover:bg-gray-600']">왼쪽
          정렬</button>
        <button @click="editor.chain().focus().setTextAlign('center').run()"
          :class="['px-2', editor?.isActive({ textAlign: 'center' }) ? 'font-bold text-blue-500' : 'hover:bg-gray-200 dark:hover:bg-gray-600']">가운데
          정렬</button>
        <button @click="editor.chain().focus().setTextAlign('right').run()"
          :class="['px-2', editor?.isActive({ textAlign: 'right' }) ? 'font-bold text-blue-500' : 'hover:bg-gray-200 dark:hover:bg-gray-600']">오른쪽
          정렬</button>
        <!-- 코드 -->
        <button @click="addCodeBlock" class="px-2 hover:bg-gray-200 dark:hover:bg-gray-600">코드</button>
      </div>
    </div>

    <!-- 숨겨진 input -->
    <input type="file" ref="fileInput" style="display: none;" accept="image/*" @change="handleImageUpload">

    <!-- TipTap -->
    <div class="editor w-[700px] border rounded">
      <EditorContent v-if="editor" :editor="editor" />
    </div>

    <!-- 첨부파일 -->
    <div class="w-[700px] mt-4">
      <div class="flex justify-between items-center mb-2">
        <span class="font-semibold">첨부파일</span>
        <button @click="addFile" class="border px-2 py-1 rounded hover:bg-gray-100 transition dark:hover:bg-gray-600">파일
          추가</button>
      </div>

      <!-- 숨겨진 input -->
      <input type="file" ref="fileInputFiles" style="display:none" multiple @change="handleFileUpload">

      <!-- 파일 목록 -->
      <div v-if="fileNames.length">
        <div v-for="(name, index) in fileNames" :key="index" class="flex justify-between border p-2 text-sm">
          <span>{{ name }}</span>
          <button @click="removeFile(index)" class="text-red-500 hover:text-red-600">삭제</button>
        </div>
      </div>
    </div>

    <div class="flex items-center py-3">
      <button @click="submit"
        class="border px-4 py-3 rounded w-[350px] hover:bg-gray-100 font-semibold transition dark:hover:bg-gray-600">수정</button>
      <button @click="router.back()"
        class="border px-4 py-3 rounded w-[350px] hover:bg-gray-100 font-semibold transition dark:hover:bg-gray-600">취소</button>
    </div>
  </div>
</template>
