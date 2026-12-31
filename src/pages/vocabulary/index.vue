<!-- eslint-disable eslint-comments/no-unlimited-disable -->
<script setup generic="T extends any, O extends any">
import vocabulary from './vocabulary'

const CHAPTER_KEY = 'vocabulary_chapter'

const isTrainingModel = ref(false)
const isShowMeaning = ref(false)
const isAutoPlayWordAudio = ref(true)
const isOnlyShowErrors = ref(false)
const isShowSource = ref(false)

// 默认平铺，可一键切换为按组显示
const isGroupMode = ref(false)
const currentGroupIndex = ref(0)
const copyFeedback = ref('')

const chapters = Object.keys(vocabulary)
const category = ref(localStorage.getItem(CHAPTER_KEY) || chapters[0])

const refVocabulary = reactive(vocabulary)
const chapterAudioRef = ref(null)
const listTopRef = ref(null)

// 固定工具栏动态高度测量，避免与顶栏重叠或遮挡下方内容
const toolbarRef = ref(null)
const headerHeight = ref(60)
const toolbarHeight = ref(56)
let resizeObserver = null

function measureLayout() {
  const headerNav = document.querySelector('header > nav')
  if (headerNav) {
    const h = Math.round(headerNav.getBoundingClientRect().height)
    if (h > 0)
      headerHeight.value = h
  }
  if (toolbarRef.value) {
    const th = Math.round(toolbarRef.value.getBoundingClientRect().height)
    if (th > 0)
      toolbarHeight.value = th
  }
}

const currentChapter = computed(() => refVocabulary[category.value] || { words: [], groupCount: 0, wordCount: 0, audio: '' })
const allGroups = computed(() => currentChapter.value.words || [])

const displayedGroups = computed(() => {
  const groups = allGroups.value
  if (!isGroupMode.value)
    return groups.map((words, groupIndex) => ({ groupIndex, words }))
  const safeIndex = Math.min(Math.max(0, currentGroupIndex.value), Math.max(0, groups.length - 1))
  return groups[safeIndex] ? [{ groupIndex: safeIndex, words: groups[safeIndex] }] : []
})

// 实时计算本章与本组的练习进度（n/m）
const trainingProgress = computed(() => {
  let chapterDone = 0
  let chapterTotal = 0
  let chapterCorrect = 0
  let chapterError = 0

  let groupDone = 0
  let groupTotal = 0
  let groupCorrect = 0
  let groupError = 0

  const groups = allGroups.value
  groups.forEach((group, idx) => {
    for (const item of group) {
      chapterTotal++
      const isDone = Boolean(item.spellValue)
      const isErr = Boolean(item.spellError)
      if (isDone) {
        chapterDone++
        if (isErr)
          chapterError++
        else
          chapterCorrect++
      }

      if (idx === currentGroupIndex.value) {
        groupTotal++
        if (isDone) {
          groupDone++
          if (isErr)
            groupError++
          else
            groupCorrect++
        }
      }
    }
  })

  return {
    chapterDone,
    chapterTotal,
    chapterCorrect,
    chapterError,
    chapterMissing: chapterTotal - chapterDone,
    groupDone,
    groupTotal,
    groupCorrect,
    groupError,
    groupMissing: groupTotal - groupDone,
  }
})

const hasVisibleWords = computed(() => {
  if (!isTrainingModel.value || !isOnlyShowErrors.value)
    return true
  return displayedGroups.value.some(g => g.words.some(item => item.spellError))
})

