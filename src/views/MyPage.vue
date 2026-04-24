<script setup>
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import MyInfo from '@/components/MyInfo.vue';
import MyPosts from '@/components/MyPosts.vue';
import MyComments from '@/components/MyComments.vue';
import PrivatePosts from '@/components/PrivatePosts.vue';

const route = useRoute()
const selectedTab = ref(route.query.tab || 'info');
</script>

<template>
  <div class="p-4 text-gray-500">

    <!-- 탭 버튼 -->
    <div class="border-b flex items-center justify-center gap-0.5 mb-4">
      <button
        :class="['border-t border-x rounded-t px-2 py-1', selectedTab === 'info' ? 'bg-green-200 dark:text-gray-900' : 'hover:bg-gray-100 dark:hover:text-gray-900']"
        @click="selectedTab = 'info'">내 정보</button>
      <button
        :class="['border-t border-x rounded-t px-2 py-1', selectedTab === 'posts' ? 'bg-green-200 dark:text-gray-900' : 'hover:bg-gray-100 dark:hover:text-gray-900']"
        @click="selectedTab = 'posts'">작성한 글</button>
      <button
        :class="['border-t border-x rounded-t px-2 py-1', selectedTab === 'comments' ? 'bg-green-200 dark:text-gray-900' : 'hover:bg-gray-100 dark:hover:text-gray-900']"
        @click="selectedTab = 'comments'">작성한 댓글</button>
      <button
        :class="['border-t border-x rounded-t px-2 py-1', selectedTab === 'private' ? 'bg-green-200 dark:text-gray-900' : 'hover:bg-gray-100 dark:hover:text-gray-900']"
        @click="selectedTab = 'private'">비공개 글</button>
    </div>

    <!-- 탭 내용 -->
    <div>
      <MyInfo v-if="selectedTab === 'info'" />
      <MyPosts v-if="selectedTab === 'posts'" />
      <MyComments v-if="selectedTab === 'comments'" />
      <PrivatePosts v-if="selectedTab === 'private'" />
    </div>
  </div>
</template>
