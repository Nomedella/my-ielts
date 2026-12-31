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