function scrollToTop() {
  const mainEl = document.getElementById('main-content')
  if (mainEl && mainEl.scrollTop > 0)
    mainEl.scrollTo({ top: 0, behavior: 'smooth' })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function scrollToListTop() {
  if (!listTopRef.value) {
    scrollToTop()
    return
  }
  const offset = headerHeight.value + toolbarHeight.value + 12
  const mainEl = document.getElementById('main-content')
  if (mainEl && mainEl.scrollHeight > mainEl.clientHeight + 5) {
    const rect = listTopRef.value.getBoundingClientRect()
    const containerRect = mainEl.getBoundingClientRect()
    const targetTop = mainEl.scrollTop + (rect.top - containerRect.top) - offset
    mainEl.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' })
  }
  else {
    const targetTop = listTopRef.value.getBoundingClientRect().top + window.scrollY - offset
    window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' })
  }
}

watch(category, (newVal) => {
  localStorage.setItem(CHAPTER_KEY, newVal)
  currentGroupIndex.value = 0
  isOnlyShowErrors.value = false
  stopWordAndSentenceAudio()
  nextTick(() => {
    measureLayout()
    scrollToTop()
  })
})

watch([isGroupMode, isTrainingModel], () => {
  nextTick(measureLayout)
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

function setGroupIndex(idx) {
  const maxIdx = Math.max(0, allGroups.value.length - 1)
  currentGroupIndex.value = Math.min(Math.max(0, idx), maxIdx)
  nextTick(() => {
    measureLayout()
    scrollToListTop()
  })
}

function toggleGroupMode(enable) {
  isGroupMode.value = enable
  if (enable && currentGroupIndex.value >= allGroups.value.length)
    currentGroupIndex.value = 0
  nextTick(() => {
    measureLayout()
    scrollToListTop()
  })
}

function handleKeydown(ev) {
  if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(ev.target?.tagName))
    return
  if (['ArrowLeft', 'ArrowRight', ' '].includes(ev.key)) {
    const chapterEl = chapterAudioRef.value
    if (!chapterEl)
      return
    ev.preventDefault()
    if (ev.key === 'ArrowLeft')
      chapterEl.currentTime = Math.max(0, chapterEl.currentTime - 5)
    else if (ev.key === 'ArrowRight')
      chapterEl.currentTime = chapterEl.currentTime + 5
    else if (ev.key === ' ')
      chapterEl.paused ? chapterEl.play() : chapterEl.pause()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
  window.addEventListener('resize', measureLayout)
  measureLayout()
  nextTick(measureLayout)

  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(measureLayout)
    if (toolbarRef.value)
      resizeObserver.observe(toolbarRef.value)
    const headerNav = document.querySelector('header > nav')
    if (headerNav)
      resizeObserver.observe(headerNav)
  }
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('resize', measureLayout)
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
  stopWordAndSentenceAudio()
})

let audio = null

function stopWordAndSentenceAudio() {
  if (audio) {
    audio.pause()
    audio.currentTime = 0
    audio = null
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window)
    window.speechSynthesis.cancel()
}

function pauseChapterAudio() {
  if (chapterAudioRef.value && !chapterAudioRef.value.paused)
    chapterAudioRef.value.pause()
}

function onChapterAudioPlay() {
  stopWordAndSentenceAudio()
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
  pauseChapterAudio()
  stopWordAndSentenceAudio()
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
  pauseChapterAudio()
  stopWordAndSentenceAudio()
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
  for (const group of allGroups.value) {
    for (const item of group) {
      item.inputValue = ''
      item.spellValue = ''
      item.spellError = false
    }
  }
  isOnlyShowErrors.value = false
}

function copyAllError() {
  const errorWords = []
  for (const group of allGroups.value) {
    for (const item of group) {
      if (item.spellError)
        errorWords.push(`${item.word} ${item.pos} ${item.meaning}`)
    }
  }
  if (errorWords.length === 0) {
    copyFeedback.value = '当前章节暂无错词'
  }
  else {
    navigator.clipboard.writeText(errorWords.join('\n\n'))
    copyFeedback.value = `已复制 ${errorWords.length} 个错词`
  }
  setTimeout(() => {
    copyFeedback.value = ''
  }, 2000)
}
</script>

<template>
  <div class="px-2 pt-3 sm:px-4 sm:pt-4 2xl:px-0">
    <!-- 真正固定在视口顶部的快捷工具栏（不受父级 overflow-hidden 影响） -->
    <div
      ref="toolbarRef"
      :style="{ top: `${headerHeight}px` }"
      class="fixed left-0 right-0 z-20 border-b border-gray-200 bg-white/95 shadow-sm backdrop-blur dark:border-gray-700 dark:bg-gray-800/95"
    >
      <div class="mx-auto max-w-screen-2xl px-2.5 py-2 space-y-1.5 sm:px-4">
        <!-- 第 1 行：章节选择 + 平铺/按组 + 回到顶部（强制单行，不挤压） -->
        <div class="flex flex-nowrap items-center gap-1.5 sm:gap-2">
          <select
            v-model="category"
            aria-label="选择章节"
            class="min-w-0 flex-1 truncate border border-gray-300 rounded-lg bg-gray-50 px-2 py-1.5 text-sm font-medium text-gray-900 sm:max-w-xs sm:px-2.5 dark:border-gray-600 focus:border-blue-500 dark:bg-gray-700 dark:text-white focus:ring-blue-500"
          >
            <option v-for="(_, k) in refVocabulary" :key="k" :value="k">
              {{ k }}
            </option>
          </select>

          <div class="inline-flex flex-shrink-0 overflow-hidden border border-gray-300 rounded-lg text-xs font-medium dark:border-gray-600">
            <button
              type="button"
              class="whitespace-nowrap px-2.5 py-1.5 transition-colors"
              :class="!isGroupMode ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-200'"
              @click="toggleGroupMode(false)"
            >
              平铺
            </button>
            <button
              type="button"
              class="whitespace-nowrap border-l border-gray-300 px-2.5 py-1.5 transition-colors dark:border-gray-600"
              :class="isGroupMode ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-200'"
              @click="toggleGroupMode(true)"
            >
              按组
            </button>
          </div>

          <button
            type="button"
            title="回到顶部"
            class="flex-shrink-0 whitespace-nowrap border border-gray-300 rounded-lg bg-gray-50 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
            @click="scrollToTop"
          >
            ↑
          </button>
        </div>

        <!-- 第 2 行：按组翻组栏（独立一行，仅按组模式显示） -->
        <div
          v-if="isGroupMode"
          class="flex flex-nowrap items-center gap-1.5 border-t border-gray-100 pt-1.5 dark:border-gray-700"
        >
          <button
            type="button"
            :disabled="currentGroupIndex <= 0"
            class="flex-shrink-0 whitespace-nowrap border border-gray-300 rounded-md bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-700 disabled:cursor-not-allowed hover:bg-gray-200 disabled:opacity-40 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
            @click="setGroupIndex(currentGroupIndex - 1)"
          >
            上一组
          </button>
          <select
            :value="currentGroupIndex"
            aria-label="选择分组"
            class="min-w-0 flex-1 truncate border border-gray-300 rounded-md bg-gray-50 px-2 py-1 text-center text-xs font-medium text-gray-900 sm:max-w-xs dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            @change="setGroupIndex(Number($event.target.value))"
          >
            <option v-for="(g, idx) in allGroups" :key="idx" :value="idx">
              第 {{ idx + 1 }} / {{ allGroups.length }} 组（{{ g.length }} 词）
            </option>
          </select>
          <button
            type="button"
            :disabled="currentGroupIndex >= allGroups.length - 1"
            class="flex-shrink-0 whitespace-nowrap border border-gray-300 rounded-md bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-700 disabled:cursor-not-allowed hover:bg-gray-200 disabled:opacity-40 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
            @click="setGroupIndex(currentGroupIndex + 1)"
          >
            下一组
          </button>
        </div>

        <!-- 第 3 行：练习进度（独立一行，永远清晰可见不被遮挡） -->
        <div
          v-if="isTrainingModel"
          class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-gray-100 pt-1.5 text-xs dark:border-gray-700"
        >
          <div class="flex flex-wrap items-center gap-1.5">
            <span
              v-if="isGroupMode"
              class="rounded-full bg-blue-50 px-2 py-0.5 font-semibold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
            >
              本组 {{ trainingProgress.groupDone }}/{{ trainingProgress.groupTotal }}
            </span>
            <span class="rounded-full bg-gray-100 px-2 py-0.5 font-semibold text-gray-700 dark:bg-gray-700 dark:text-gray-200">
              本章 {{ trainingProgress.chapterDone }}/{{ trainingProgress.chapterTotal }}
            </span>
          </div>
          <div class="flex items-center gap-2 font-medium">
            <span class="text-green-600 dark:text-green-400">✓ {{ trainingProgress.chapterCorrect }}</span>
            <span class="text-red-600 dark:text-red-400">✗ {{ trainingProgress.chapterError }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 动态占位块：始终与上方固定工具栏保持一致高度，彻底防止正文/音频条被遮挡 -->
    <div :style="{ height: `${toolbarHeight}px` }" />

    <div class="border border-gray-200 rounded-lg bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-6">
      <!-- 练习与显示开关 -->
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

      <!-- 章节音频条：用 :key="category" 绑定，仅切换章节时重载 -->
      <div class="mt-4 flex flex-col gap-3 rounded-lg bg-gray-100 p-3 text-sm text-gray-900 sm:mt-5 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-4 dark:bg-gray-700 dark:text-white">
        <div class="flex flex-wrap items-baseline gap-x-2">
          <span class="text-base font-semibold sm:text-lg">{{ category }}</span>
          <span class="text-xs text-gray-600 sm:text-sm dark:text-gray-300">
            （{{ currentChapter.groupCount }} 组 {{ currentChapter.wordCount }} 个词）
          </span>
        </div>
        <audio
          :key="category"
          ref="chapterAudioRef"
          controls
          preload="metadata"
          class="chapter h-10 w-full sm:w-80"
          @play="onChapterAudioPlay"
        >
          <source :src="`vocabulary/audio/${currentChapter.audio}`" type="audio/mpeg">
        </audio>
      </div>

      <!-- 列表锚点 -->
      <div ref="listTopRef" />

      <!-- 仅看错词且当前视图无错词时的提示 -->
      <div
        v-if="!hasVisibleWords"
        class="mt-6 rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500 dark:border-gray-600 dark:text-gray-400"
      >
        <p>{{ isGroupMode ? `第 ${currentGroupIndex + 1} 组暂无错词` : '当前章节暂无错词' }}</p>
        <div class="mt-3 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            class="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
            @click="isOnlyShowErrors = false"
          >
            展示全部单词
          </button>
          <button
            v-if="isGroupMode && trainingProgress.chapterError > 0"
            type="button"
            class="rounded-lg border border-gray-300 px-3.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
            @click="toggleGroupMode(false)"
          >
            切到平铺查看本章 {{ trainingProgress.chapterError }} 个错词
          </button>
        </div>
      </div>

      <!-- 手机端卡片列表（小于 768px 显示） -->
      <div v-show="hasVisibleWords" class="mt-4 block space-y-3 md:hidden">
        <template v-for="groupObj of displayedGroups" :key="`m_g_${groupObj.groupIndex}`">
          <div
            v-if="isGroupMode"
            class="flex items-center justify-between rounded-md bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
          >
            <span>第 {{ groupObj.groupIndex + 1 }} 组（共 {{ groupObj.words.length }} 词）</span>
            <span v-if="isTrainingModel">
              已练 {{ trainingProgress.groupDone }}/{{ trainingProgress.groupTotal }}
            </span>
          </div>

          <div
            v-for="item of groupObj.words"
            v-show="(isTrainingModel && (isOnlyShowErrors ? item.spellError : true)) || !isTrainingModel"
            :key="`m_${item.id}`"
            :class="`group-color-${groupObj.groupIndex % 15}`"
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

      <!-- 电脑端表格（大于等于 768px 显示） -->
      <div v-show="hasVisibleWords" class="mt-4 hidden flex-col md:flex">
        <div
          v-if="isGroupMode"
          class="mb-2 flex items-center justify-between rounded-md bg-blue-50/70 px-4 py-2 text-sm font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
        >
          <span>第 {{ currentGroupIndex + 1 }} / {{ allGroups.length }} 组（共 {{ displayedGroups[0]?.words.length || 0 }} 词）</span>
          <span v-if="isTrainingModel">
            本组已练 {{ trainingProgress.groupDone }}/{{ trainingProgress.groupTotal }} · 本章已练 {{ trainingProgress.chapterDone }}/{{ trainingProgress.chapterTotal }}
          </span>
        </div>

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
                  <template v-for="groupObj of displayedGroups" :key="`d_g_${groupObj.groupIndex}`">
                    <tr
                      v-for="item of groupObj.words"
                      v-show="(isTrainingModel && (isOnlyShowErrors ? item.spellError : true)) || !isTrainingModel"
                      :id="`tr_${item.id}`"
                      :key="item.id"
                      :class="{ 'bg-gray-50 dark:bg-gray-700': item.id % 2 === 0, [`group-color-${groupObj.groupIndex % 15}`]: true }"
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

      <!-- 按组模式底部翻组栏 -->
      <div
        v-if="isGroupMode && allGroups.length > 1"
        class="mt-5 flex items-center justify-between gap-2 border-t border-gray-200 pt-4 dark:border-gray-700"
      >
        <button
          type="button"
          :disabled="currentGroupIndex <= 0"
          class="border border-gray-300 rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-700 disabled:cursor-not-allowed hover:bg-gray-100 disabled:opacity-40 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
          @click="setGroupIndex(currentGroupIndex - 1)"
        >
          ← 上一组
        </button>
        <span class="text-xs font-medium text-gray-500 sm:text-sm dark:text-gray-400">
          第 {{ currentGroupIndex + 1 }} / {{ allGroups.length }} 组
        </span>
        <button
          type="button"
          :disabled="currentGroupIndex >= allGroups.length - 1"
          class="border border-gray-300 rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-700 disabled:cursor-not-allowed hover:bg-gray-100 disabled:opacity-40 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
          @click="setGroupIndex(currentGroupIndex + 1)"
        >
          下一组 →
        </button>
      </div>

      <!-- Card Footer -->
      <div v-if="isTrainingModel" class="mt-4 flex flex-col justify-between gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:items-center sm:pt-5 dark:border-gray-700">
        <div class="text-xs leading-relaxed text-gray-700 space-y-1 sm:text-sm dark:text-gray-300">
          <p v-if="isGroupMode">
            <span class="font-semibold text-blue-700 dark:text-blue-300">本组进度 {{ trainingProgress.groupDone }}/{{ trainingProgress.groupTotal }}</span>
            （正确 {{ trainingProgress.groupCorrect }} · 错误 {{ trainingProgress.groupError }} · 未练 {{ trainingProgress.groupMissing }}）
          </p>
          <p>
            <span class="font-semibold">本章进度 {{ trainingProgress.chapterDone }}/{{ trainingProgress.chapterTotal }}</span>
            （正确 {{ trainingProgress.chapterCorrect }} · 错误 {{ trainingProgress.chapterError }} · 未练 {{ trainingProgress.chapterMissing }}）
          </p>
          <p v-if="copyFeedback" class="text-xs font-medium text-green-600 dark:text-green-400">
            {{ copyFeedback }}
          </p>
        </div>

        <div class="grid grid-cols-3 gap-2 sm:flex sm:flex-shrink-0">
          <button
            type="button"
            class="rounded-lg bg-gray-600 px-3 py-2.5 text-xs font-medium text-white sm:px-5 sm:text-sm hover:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-gray-300 dark:bg-gray-600 dark:hover:bg-gray-700 dark:focus:ring-gray-800"
            @click="resetTraining"
          >
            重置本章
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
