<!-- eslint-disable eslint-comments/no-unlimited-disable -->
<script setup generic="T extends any, O extends any">
import vocabulary from './vocabulary'

const CHAPTER_KEY = 'vocabulary_chapter'

const isTrainingModel = ref(false)
const isShowMeaning = ref(false)
const isAutoPlayWordAudio = ref(true)
const isOnlyShowErrors = ref(false)
const isShowSource = ref(false)

const trainingStats = ref('')
const chapters = Object.keys(vocabulary)
const category = ref(localStorage.getItem(CHAPTER_KEY) || chapters[0])

const loaded = ref(false)
const refVocabulary = reactive(vocabulary)

function calcStats() {
  let error = 0
  let missing = 0
  let correct = 0
  if (isTrainingModel.value) {
    const cur = refVocabulary[category.value]
    for (const group of cur.words) {
      for (const item of group) {
        if (item.spellValue) {
          if (item.spellError)
            error++
          else
            correct++
        }
        else {
          missing++
        }
      }
    }
  }
  return `${missing} 个未完成，${correct} 个正确，${error} 个错误`
}

watch(category, (newVal) => {
  localStorage.setItem(CHAPTER_KEY, newVal)
  trainingStats.value = calcStats()
})

watch(isTrainingModel, () => {
  trainingStats.value = calcStats()
})

watch(isShowSource, (val) => {
  for (const key in refVocabulary) {
    for (const group of refVocabulary[key].words) {
      for (const item of group)
        item.showSource = val
    }
  }
})

watch(isShowMeaning, (val) => {
  for (const key in refVocabulary) {
    for (const group of refVocabulary[key].words) {
      for (const item of group)
        item.showMeaning = val
    }
  }
})

function handleKeydown(ev) {
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(ev.target?.tagName))
    return
  if (['ArrowLeft', 'ArrowRight', ' '].includes(ev.key)) {
    ev.preventDefault()
    const audioTags = document.getElementsByTagName('audio')
    const keyMap = {
      ArrowLeft: -5,
      ArrowRight: 5,
    }
    for (const audioTag of audioTags) {
      audioTag.blur()
      if (keyMap[ev.key]) {
        const step = keyMap[ev.key]
        audioTag.currentTime = audioTag.currentTime + step
      }
      if (ev.key === ' ') {
        if (audioTag.paused)
          audioTag.play()
        else
          audioTag.pause()
      }
    }
  }
}

onMounted(() => {
  loaded.value = true
  document.addEventListener('keydown', handleKeydown)

  const audioTags = document.getElementsByTagName('audio')
  for (const audioEl of audioTags) {
    audioEl.onplay = () => {
      for (const _audio of audioTags) {
        _audio.blur()
        if (audioEl !== _audio)
          _audio.pause()
      }
    }
  }
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  stopAllAudio()
})

