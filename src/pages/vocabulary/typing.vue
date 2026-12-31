<script setup lang="ts">
import { useLang } from '../../composables/lang'
import vocabulary from './vocabulary'

const { isEn } = useLang()

const t = computed(() => (isEn.value
  ? {
      title: 'Word Typing Practice',
      subtitle: 'Spell from audio or meaning; progress saves automatically',
      showWordSwitch: 'Show Word (Copy Mode)',
      autoPlaySwitch: 'Auto Audio',
      accuracy: 'Accuracy',
      wpm: 'WPM',
      progress: 'Progress',
      playWordBtn: 'Word',
      playSentenceBtn: '▶ Sent.',
      hideWordBtn: 'Hide Word',
      peekWordBtn: 'Peek Word',
      inputPlaceholder: 'Type spelling here...',
      prevBtn: '← Prev',
      restartBtn: 'Restart',
      nextBtn: 'Next →',
      confirmRestart: 'Restart this chapter from word 1? Saved progress for this chapter will be cleared.',
      finishTitle: 'Well done! Chapter completed 🎉',
      retryBtn: 'Practice Again',
    }
  : {
      title: '单词打字练习',
      subtitle: '听音或看释义拼写，输入正确自动切词并保存进度',
      showWordSwitch: '显示原词（跟打）',
      autoPlaySwitch: '自动播词',
      accuracy: '准确率',
      wpm: 'WPM',
      progress: '进度',
      playWordBtn: '播词',
      playSentenceBtn: '▶ 例句',
      hideWordBtn: '隐藏原词',
      peekWordBtn: '偷看原词',
      inputPlaceholder: '在此输入单词拼写...',
      prevBtn: '← 上一词',
      restartBtn: '重头开始',
      nextBtn: '跳过 / 下一词 →',
      confirmRestart: '确定要从本章第 1 个单词重新开始吗？（仅清空本章打字进度）',
      finishTitle: '太棒了！恭喜完成本章练习 🎉',
      retryBtn: '再练一次',
    }))

const CHAPTER_KEY = 'vocabulary_typing_chapter'
const PROGRESS_KEY = 'vocabulary_typing_progress_v1'

const chapters = Object.keys(vocabulary)
const selectedChapter = ref(localStorage.getItem(CHAPTER_KEY) || chapters[0])

const currentWordIndex = ref(0)
const userInput = ref('')
const startTime = ref<number | null>(null)
const wpm = ref(0)
const accuracy = ref(100)
const isFinished = ref(false)

const isShowWord = ref(false)
const isAutoPlay = ref(true)
const tempReveal = ref(false)
const inputRef = ref<HTMLInputElement | null>(null)

const words = computed(() => {
  const chapter = (vocabulary as any)[selectedChapter.value]
  if (!chapter)
    return []
  return chapter.words.flat()
})

const currentWordData = computed(() => words.value[currentWordIndex.value])
const currentWord = computed<string>(() => currentWordData.value?.word?.[0] || '')

// 本地存储：按章节独立保存打字进度（覆盖写入，不会越积越多）
interface ChapterTypingRecord {
  idx: number
  done: boolean
}

function readProgressStore(): Record<string, ChapterTypingRecord> {
  if (typeof window === 'undefined')
    return {}
  try {
    const raw = localStorage.getItem(PROGRESS_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? parsed : {}
  }
  catch {
    return {}
  }
}

function writeProgressStore(store: Record<string, ChapterTypingRecord>) {
  if (typeof window === 'undefined')
    return
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(store))
  }
  catch {
    // 忽略无痕模式或存储空间满时的异常
  }
}

function saveChapterProgress(chapterName = selectedChapter.value) {
  const store = readProgressStore()
  if (currentWordIndex.value > 0 || isFinished.value) {
    store[chapterName] = {
      idx: currentWordIndex.value,
      done: isFinished.value,
    }
  }
  else {
    delete store[chapterName]
  }
  writeProgressStore(store)
}

function loadChapterProgress(chapterName = selectedChapter.value) {
  clearNextTimer()
  const store = readProgressStore()
  const record = store[chapterName]
  const maxIndex = Math.max(0, words.value.length - 1)
  const savedIdx = typeof record?.idx === 'number' ? record.idx : 0

  currentWordIndex.value = Math.min(Math.max(0, savedIdx), maxIndex)
  isFinished.value = Boolean(record?.done && words.value.length > 0)
  userInput.value = ''
  startTime.value = null
  wpm.value = 0
  accuracy.value = 100
  tempReveal.value = false

  if (isAutoPlay.value && !isFinished.value)
    playWord()
  nextTick(() => {
    if (!isFinished.value)
      inputRef.value?.focus()
  })
}

