<script setup lang="ts" generic="T extends any, O extends any">
import { useLang } from '../composables/lang'

const { lang, isEn, toggleLang } = useLang()

const menus = computed(() => (isEn.value
  ? [
      { label: 'Home', icon: 'i-carbon-home', link: '/' },
      { label: 'Vocabulary', icon: 'i-carbon-chart-histogram', link: '/vocabulary' },
      { label: 'Typing', icon: 'i-carbon-keyboard', link: '/vocabulary/typing' },
      { label: 'Reading', icon: 'i-carbon-white-paper', link: '/reading' },
      { label: 'Writing', icon: 'i-carbon-edit', link: '/writing' },
      { label: 'Listening', icon: 'i-carbon-headphones', link: '/listening' },
    ]
  : [
      { label: '首页', icon: 'i-carbon-home', link: '/' },
      { label: '词汇', icon: 'i-carbon-chart-histogram', link: '/vocabulary' },
      { label: '单词练习', icon: 'i-carbon-keyboard', link: '/vocabulary/typing' },
      { label: '阅读', icon: 'i-carbon-white-paper', link: '/reading' },
      { label: '写作', icon: 'i-carbon-edit', link: '/writing' },
      { label: '听力', icon: 'i-carbon-headphones', link: '/listening' },
    ]))

const showMobileMenu = ref(false)
</script>

<template>
  <header>
    <nav class="fixed left-0 right-0 top-0 z-40 w-full border-b border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-800">
      <div class="mx-auto max-w-screen-2xl flex items-center justify-between">
        <div class="flex items-center justify-start">
          <router-link to="/" class="mr-4 flex sm:mr-14" @click="showMobileMenu = false">
            <span class="flex self-center whitespace-nowrap text-xl font-semibold sm:text-2xl dark:text-white">zk's
              <span class="ml-1 text-red-600">IELTS</span>
            </span>
          </router-link>
          <!-- Desktop menu -->
          <div class="hidden w-full items-center justify-between lg:order-1 lg:w-auto lg:flex">
            <ul class="mt-4 flex flex-col items-center justify-items-center text-center align-middle text-sm font-medium lg:mt-0 lg:flex-row space-x-6 xl:space-x-8">
              <li
                v-for="m in menus"
                :key="m.link"
              >
                <router-link
                  :class="$route.path === m.link ? 'block flex flex-row items-center rounded text-primary-700 dark:text-primary-500' : 'block flex flex-row items-center text-gray-700 dark:text-gray-400 hover:text-primary-700 dark:hover:text-white'"
                  :to="m.link"
                >
                  <i class="mr-1 inline-block" :class="m.icon" /> {{ m.label }}
                </router-link>
              </li>
            </ul>
          </div>
        </div>

        <div class="flex items-center justify-between lg:order-2">
          <!-- 中 / 英切换按钮 -->
          <button
            type="button"
            :title="lang === 'zh' ? 'Switch to English' : '切换为中文'"
            class="border border-gray-200 rounded-lg px-2 py-1 text-xs font-semibold text-gray-600 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            @click="toggleLang"
          >
            <span :class="lang === 'zh' ? 'text-blue-600 dark:text-blue-400' : 'opacity-45'">CH</span>
            <span class="mx-0.5 opacity-35">/</span>
            <span :class="lang === 'en' ? 'text-blue-600 dark:text-blue-400' : 'opacity-45'">EN</span>
          </button>

          <!-- 深色模式切换 -->
          <button
            type="button"
            class="ml-1.5 rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 hover:text-gray-900 focus:ring-4 focus:ring-gray-300 dark:hover:bg-gray-700 dark:hover:text-white dark:focus:ring-gray-600"
            @click="toggleDark()"
          >
            <div i-carbon-sun dark:i-carbon-moon />
          </button>

          <!-- 手机端菜单按钮 -->
          <button
            type="button"
            class="ml-1.5 items-center rounded-lg p-2 text-gray-500 lg:hidden hover:bg-gray-100 dark:text-gray-400 hover:text-gray-900 focus:ring-4 focus:ring-gray-300 dark:hover:bg-gray-700 dark:hover:text-white dark:focus:ring-gray-600"
            @click="showMobileMenu = !showMobileMenu"
          >
            <span class="sr-only">Open menu</span>
            <svg class="h-6 w-6" aria-hidden="true" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd" /></svg>
          </button>
        </div>
      </div>

      <!-- 手机端下拉菜单 -->
      <div
        v-show="showMobileMenu"
        class="absolute left-0 right-0 top-full z-40 border-b border-gray-200 bg-white shadow-lg lg:hidden dark:border-gray-700 dark:bg-gray-800"
      >
        <ul class="w-full flex-col text-sm font-medium">
          <li
            v-for="m in menus"
            :key="m.link"
            class="block border-b border-gray-100 last:border-b-0 dark:border-gray-700"
          >
            <router-link
              class="block px-5 py-3.5 text-gray-900 active:bg-gray-100 dark:text-white dark:active:bg-gray-700"
              :class="$route.path === m.link ? 'bg-blue-50/70 font-semibold text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : ''"
              :to="m.link"
              @click="showMobileMenu = false"
            >
              <i class="mr-2 inline-block" :class="m.icon" /> {{ m.label }}
            </router-link>
          </li>
        </ul>
      </div>
    </nav>

    <!-- 遮罩层 -->
    <div
      v-show="showMobileMenu"
      class="fixed inset-0 z-30 bg-black/25 lg:hidden"
      @click="showMobileMenu = false"
    />
  </header>
</template>
