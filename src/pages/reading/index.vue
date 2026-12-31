<script setup>
import { useLang } from '../../composables/lang'
import words from './reading538words'

const { isEn } = useLang()

const t = computed(() => (isEn.value
  ? {
      title: 'Reading 538 Key Paraphrases',
      subtitle: 'Search by key word, meaning, or synonym',
      searchPlaceholder: 'Search word / meaning / synonym',
      practiceBtn: 'Practice',
      audioBtn: 'Audio',
      audioTitle: 'Play pronunciation',
      colRank: 'Rank',
      colWord: 'Key Word',
      colPos: 'POS',
      colMeaning: 'Meaning',
      colSynonym: 'Paraphrases',
    }
  : {
      title: '阅读 538 考点词同义替换',
      subtitle: '支持按考点词、中文词义或同义替换词快速搜索',
      searchPlaceholder: '搜索考点词 / 释义 / 替换词',
      practiceBtn: '练习',
      audioBtn: '发音',
      audioTitle: '播放发音',
      colRank: '排名',
      colWord: '考点词',
      colPos: '词性',
      colMeaning: '词义',
      colSynonym: '同义替换',
    }))

function formatNoResult(q) {
  return isEn.value
    ? `No key words matching "${q}"`
    : `没有找到匹配「${q}」的考点词`
}

function formatCambridgeTitle(w) {
  return isEn.value
    ? `Look up "${w}" in Cambridge Dictionary`
    : `在剑桥词典中查询 ${w}`
}

const ws = reactive(words)
const keyword = ref('')

function toList(val) {
  if (Array.isArray(val))
    return val
  return val ? [val] : []
}

const filteredWs = computed(() => {
  const list = Array.isArray(ws) ? ws : Object.values(ws)
  const q = keyword.value.trim().toLowerCase()
  if (!q)
    return list
  return list
    .map(cat => ({
      ...cat,
      words: (cat.words || []).filter((w) => {
        const searchable = [
          w[1],
          ...toList(w[3]),
          ...toList(w[4]),
          w[5],
        ].filter(Boolean).join(' ').toLowerCase()
        return searchable.includes(q)
      }),
    }))
    .filter(cat => cat.words.length > 0)
})

let audio = null

function stopAllAudio() {
  if (audio) {
    audio.pause()
    audio.currentTime = 0
    audio = null
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window)
    window.speechSynthesis.cancel()
}

function speakWordFallback(word) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window))
    return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(word)
  utterance.lang = 'en-GB'
  utterance.rate = 0.95
  window.speechSynthesis.speak(utterance)
}