let audio: HTMLAudioElement | null = null
let nextTimer: ReturnType<typeof setTimeout> | null = null

function clearNextTimer() {
  if (nextTimer) {
    clearTimeout(nextTimer)
    nextTimer = null
  }
}

function stopAllAudio() {
  if (audio) {
    audio.pause()
    audio.currentTime = 0
    audio = null
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window)
    window.speechSynthesis.cancel()
}

function speakWordFallback(word: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window))
    return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(word)
  utterance.lang = 'en-GB'
  utterance.rate = 0.95
  window.speechSynthesis.speak(utterance)
}

function playWord(word = currentWord.value) {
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
    if (audio === currentAudio && err?.name !== 'AbortError' && err?.name !== 'NotAllowedError')
      speakWordFallback(word)
  })
}

function playSentence() {
  const category = selectedChapter.value
  const word = currentWord.value
  if (!word)
    return
  stopAllAudio()
  const currentAudio = document.createElement('audio')
  currentAudio.src = `vocabulary/audio/${category}/${word}.mp3`
  audio = currentAudio
  currentAudio.play().catch(() => {})
}

function reset(skipConfirm = false) {
  if (!skipConfirm && (currentWordIndex.value > 0 || isFinished.value) && typeof window !== 'undefined') {
    if (!window.confirm(t.value.confirmRestart))
      return
  }
  clearNextTimer()
  currentWordIndex.value = 0
  userInput.value = ''
  startTime.value = null
  wpm.value = 0
  accuracy.value = 100
  isFinished.value = false
  tempReveal.value = false
  saveChapterProgress()
  if (isAutoPlay.value)
    playWord()
  nextTick(() => inputRef.value?.focus())
}

watch(selectedChapter, (newVal) => {
  localStorage.setItem(CHAPTER_KEY, newVal)
  loadChapterProgress(newVal)
})

function normalizeInput(s: string) {
  return s.replace(/[\u00A0\u2000-\u200B\u202F\u205F\u3000]/g, ' ')
}

function getCharStatus(index: number, char: string) {
  const typed = userInput.value.charAt(index)
  if (typed === '')
    return 'empty'
  return typed.toLowerCase() === char.toLowerCase() ? 'correct' : 'error'
}

function handleInput(e: Event) {
  if (!startTime.value)
    startTime.value = Date.now()

  const targetEl = e.target as HTMLInputElement
  const rawInput = targetEl.value
  const input = normalizeInput(rawInput)
  userInput.value = input
  if (rawInput !== input)
    targetEl.value = input

  const targetWord = currentWord.value
  let correctChars = 0
  for (let i = 0; i < input.length; i++) {
    if (targetWord[i] && input[i].toLowerCase() === targetWord[i].toLowerCase())
      correctChars++
  }
  accuracy.value = input.length > 0 ? Math.round((correctChars / input.length) * 100) : 100

  const timeElapsed = (Date.now() - startTime.value) / 1000 / 60
  if (timeElapsed > 0)
    wpm.value = Math.round((input.length / 5) / timeElapsed)

  if (targetWord && input.toLowerCase() === targetWord.toLowerCase()) {
    clearNextTimer()
    nextTimer = setTimeout(nextWord, 250)
  }
}

function nextWord() {
  clearNextTimer()
  if (currentWordIndex.value < words.value.length - 1) {
    currentWordIndex.value++
    userInput.value = ''
    startTime.value = null
    tempReveal.value = false
    saveChapterProgress()
    if (isAutoPlay.value)
      playWord()
    nextTick(() => inputRef.value?.focus())
  }
  else {
    isFinished.value = true
    saveChapterProgress()
  }
}

function prevWord() {
  clearNextTimer()
  if (currentWordIndex.value > 0) {
    currentWordIndex.value--
    userInput.value = ''
    startTime.value = null
    isFinished.value = false
    tempReveal.value = false
    saveChapterProgress()
    if (isAutoPlay.value)
      playWord()
    nextTick(() => inputRef.value?.focus())
  }
}

onMounted(() => {
  loadChapterProgress(selectedChapter.value)
})

