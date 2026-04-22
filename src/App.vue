<script setup>
import { RouterView } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue';
import AppFooter from '@/components/AppFooter.vue';
</script>

<template>
  <div
    class="border my-8 shadow-2xl bg-white dark:bg-gray-900 rounded font-cookierun dark:border-gray-700 dark:text-gray-100">
    <AppHeader />
    <main>
      <RouterView />
    </main>
    <AppFooter />
  </div>
</template>

<style>
body {
  min-height: 100vh;
  background-image: url('/light_background.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
}

/* 다크모드 */
.dark body {
  background-image: url('/dark_background.jpg');
}
</style>