function play(word) {
  if (!word)
    return
  stopAllAudio()
  const currentAudio = document.createElement('audio')
  currentAudio.src = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word)}&type=1`
  currentAudio.onerror = () => {
    if (audio === currentAudio)
      speakWordFallback(word)
  }
  audio = currentAudio
  currentAudio.play().catch((err) => {
    if (audio === currentAudio && err?.name !== 'AbortError')
      speakWordFallback(word)
  })
}

onUnmounted(() => {
  stopAllAudio()
})
</script>

<template>
  <div class="px-2 pt-4 sm:px-4 sm:pt-6 2xl:px-0">
    <div class="border border-gray-200 rounded-lg bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-6">
      <!-- 顶部全局搜索与练习入口 -->
      <div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="text-xl font-bold text-gray-900 dark:text-white">
            {{ t.title }}
          </h2>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {{ t.subtitle }}
          </p>
        </div>
        <div class="flex items-center gap-2">
          <div class="relative flex-1 sm:w-64">
            <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <svg class="h-4 w-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20">
                <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z" />
              </svg>
            </div>
            <input
              v-model="keyword"
              type="search"
              :placeholder="t.searchPlaceholder"
              class="block w-full border border-gray-300 rounded-lg bg-gray-50 p-2.5 pl-10 text-base text-gray-900 sm:text-sm dark:border-gray-600 focus:border-blue-500 dark:bg-gray-700 dark:text-white focus:ring-blue-500 dark:placeholder-gray-400"
            >
          </div>
          <button
            type="button"
            class="flex-shrink-0 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white dark:bg-blue-600 hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
            @click="$router.push('/listening/179practice')"
          >
            {{ t.practiceBtn }}
          </button>
        </div>
      </div>

      <div v-if="filteredWs.length === 0" class="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
        {{ formatNoResult(keyword) }}
      </div>

      <template
        v-for="cat in filteredWs"
        :key="cat.title"
      >
        <div class="mt-6 first:mt-0">
          <div class="mb-3 rounded-lg bg-gray-50 px-3.5 py-3 dark:bg-gray-700/70">
            <h3 class="text-lg font-bold text-gray-900 sm:text-xl dark:text-white">
              {{ cat.title }}
            </h3>
            <p v-if="cat.define" class="mt-1 text-xs text-gray-500 sm:text-sm dark:text-gray-300">
              {{ cat.define }}
            </p>
          </div>

          <!-- 手机端卡片布局 -->
          <div class="block space-y-3 md:hidden">
            <div
              v-for="w in cat.words"
              :key="`m_${cat.title}_${w[0]}_${w[1]}`"
              class="border border-gray-200 rounded-lg bg-white p-3.5 shadow-sm dark:border-gray-700 dark:bg-gray-800/80"
            >
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-baseline gap-2">
                    <span class="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                      #{{ w[0] }}
                    </span>
                    <a
                      class="text-lg font-bold text-gray-900 hover:underline dark:text-white"
                      :title="formatCambridgeTitle(w[1])"
                      :href="`https://dictionary.cambridge.org/dictionary/english-chinese-simplified/${w[1]}`"
                      target="_blank"
                    >{{ w[1] }}</a>
                  </div>
                </div>
                <button
                  type="button"
                  class="inline-flex flex-shrink-0 items-center gap-1 border border-gray-300 rounded-md bg-gray-50 px-2.5 py-1.5 text-xs font-medium text-gray-700 active:bg-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
                  @click="play(w[1])"
                >
                  <i class="i-carbon-volume-up-filled inline-block text-sm" />
                  {{ t.audioBtn }}
                </button>
              </div>

              <!-- 词性与词义 -->
              <div class="mt-2.5 text-sm text-gray-700 space-y-1 dark:text-gray-200">
                <div
                  v-for="(meaning, idx) in toList(w[3])"
                  :key="idx"
                  class="flex items-baseline gap-2"
                >
                  <span v-if="toList(w[2])[idx]" class="flex-shrink-0 text-xs text-gray-500 italic dark:text-gray-400">
                    {{ toList(w[2])[idx] }}
                  </span>
                  <span>{{ meaning }}</span>
                </div>
              </div>

              <!-- 同义替换 -->
              <div class="mt-3 rounded-md bg-blue-50/70 px-3 py-2 text-xs leading-relaxed text-gray-700 dark:bg-blue-900/20 dark:text-gray-200">
                <div class="mb-0.5 font-semibold text-blue-700 dark:text-blue-300">
                  {{ t.colSynonym }}
                </div>
                <div>{{ toList(w[4]).join(', ') }}</div>
                <div v-if="w[5] && w[5].length > 0" class="mt-1 border-t border-blue-100 pt-1 text-gray-600 dark:border-blue-800/50 dark:text-gray-300">
                  {{ w[5] }}
                </div>
              </div>
            </div>
          </div>

          <!-- 电脑端表格布局 -->
          <div class="hidden overflow-x-auto rounded-lg md:block">
            <table class="w-full text-left text-sm text-gray-500 dark:text-gray-400">
              <thead class="bg-gray-50 text-xs uppercase text-gray-700 dark:bg-gray-700 dark:text-gray-400">
                <tr>
                  <th class="w-0 whitespace-nowrap px-4 py-3">
                    {{ t.colRank }}
                  </th>
                  <th class="w-0 px-3 py-3" />
                  <th scope="col" class="w-0 whitespace-nowrap px-4 py-3">
                    {{ t.colWord }}
                  </th>
                  <th scope="col" class="w-0 whitespace-nowrap px-4 py-3">
                    {{ t.colPos }}
                  </th>
                  <th scope="col" class="w-72 px-4 py-3">
                    {{ t.colMeaning }}
                  </th>
                  <th scope="col" class="px-4 py-3">
                    {{ t.colSynonym }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="w in cat.words"
                  :key="`d_${cat.title}_${w[0]}_${w[1]}`"
                  class="border-b bg-white dark:border-gray-700 dark:bg-gray-800"
                >
                  <td class="px-4 py-4">
                    {{ w[0] }}
                  </td>
                  <td class="px-3 py-4">
                    <button
                      type="button"
                      class="cursor-pointer text-gray-600 hover:text-blue-600 dark:text-gray-300"
                      :title="t.audioTitle"
                      @click="play(w[1])"
                    >
                      <i class="i-carbon-volume-up-filled block" />
                    </button>
                  </td>
                  <th scope="row" class="whitespace-nowrap px-4 py-4 font-medium text-gray-900 dark:text-white">
                    <a
                      class="hover:underline"
                      :title="formatCambridgeTitle(w[1])"
                      :href="`https://dictionary.cambridge.org/dictionary/english-chinese-simplified/${w[1]}`"
                      target="_blank"
                    >{{ w[1] }}</a>
                  </th>
                  <td class="whitespace-nowrap px-4 py-4 italic">
                    <div v-for="(pos, idx) in toList(w[2])" :key="idx">
                      {{ pos }}
                    </div>
                  </td>
                  <td class="px-4 py-4">
                    <div v-for="(m, idx) in toList(w[3])" :key="idx">
                      {{ m }}
                    </div>
                  </td>
                  <td class="px-4 py-4">
                    <div>{{ toList(w[4]).join(', ') }}</div>
                    <div v-if="w[5] && w[5].length > 0" class="mt-1 text-gray-600 dark:text-gray-300">
                      {{ w[5] }}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
