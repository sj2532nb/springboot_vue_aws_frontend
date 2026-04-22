<script setup>
import { ref, onMounted } from 'vue'

const isDark = ref(false)

onMounted(() => {
  const saved = localStorage.getItem('theme')
  isDark.value = saved === 'dark'

  if (isDark.value) {
    document.documentElement.classList.add('dark')
  }
})

const toggleDark = () => {
  const html = document.documentElement

  isDark.value = !isDark.value

  if (isDark.value) {
    html.classList.add('dark')
    localStorage.setItem('theme', 'dark')
  } else {
    html.classList.remove('dark')
    localStorage.setItem('theme', 'light')
  }
}
</script>

<template>
  <footer class="mt-8 pb-24 pt-8 pl-4 bg-green-100 flex items-center justify-between">
    <div class="flex items-center gap-2">
      <button @click="$router.push('/')"
        class="border px-2 py-1 rounded bg-white hover:bg-gray-100 transition text-gray-500 dark:text-black">전체글</button>
      <router-link to="/posts/hot" class="border px-2 py-1 rounded">인기글</router-link>
    </div>
    <button @click="toggleDark" class="mr-4">
      {{ isDark ? '☀️' : '🌙' }}
    </button>
  </footer>
</template>