onUnmounted(() => {
  clearNextTimer()
  stopAllAudio()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 px-3 py-5 sm:px-6 sm:py-10 dark:bg-gray-900 lg:px-8">
    <div class="mx-auto max-w-3xl">
      <!-- Header -->
      <div class="mb-5 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-2xl font-extrabold text-gray-900 sm:text-3xl dark:text-white">
            {{ t.title }}
          </h1>
          <p class="mt-1 text-xs text-gray-600 sm:text-sm dark:text-gray-400">
            {{ t.subtitle }}
          </p>
        </div>
        <select
          v-model="selectedChapter"
          class="block w-full border border-gray-300 rounded-lg bg-white p-2.5 text-base sm:w-52 sm:text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-blue-500"
        >
          <option
            v-for="c in chapters"
            :key="c"
            :value="c"
          >
            {{ c }}
          </option>
        </select>
      </div>

      <!-- Mode Switches -->
      <div class="mb-4 flex flex-wrap items-center gap-4 border border-gray-200 rounded-xl bg-white px-4 py-3 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <label class="inline-flex cursor-pointer items-center">
          <input v-model="isShowWord" type="checkbox" class="peer sr-only">
          <div class="peer relative h-6 w-11 flex-shrink-0 rounded-full bg-gray-200 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:border after:border-gray-300 dark:border-gray-600 after:rounded-full after:bg-white dark:bg-gray-700 peer-checked:bg-blue-600 after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white" />
          <span class="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">{{ t.showWordSwitch }}</span>
        </label>
        <label class="inline-flex cursor-pointer items-center">
          <input v-model="isAutoPlay" type="checkbox" class="peer sr-only">
          <div class="peer relative h-6 w-11 flex-shrink-0 rounded-full bg-gray-200 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:border after:border-gray-300 dark:border-gray-600 after:rounded-full after:bg-white dark:bg-gray-700 peer-checked:bg-blue-600 after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white" />
          <span class="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">{{ t.autoPlaySwitch }}</span>
        </label>
      </div>

      <!-- Stats -->
      <div class="mb-5 grid grid-cols-3 gap-2.5 sm:mb-8 sm:gap-4">
        <div class="border border-gray-200 rounded-xl bg-white p-3 text-center shadow-sm sm:p-4 dark:border-gray-700 dark:bg-gray-800">
          <div class="mb-1 text-xs uppercase tracking-wider text-gray-500">
            {{ t.accuracy }}
          </div>
          <div
            class="text-lg font-bold sm:text-2xl"
            :class="accuracy < 90 ? 'text-red-500' : 'text-green-500'"
          >
            {{ accuracy }}%
          </div>
        </div>
        <div class="border border-gray-200 rounded-xl bg-white p-3 text-center shadow-sm sm:p-4 dark:border-gray-700 dark:bg-gray-800">
          <div class="mb-1 text-xs uppercase tracking-wider text-gray-500">
            {{ t.wpm }}
          </div>
          <div class="text-lg font-bold text-blue-500 sm:text-2xl">
            {{ wpm }}
          </div>
        </div>
        <div class="border border-gray-200 rounded-xl bg-white p-3 text-center shadow-sm sm:p-4 dark:border-gray-700 dark:bg-gray-800">
          <div class="mb-1 text-xs uppercase tracking-wider text-gray-500">
            {{ t.progress }}
          </div>
          <div class="text-lg font-bold sm:text-2xl dark:text-white">
            {{ currentWordIndex + 1 }} / {{ words.length }}
          </div>
        </div>
      </div>

      <!-- Typing Card -->
      <div class="border border-gray-200 rounded-2xl bg-white p-4 shadow-lg sm:p-8 dark:border-gray-700 dark:bg-gray-800">
        <!-- Audio & Peek Bar -->
        <div class="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="inline-flex items-center gap-1.5 border border-gray-300 rounded-lg bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700 active:bg-gray-200 hover:bg-gray-100 sm:text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
              @click="playWord()"
            >
              <i class="i-ph-speaker-simple-high-bold inline-block text-base" />
              {{ t.playWordBtn }}
            </button>
            <button
              type="button"
              class="inline-flex items-center gap-1 border border-gray-300 rounded-lg bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700 active:bg-gray-200 hover:bg-gray-100 sm:text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
              @click="playSentence"
            >
              {{ t.playSentenceBtn }}
            </button>
          </div>
          <button
            v-if="!isShowWord"
            type="button"
            class="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-200 sm:text-sm dark:bg-gray-700 dark:text-gray-300"
            @click="tempReveal = !tempReveal"
          >
            <i :class="tempReveal ? 'i-ph-eye-slash-bold' : 'i-ph-eye-bold'" class="inline-block" />
            {{ tempReveal ? t.hideWordBtn : t.peekWordBtn }}
          </button>
        </div>

        <!-- Reference Word -->
        <div
          v-if="isShowWord || tempReveal"
          class="mb-4 text-center"
        >
          <span class="inline-block rounded-lg bg-blue-50 px-4 py-1.5 font-mono text-2xl font-bold tracking-wide text-blue-700 sm:text-3xl dark:bg-blue-900/40 dark:text-blue-300">
            {{ currentWord }}
          </span>
        </div>

        <!-- Letter-by-letter live feedback slots -->
        <div
          class="mb-5 flex flex-wrap items-center justify-center gap-1.5 px-1 sm:gap-2"
          @click="inputRef?.focus()"
        >
          <span
            v-for="(char, index) in currentWord"
            :key="index"
            class="inline-flex h-10 min-w-6 items-center justify-center border-b-2 px-0.5 font-mono text-2xl font-bold sm:h-12 sm:min-w-8 sm:text-4xl"
            :class="[
              char === ' '
                ? 'border-transparent min-w-4'
                : getCharStatus(index, char) === 'correct'
                  ? 'border-green-500 text-green-600 dark:text-green-400'
                  : getCharStatus(index, char) === 'error'
                    ? 'border-red-500 text-red-600 dark:text-red-400'
                    : 'border-gray-300 text-transparent dark:border-gray-600',
            ]"
          >
            {{ userInput.charAt(index) || (char === ' ' ? ' ' : '_') }}
          </span>
        </div>

        <!-- Visible, mobile-friendly input -->
        <div class="mx-auto mb-6 max-w-md">
          <input
            ref="inputRef"
            v-model="userInput"
            type="text"
            autocomplete="off"
            autocapitalize="none"
            autocorrect="off"
            spellcheck="false"
            enterkeyhint="next"
            :disabled="isFinished"
            :placeholder="t.inputPlaceholder"
            class="block w-full border border-gray-300 rounded-xl bg-gray-50 px-4 py-3 text-center font-mono text-base text-gray-900 sm:text-lg dark:border-gray-600 focus:border-blue-500 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            @input="handleInput"
          >
        </div>

        <!-- Meaning & Example -->
        <div class="w-full border-t border-gray-100 pt-5 text-center dark:border-gray-700">
          <div class="mb-2 text-lg font-medium text-gray-800 sm:text-xl dark:text-gray-200">
            <span
              style="font-style: italic; font-family: times;"
              class="mr-2 text-sm font-normal tracking-wide text-gray-400"
            >
              {{ currentWordData?.pos }}
            </span>
            {{ currentWordData?.meaning }}
          </div>
          <p class="mx-auto max-w-xl text-sm text-gray-500 italic sm:text-base dark:text-gray-400">
            {{ currentWordData?.example }}
          </p>
        </div>

        <!-- Navigation Buttons -->
        <div class="mt-6 flex items-center justify-between gap-2 border-t border-gray-100 pt-4 dark:border-gray-700">
          <button
            type="button"
            :disabled="currentWordIndex === 0"
            class="border border-gray-300 rounded-lg px-3 py-2 text-xs font-medium text-gray-700 disabled:cursor-not-allowed hover:bg-gray-100 disabled:opacity-40 sm:px-4 sm:text-sm dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            @click="prevWord"
          >
            {{ t.prevBtn }}
          </button>
          <button
            type="button"
            :disabled="currentWordIndex === 0 && !isFinished"
            class="border border-gray-300 rounded-lg px-3 py-2 text-xs font-medium text-gray-600 disabled:cursor-not-allowed hover:bg-gray-100 disabled:opacity-40 sm:px-4 sm:text-sm dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
            @click="reset(false)"
          >
            {{ t.restartBtn }}
          </button>
          <button
            type="button"
            class="border border-gray-300 rounded-lg px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100 sm:px-4 sm:text-sm dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            @click="nextWord"
          >
            {{ t.nextBtn }}
          </button>
        </div>
      </div>

      <!-- Finish Overlay -->
      <div
        v-if="isFinished"
        class="mt-6 rounded-2xl bg-blue-600 p-6 text-center text-white shadow-xl"
      >
        <h2 class="mb-2 text-xl font-bold sm:text-2xl">
          {{ t.finishTitle }}
        </h2>
        <button
          type="button"
          class="mt-3 rounded-full bg-white px-6 py-2 font-bold text-blue-600 transition-colors hover:bg-blue-50"
          @click="reset(true)"
        >
          {{ t.retryBtn }}
        </button>
      </div>
    </div>
  </div>
</template>
