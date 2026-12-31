<script setup lang="ts" generic="T extends any, O extends any">
import { RouterLink } from 'vue-router'
import { useLang } from '../composables/lang'

defineOptions({
  name: 'IndexPage',
})

const { isEn } = useLang()

const t = computed(() => (isEn.value
  ? {
      hubTitle: 'My IELTS Study Hub',
      intro: 'Hello, this is zhaozk. Step by step, every effort counts.',
    }
  : {
      hubTitle: '我的 IELTS 备考中心',
      intro: 'Hello, this is zhaozk. 日拱一卒，功不唐捐。',
    }))

const menus = computed(() => (isEn.value
  ? [
      {
        label: 'Vocabulary',
        icon: 'i-carbon-chart-histogram',
        link: '/vocabulary',
        desc: 'Core IELTS vocabulary grouped by topic with dictation practice',
      },
      {
        label: 'Typing',
        icon: 'i-carbon-keyboard',
        link: '/vocabulary/typing',
        desc: 'Audio spelling and typing drills to build recall speed',
      },
      {
        label: 'Reading',
        icon: 'i-carbon-white-paper',
        link: '/reading',
        desc: '538 key reading words and high-frequency paraphrases',
      },
      {
        label: 'Writing',
        icon: 'i-carbon-edit',
        link: '/writing',
        desc: '100 sentence translation drills with reference answers',
      },
      {
        label: 'Listening',
        icon: 'i-carbon-headphones',
        link: '/listening',
        desc: 'Listening tips, 179 key words, and dictation corpus',
      },
    ]
  : [
      {
        label: '词汇',
        icon: 'i-carbon-chart-histogram',
        link: '/vocabulary',
        desc: '雅思词汇真经，按场景分组与听写练习',
      },
      {
        label: '单词练习',
        icon: 'i-carbon-keyboard',
        link: '/vocabulary/typing',
        desc: '听音拼写与打字练习，提升单词熟练度',
      },
      {
        label: '阅读',
        icon: 'i-carbon-white-paper',
        link: '/reading',
        desc: '538 考点词同义替换速查',
      },
      {
        label: '写作',
        icon: 'i-carbon-edit',
        link: '/writing',
        desc: '100 句翻译练习与参考译文',
      },
      {
        label: '听力',
        icon: 'i-carbon-headphones',
        link: '/listening',
        desc: '听力技巧、179 考点词与雅思王语料库',
      },
    ]))
</script>

<template>
  <div class="px-2.5 pt-3 sm:px-4 sm:pt-6 2xl:px-0">
    <section class="mb-4 border border-gray-200 rounded-lg bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-6">
      <div class="mx-auto max-w-screen-xl px-1 py-3 lg:px-6 sm:px-4 sm:py-12">
        <h1
          style="font-family: Charmonman;"
          class="mb-5 text-center text-3xl leading-snug text-gray-900 md:text-6xl sm:mb-12 sm:text-5xl dark:text-white"
        >
          Salvation lies within <span class="font-bold text-#f00">IELTS</span>
        </h1>

        <div class="mb-5 max-w-screen-md sm:mb-12">
          <h2 class="mb-1.5 text-xl font-extrabold tracking-tight text-gray-900 md:text-4xl sm:mb-3 sm:text-3xl dark:text-white">
            {{ t.hubTitle }}
          </h2>
          <p class="text-xs text-gray-500 sm:text-lg dark:text-gray-400">
            {{ t.intro }}
          </p>
        </div>

        <div class="grid grid-cols-2 gap-3 lg:grid-cols-3 md:gap-8 sm:gap-5">
          <RouterLink
            v-for="(m, idx) in menus"
            :key="m.link"
            :to="m.link"
            :class="idx === menus.length - 1 ? 'col-span-2 lg:col-span-1' : ''"
            class="block border border-gray-200 rounded-xl bg-gray-50/70 p-3.5 transition-all active:scale-[0.98] hover:border-blue-400 hover:bg-blue-50/40 sm:p-5 dark:border-gray-700 dark:bg-gray-700/40 dark:hover:border-blue-500 dark:hover:bg-gray-700/80"
          >
            <div class="mb-2 flex items-center gap-2.5 sm:mb-3 sm:block">
              <div class="h-9 w-9 flex flex-shrink-0 items-center justify-center rounded-full bg-primary-100 sm:mb-3 lg:h-12 lg:w-12 sm:h-10 sm:w-10 dark:bg-primary-900">
                <i class="block h-4 w-4 text-primary-600 lg:h-6 lg:w-6 sm:h-5 sm:w-5 dark:text-primary-300" :class="m.icon" />
              </div>
              <h3 class="text-base font-bold text-gray-900 sm:text-xl dark:text-white">
                {{ m.label }}
              </h3>
            </div>
            <p class="text-xs leading-relaxed text-gray-500 sm:text-sm dark:text-gray-400">
              {{ m.desc }}
            </p>
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>