onUpdated(() => {
  for (const el of document.getElementsByTagName('audio'))
    el.load()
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

function playWord(word) {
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

function playSentence(audioPath) {
  stopAllAudio()
  const currentAudio = document.createElement('audio')
  currentAudio.src = audioPath
  audio = currentAudio
  currentAudio.play().catch(() => {})
}

function copyText(item) {
  const text = `${item.word} ${item.pos} ${item.meaning}`
  navigator.clipboard.writeText(text)
}

function judgeItem(item) {
  const spellValue = (item.inputValue || '').toLowerCase().trim()
  if (spellValue.length < 1) {
    item.spellValue = ''
    item.spellError = false
  }
  else {
    item.spellValue = spellValue
    item.spellError = !item.word.map(v => v.toLowerCase().trim()).includes(spellValue)
  }
  trainingStats.value = calcStats()
}

function onInputKeydown(e, item) {
  e.stopPropagation()
  if (e.key === 'Enter') {
    e.preventDefault()
    judgeItem(item)
    const inputs = Array.from(document.querySelectorAll('input[data-vocab-input]'))
      .filter(el => el.offsetParent !== null)
    const idx = inputs.indexOf(e.target)
    if (idx !== -1 && idx + 1 < inputs.length)
      inputs[idx + 1].focus()
  }
}

function onInputFocusIn(word) {
  if (isAutoPlayWordAudio.value)
    playWord(word)
}

function getInputStyleClass(item, isMobile = false) {
  const base = isMobile
    ? 'w-full rounded-lg border px-3 py-2 text-base'
    : 'ml-3 inline-block rounded-lg border p-2.5 text-sm'

  const stateCls = {
    error: 'bg-red-50 border-red-500 text-red-900 placeholder-red-700 focus:ring-red-500 focus:border-red-500 dark:bg-gray-700 dark:text-red-400 dark:placeholder-red-500 dark:border-red-500',
    normal: 'bg-gray-50 border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500',
    success: 'bg-green-50 border-green-500 text-green-900 placeholder-green-700 focus:ring-green-500 focus:border-green-500 dark:bg-gray-700 dark:text-green-400 dark:placeholder-green-500 dark:border-green-500',
  }

  if (item.spellValue)
    return `${base} ${item.spellError ? stateCls.error : stateCls.success}`
  return `${base} ${stateCls.normal}`
}

function resetTraining() {
  const cur = refVocabulary[category.value]
  for (const group of cur.words) {
    for (const item of group) {
      item.inputValue = ''
      item.spellValue = ''
      item.spellError = false
    }
  }
  isOnlyShowErrors.value = false
  trainingStats.value = calcStats()
}

function copyAllError() {
  const words = refVocabulary[category.value].words
  const errorWords = []
  for (const group of words) {
    for (const item of group) {
      if (item.spellError)
        errorWords.push(`${item.word} ${item.pos} ${item.meaning}`)
    }
  }
  navigator.clipboard.writeText(errorWords.join('\n\n'))
}
</script>

<template>
  <div class="px-2 pt-4 sm:px-4 sm:pt-6 2xl:px-0">
    <div class="border border-gray-200 rounded-lg bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-6">
      <!-- Card header -->
      <div class="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h3 class="mb-1 text-xl font-bold text-gray-900 dark:text-white">
            雅思词汇真经
          </h3>
          <span class="text-sm font-normal text-gray-500 sm:text-base dark:text-gray-400">涵盖雅思必备核心词，逻辑词群记忆法</span>
        </div>

        <div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <select
            v-model="category"
            class="block w-full border border-gray-300 rounded-lg bg-gray-50 p-2.5 text-base text-gray-900 sm:w-auto sm:text-sm dark:border-gray-600 focus:border-blue-500 dark:bg-gray-700 dark:text-white focus:ring-blue-500 dark:focus:border-blue-500 dark:focus:ring-blue-500"
          >
            <option v-for="(_, k) in refVocabulary" :key="k" :value="k">
              {{ k }}
            </option>
          </select>

          <div class="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
            <label class="inline-flex cursor-pointer items-center">
              <input v-model="isTrainingModel" type="checkbox" class="peer sr-only">
              <div
                class="peer relative h-6 w-11 flex-shrink-0 rounded-full bg-gray-200 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:border after:border-gray-300 dark:border-gray-600 after:rounded-full after:bg-white dark:bg-gray-700 peer-checked:bg-blue-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white dark:peer-focus:ring-blue-800 rtl:peer-checked:after:-translate-x-full"
              />
              <span class="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">练习模式</span>
            </label>
            <label v-if="isTrainingModel" class="inline-flex cursor-pointer items-center">
              <input v-model="isShowMeaning" type="checkbox" class="peer sr-only">
              <div
                class="peer relative h-6 w-11 flex-shrink-0 rounded-full bg-gray-200 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:border after:border-gray-300 dark:border-gray-600 after:rounded-full after:bg-white dark:bg-gray-700 peer-checked:bg-blue-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white dark:peer-focus:ring-blue-800 rtl:peer-checked:after:-translate-x-full"
              />
              <span class="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">全部词义</span>
            </label>
            <label v-if="isTrainingModel" class="inline-flex cursor-pointer items-center">
              <input v-model="isShowSource" type="checkbox" class="peer sr-only">
              <div
                class="peer relative h-6 w-11 flex-shrink-0 rounded-full bg-gray-200 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:border after:border-gray-300 dark:border-gray-600 after:rounded-full after:bg-white dark:bg-gray-700 peer-checked:bg-blue-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white dark:peer-focus:ring-blue-800 rtl:peer-checked:after:-translate-x-full"
              />
              <span class="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">全部原词</span>
            </label>
            <label v-if="isTrainingModel" class="inline-flex cursor-pointer items-center">
              <input v-model="isAutoPlayWordAudio" type="checkbox" class="peer sr-only">
              <div
                class="peer relative h-6 w-11 flex-shrink-0 rounded-full bg-gray-200 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:border after:border-gray-300 dark:border-gray-600 after:rounded-full after:bg-white dark:bg-gray-700 peer-checked:bg-blue-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white dark:peer-focus:ring-blue-800 rtl:peer-checked:after:-translate-x-full"
              />
              <span class="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">自动播词</span>
            </label>
          </div>
        </div>
      </div>

      <!-- 章节音频条（手机与电脑通用，避免重复加载） -->
      <div class="mt-4 flex flex-col gap-3 rounded-lg bg-gray-100 p-3 text-sm text-gray-900 sm:mt-6 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-4 dark:bg-gray-700 dark:text-white">
        <div class="flex flex-wrap items-baseline gap-x-2">
          <span class="text-base font-semibold sm:text-lg">{{ category }}</span>
          <span class="text-xs text-gray-600 sm:text-sm dark:text-gray-300">
            （{{ refVocabulary[category].groupCount }} 组 {{ refVocabulary[category].wordCount }} 个词）
          </span>
        </div>
        <audio controls class="chapter h-10 w-full sm:w-80">
          <source :src="`vocabulary/audio/${refVocabulary[category].audio}`" type="audio/mpeg">
        </audio>
      </div>

      <!-- 手机端卡片列表（< 768px 显示） -->
      <div class="mt-4 block space-y-3 md:hidden">
        <template v-for="(wordGroup, i) of refVocabulary[category].words" :key="`m_${wordGroup.label || i}`">
          <div
            v-for="item of wordGroup"
            v-show="(isTrainingModel && (isOnlyShowErrors ? item.spellError : true)) || !isTrainingModel"
            :key="`m_${item.id}`"
            :class="`group-color-${i % 15}`"
            class="border border-gray-200 rounded-lg bg-white p-3.5 shadow-sm dark:border-gray-700 dark:bg-gray-800/80"
          >
            <!-- 顶部：序号 + 词性 + 音频按钮 -->
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                  #{{ item.id }}
                </span>
                <span class="text-sm text-gray-600 dark:text-gray-300" style="font-style: italic; font-family: times;">
                  {{ item.pos }}
                </span>
              </div>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  tabindex="-1"
                  class="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-gray-50 px-2.5 py-1.5 text-xs font-medium text-gray-700 active:bg-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
                  @click="playWord(item.word[0])"
                >
                  <i class="i-ph-speaker-simple-high-bold inline-block text-sm" />
                  播词
                </button>
                <button
                  type="button"
                  tabindex="-1"
                  class="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-gray-50 px-2.5 py-1.5 text-xs font-medium text-gray-700 active:bg-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
                  @click="playSentence(`vocabulary/audio/${category}/${item.word[0]}.mp3`)"
                >
                  ▶ 例句
                </button>
              </div>
            </div>

            <!-- 练习模式输入框 -->
            <div v-if="isTrainingModel" class="mt-3 flex items-center gap-2">
              <input
                v-model="item.inputValue"
                data-vocab-input
                type="text"
                autocomplete="off"
                autocapitalize="none"
                autocorrect="off"
                spellcheck="false"
                enterkeyhint="next"
                placeholder="输入拼写，回车跳下一词"
                :class="getInputStyleClass(item, true)"
                @focusout="judgeItem(item)"
                @focusin="onInputFocusIn(item.word[0])"
                @keydown="onInputKeydown($event, item)"
              >
              <span
                v-if="item.spellValue"
                class="w-6 flex-shrink-0 text-center text-lg font-bold"
                :class="item.spellError ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'"
              >
                {{ item.spellError ? '✗' : '✓' }}
              </span>
            </div>

            <!-- 原词区域 -->
            <div class="mt-3 flex items-start justify-between gap-2">
              <div class="min-w-0 flex-1">
                <template v-if="!isTrainingModel || item.showSource">
                  <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <a
                      v-for="w in item.word"
                      :key="w"
                      class="text-lg font-bold text-gray-900 hover:underline dark:text-white"
                      :title="`在剑桥词典中查询 ${w}`"
                      target="_blank"
                      :href="`https://dictionary.cambridge.org/dictionary/english-chinese-simplified/${w}`"
                    >{{ w }}</a>
                  </div>
                </template>
                <button
                  v-else
                  type="button"
                  tabindex="-1"
                  class="inline-flex items-center gap-1.5 rounded-md bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600 active:bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
                  @click="item.showSource = true"
                >
                  <i class="i-ph-eye-bold inline-block" />
                  点击显示原词
                </button>
              </div>

              <div class="flex flex-shrink-0 items-center gap-2 pt-0.5">
                <button
                  v-if="isTrainingModel && item.showSource"
                  type="button"
                  tabindex="-1"
                  title="隐藏原词"
                  class="rounded p-1.5 text-gray-500 active:bg-gray-100 dark:text-gray-400 dark:active:bg-gray-700"
                  @click="item.showSource = false"
                >
                  <i class="i-ph-eye-slash-bold block text-base" />
                </button>
                <button
                  v-if="!isTrainingModel || item.showSource"
                  type="button"
                  tabindex="-1"
                  title="复制单词"
                  class="rounded p-1.5 text-gray-500 active:bg-gray-100 dark:text-gray-400 dark:active:bg-gray-700"
                  @click="copyText(item)"
                >
                  <i class="i-ph-copy block text-base" />
                </button>
              </div>
            </div>

            <!-- 词义区域 -->
            <div class="mt-2.5 text-sm leading-relaxed text-gray-700 dark:text-gray-200">
              <template v-if="!isTrainingModel">
                {{ item.meaning }}
              </template>
              <template v-else>
                <div
                  v-if="item.showMeaning"
                  class="cursor-pointer rounded bg-gray-50 px-2.5 py-1.5 dark:bg-gray-700/60"
                  title="点击隐藏词义"
                  @click="item.showMeaning = false"
                >
                  {{ item.meaning }}
                </div>
                <button
                  v-else
                  type="button"
                  tabindex="-1"
                  class="inline-flex items-center gap-1.5 rounded-md bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600 active:bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
                  @click="item.showMeaning = true"
                >
                  <i class="i-ph-eye-bold inline-block" />
                  点击显示词义
                </button>
              </template>
            </div>

            <!-- 非练习模式：例句与拓展 -->
            <div v-if="!isTrainingModel && (item.example || item.extra)" class="mt-2.5 border-t border-gray-100 pt-2.5 text-xs leading-relaxed text-gray-500 space-y-1.5 dark:border-gray-700 dark:text-gray-400">
              <p v-if="item.example">
                <span class="font-medium text-gray-600 dark:text-gray-300">例句：</span>{{ item.example }}
              </p>
              <p v-if="item.extra">
                <span class="font-medium text-gray-600 dark:text-gray-300">拓展：</span>{{ item.extra }}
              </p>
            </div>
          </div>
        </template>
      </div>

      <!-- 电脑端表格（>= 768px 显示） -->
      <div class="mt-4 hidden flex-col md:flex">
        <div class="overflow-x-auto rounded-lg">
          <div class="inline-block min-w-full align-middle">
            <div class="overflow-hidden shadow sm:rounded-lg">
              <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-600">
                <thead class="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th class="p-4 text-left text-xs font-medium tracking-wider text-gray-500 dark:text-white">
                      #
                    </th>
                    <th class="p-4 text-left text-xs font-medium tracking-wider text-gray-500 dark:text-white">
                      音频 / 拼写
                    </th>
                    <th class="p-4 text-left text-xs font-medium tracking-wider text-gray-500 dark:text-white">
                      原词
                    </th>
                    <th class="w-0 text-left text-xs font-medium text-gray-500 dark:text-white">
                      词性
                    </th>
                    <th class="p-4 text-left text-xs font-medium tracking-wider text-gray-500 dark:text-white">
                      词义
                    </th>
                    <th class="p-4 text-left text-xs font-medium tracking-wider text-gray-500 dark:text-white">
                      例句
                    </th>
                    <th class="p-4 text-left text-xs font-medium tracking-wider text-gray-500 dark:text-white">
                      拓展
                    </th>
                  </tr>
                </thead>
                <tbody class="bg-white dark:bg-gray-800">
                  <template v-for="(wordGroup, i) of refVocabulary[category].words" :key="wordGroup.label || i">
                    <tr
                      v-for="item of wordGroup"
                      v-show="(isTrainingModel && (isOnlyShowErrors ? item.spellError : true)) || !isTrainingModel"
                      :id="`tr_${item.id}`"
                      :key="item.id"
                      :class="{ 'bg-gray-50 dark:bg-gray-700': item.id % 2 === 0, [`group-color-${i % 15}`]: true }"
                      class="text-sm text-gray-900 dark:text-white"
                    >
                      <td class="p-4">
                        {{ item.id }}
                      </td>
                      <td class="whitespace-nowrap px-2 py-3">
                        <div class="flex items-center">
                          <i
                            class="i-ph-speaker-simple-high-bold inline-block cursor-pointer text-base hover:text-blue-600"
                            title="播放单词发音"
                            @click="playWord(item.word[0])"
                          />
                          <button
                            type="button"
                            tabindex="-1"
                            title="播放原书例句音频"
                            class="ml-2 inline-flex items-center rounded border border-gray-300 bg-gray-50 px-2 py-0.5 text-xs text-gray-700 hover:bg-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                            @click="playSentence(`vocabulary/audio/${category}/${item.word[0]}.mp3`)"
                          >
                            ▶ 例句
                          </button>

                          <template v-if="isTrainingModel">
                            <i
                              :class="`${item.showSource ? 'i-ph-eye-slash-bold' : 'i-ph-eye-bold'} inline-block cursor-pointer ml-3`"
                              :title="item.showSource ? '隐藏原词' : '显示原词'"
                              @click="item.showSource = !item.showSource"
                            />
                            <input
                              v-model="item.inputValue"
                              data-vocab-input
                              autocomplete="off"
                              autocapitalize="none"
                              autocorrect="off"
                              spellcheck="false"
                              :class="getInputStyleClass(item, false)"
                              type="text"
                              @focusout="judgeItem(item)"
                              @focusin="onInputFocusIn(item.word[0])"
                              @keydown="onInputKeydown($event, item)"
                            >
                            <span
                              v-if="item.spellValue"
                              class="ml-2 inline-block w-4 font-bold"
                              :class="item.spellError ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'"
                            >
                              {{ item.spellError ? '✗' : '✓' }}
                            </span>
                          </template>
                        </div>
                      </td>
                      <td class="group relative whitespace-nowrap p-4">
                        <template v-if="!isTrainingModel || item.showSource">
                          <div>
                            <p v-for="w in item.word" :key="w">
                              <a
                                class="hover:underline"
                                :title="`在剑桥词典中查询 ${w}`"
                                target="_blank"
                                :href="`https://dictionary.cambridge.org/dictionary/english-chinese-simplified/${w}`"
                              >{{ w }}</a>
                            </p>
                            <div
                              class="absolute right-0 top-0 hidden h-100% items-center group-hover:flex"
                              @click="copyText(item)"
                            >
                              <i class="i-ph-copy block cursor-pointer px-4" title="复制单词" />
                            </div>
                          </div>
                        </template>
                        <button
                          v-else
                          type="button"
                          tabindex="-1"
                          class="inline-flex items-center gap-1 rounded bg-gray-100 px-2.5 py-1 text-xs text-gray-500 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                          @click="item.showSource = true"
                        >
                          <i class="i-ph-eye-bold inline-block" />
                          点击显示
                        </button>
                      </td>
                      <td style="font-style: italic; font-family: times;">
                        {{ item.pos }}
                      </td>
                      <td class="p-4">
                        <template v-if="!isTrainingModel">
                          {{ item.meaning }}
                        </template>
                        <template v-else>
                          <div
                            v-if="item.showMeaning"
                            class="cursor-pointer hover:opacity-75"
                            title="点击隐藏词义"
                            @click="item.showMeaning = false"
                          >
                            {{ item.meaning }}
                          </div>
                          <button
                            v-else
                            type="button"
                            tabindex="-1"
                            class="inline-flex items-center gap-1 rounded bg-gray-100 px-2.5 py-1 text-xs text-gray-500 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                            @click="item.showMeaning = true"
                          >
                            <i class="i-ph-eye-bold inline-block" />
                            点击显示
                          </button>
                        </template>
                      </td>
                      <td class="p-4">
                        {{ isTrainingModel ? '' : item.example }}
                      </td>
                      <td class="p-4">
                        {{ isTrainingModel ? '' : item.extra }}
                      </td>
                    </tr>
                  </template>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Card Footer -->
      <div v-if="isTrainingModel" class="flex flex-col justify-between gap-3 pt-4 sm:flex-row sm:items-center sm:pt-6">
        <p class="text-sm text-gray-700 dark:text-gray-300">
          {{ trainingStats }}
        </p>
        <div class="grid grid-cols-3 gap-2 sm:flex sm:flex-shrink-0">
          <button
            type="button"
            class="rounded-lg bg-gray-600 px-3 py-2.5 text-xs font-medium text-white sm:px-5 sm:text-sm hover:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-gray-300 dark:bg-gray-600 dark:hover:bg-gray-700 dark:focus:ring-gray-800"
            @click="resetTraining"
          >
            重置本页
          </button>
          <button
            type="button"
            class="rounded-lg bg-blue-700 px-3 py-2.5 text-xs font-medium text-white sm:px-5 sm:text-sm dark:bg-blue-600 hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
            @click="isOnlyShowErrors = !isOnlyShowErrors"
          >
            {{ isOnlyShowErrors ? '展示所有' : '仅看错词' }}
          </button>
          <button
            type="button"
            class="rounded-lg bg-blue-700 px-3 py-2.5 text-xs font-medium text-white sm:px-5 sm:text-sm dark:bg-blue-600 hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
            @click="copyAllError"
          >
            拷贝错词
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
