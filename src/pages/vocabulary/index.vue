<!-- eslint-disable eslint-comments/no-unlimited-disable -->
<script setup generic="T extends any, O extends any">
import vocabulary from './vocabulary'

const CHAPTER_KEY = 'vocabulary_chapter'
const LANG_KEY = 'site_lang'
const PROGRESS_KEY = 'vocabulary_training_progress_v1'

const lang = ref(typeof window !== 'undefined' && localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'zh')

const t = computed(() => (lang.value === 'en'
  ? {
      selectChapter: 'Select chapter',
      flatView: 'All',
      groupView: 'Group',
      backToTop: 'Back to top',
      prevGroup: 'Prev',
      nextGroup: 'Next',
      prevGroupArrow: '← Prev Group',
      nextGroupArrow: 'Next Group →',
      selectGroup: 'Select group',
      groupShort: 'Group',
      chapterShort: 'Chapter',
      chapterErrorsShort: 'Errors',
      groupErrorsShort: 'Grp Err',
      toggleErrorsTitle: 'Toggle errors only',
      practiceMode: 'Practice',
      allMeanings: 'All Meanings',
      allWords: 'All Words',
      autoPlay: 'Auto Audio',
      showAllWords: 'Show All Words',
      doneLabel: 'Done',
      playWordBtn: 'Word',
      playWordTitle: 'Play word audio',
      playSentenceBtn: '▶ Sent.',
      playSentenceTitle: 'Play example audio',
      inputPlaceholder: 'Type spelling, Enter for next',
      showAllWithDetailBtn: 'Show All (Word / Meaning / Notes)',
      showWordMeaningBtn: 'Show Word & Meaning',
      showWordBtn: 'Show Word & Notes',
      showMeaningBtn: 'Show Meaning & Notes',
      showAllTitle: 'Show word, meaning & notes',
      hideAllTitle: 'Hide all',
      copyWordTitle: 'Copy word',
      hideMeaningTitle: 'Click to hide',
      clickToShow: 'Show All',
      expandDetailBtn: 'Show Example / Notes',
      collapseDetailBtn: 'Hide',
      exampleLabel: 'Example: ',
      extraLabel: 'Notes: ',
      colAudioSpell: 'Audio / Spell',
      colWord: 'Word',
      colPos: 'POS',
      colMeaning: 'Meaning',
      colExample: 'Example',
      colExtra: 'Notes',
      groupProgressTitle: 'Group',
      chapterProgressTitle: 'Chapter',
      resetGroup: 'Reset Group',
      resetChapter: 'Reset Chapter',
      confirmReset: 'Clear all saved practice progress for this entire chapter?',
      showAll: 'Show All',
      errorsOnly: 'Errors Only',
      copyErrors: 'Copy Errors',
      noErrorsChapter: 'No error words in this chapter',
    }
  : {
      selectChapter: '选择章节',
      flatView: '平铺',
      groupView: '按组',
      backToTop: '回到顶部',
      prevGroup: '上一组',
      nextGroup: '下一组',
      prevGroupArrow: '← 上一组',
      nextGroupArrow: '下一组 →',
      selectGroup: '选择分组',
      groupShort: '本组',
      chapterShort: '本章',
      chapterErrorsShort: '错词',
      groupErrorsShort: '组错',
      toggleErrorsTitle: '点击切换仅看错词',
      practiceMode: '练习模式',
      allMeanings: '全部词义',
      allWords: '全部原词',
      autoPlay: '自动播词',
      showAllWords: '展示全部单词',
      doneLabel: '已练',
      playWordBtn: '播词',
      playWordTitle: '播放单词发音',
      playSentenceBtn: '▶ 例句',
      playSentenceTitle: '播放原书例句音频',
      inputPlaceholder: '输入拼写，回车跳下一词',
      showAllWithDetailBtn: '显示全部（原词 / 词义 / 例句）',
      showWordMeaningBtn: '显示原词与词义',
      showWordBtn: '显示原词与例句',
      showMeaningBtn: '显示词义与例句',
      showAllTitle: '显示全部（原词、词义、例句）',
      hideAllTitle: '隐藏全部',
      copyWordTitle: '复制单词',
      hideMeaningTitle: '点击收起',
      clickToShow: '点击显示',
      expandDetailBtn: '展开例句 / 拓展',
      collapseDetailBtn: '收起',
      exampleLabel: '例句：',
      extraLabel: '拓展：',
      colAudioSpell: '音频 / 拼写',
      colWord: '原词',
      colPos: '词性',
      colMeaning: '词义',
      colExample: '例句',
      colExtra: '拓展',
      groupProgressTitle: '本组进度',
      chapterProgressTitle: '本章进度',
      resetGroup: '重置本组',
      resetChapter: '重置本章',
      confirmReset: '确定要清空当前整章已保存的练习进度吗？',
      showAll: '展示所有',
      errorsOnly: '仅看错词',
      copyErrors: '拷贝错词',
      noErrorsChapter: '当前章节暂无错词',
    }))

function hasText(val) {
  return Boolean(val && String(val).trim())
}

function hasDetail(item) {
  return hasText(item.example) || hasText(item.extra)
}

function formatGroupOption(idx, count) {
  return lang.value === 'en'
    ? `Group ${idx + 1} / ${allGroups.value.length} (${count} words)`
    : `第 ${idx + 1} / ${allGroups.value.length} 组（${count} 词）`
}

function formatChapterSummary(groupCount, wordCount) {
  return lang.value === 'en'
    ? `(${groupCount} groups, ${wordCount} words)`
    : `（${groupCount} 组 ${wordCount} 个词）`
}

function formatNoErrorsText() {
  if (isGroupMode.value) {
    return lang.value === 'en'
      ? `No error words in Group ${currentGroupIndex.value + 1}`
      : `第 ${currentGroupIndex.value + 1} 组暂无错词`
  }
  return t.value.noErrorsChapter
}

function formatViewChapterErrors(count) {
  return lang.value === 'en'
    ? `Switch to All (${count} chapter errors)`
    : `切到平铺查看本章 ${count} 个错词`
}

function formatMobileGroupTitle(groupIdx, count) {
  return lang.value === 'en'
    ? `Group ${groupIdx + 1} (${count} words)`
    : `第 ${groupIdx + 1} 组（共 ${count} 词）`
}

function formatDesktopGroupTitle(groupIdx, totalGroups, count) {
  return lang.value === 'en'
    ? `Group ${groupIdx + 1} / ${totalGroups} (${count} words)`
    : `第 ${groupIdx + 1} / ${totalGroups} 组（共 ${count} 词）`
}

function formatGroupCounter(groupIdx, totalGroups) {
  return lang.value === 'en'
    ? `Group ${groupIdx + 1} / ${totalGroups}`
    : `第 ${groupIdx + 1} / ${totalGroups} 组`
}

function formatCambridgeTitle(w) {
  return lang.value === 'en'
    ? `Look up "${w}" in Cambridge Dictionary`
    : `在剑桥词典中查询 ${w}`
}

function formatStatsDetail(correct, error, missing) {
  return lang.value === 'en'
    ? `(✓ ${correct} · ✗ ${error} · Left ${missing})`
    : `（正确 ${correct} · 错误 ${error} · 未练 ${missing}）`
}

function formatConfirmResetGroup() {
  return lang.value === 'en'
    ? `Clear saved practice progress for Group ${currentGroupIndex.value + 1}? Other groups will be kept.`
    : `确定要清空第 ${currentGroupIndex.value + 1} 组已保存的练习进度吗？（其他分组进度会保留）`
}

const isTrainingModel = ref(false)
const isShowMeaning = ref(false)
const isAutoPlayWordAudio = ref(true)
const isOnlyShowErrors = ref(false)
const isShowSource = ref(false)

// 默认平铺，可一键切换为按组显示
const isGroupMode = ref(false)
const currentGroupIndex = ref(0)
const copyFeedback = ref('')

// 手机端练习模式下，当前唯一完整展开例句与拓展的单词 ID（避免多张卡片同时拉长页面）
const activeMobileDetailId = ref(null)

const chapters = Object.keys(vocabulary)
const category = ref(localStorage.getItem(CHAPTER_KEY) || chapters[0])

const refVocabulary = reactive(vocabulary)
const chapterAudioRef = ref(null)
const listTopRef = ref(null)

// 本地自动保存与恢复练习进度（按章节存储）
function readProgressStore() {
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

function writeProgressStore(store) {
  if (typeof window === 'undefined')
    return
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(store))
  }
  catch {
    // 忽略无痕模式或存储空间满时的异常
  }
}

function restoreAllProgress() {
  const store = readProgressStore()
  for (const chapterName in refVocabulary) {
    const savedChapter = store[chapterName]
    if (!savedChapter || typeof savedChapter !== 'object')
      continue
    const groups = refVocabulary[chapterName]?.words || []
    for (const group of groups) {
      for (const item of group) {
        const record = savedChapter[String(item.id)]
        if (!record)
          continue
        item.inputValue = record.i || ''
        item.spellValue = record.s || ''
        item.spellError = Boolean(record.e)
        // 已拼对的单词恢复后自动展开原词与词义（手机端例句保持折叠胶囊，防止撑爆首屏）
        if (item.spellValue && !item.spellError) {
          item.showSource = true
          item.showMeaning = true
          if (hasDetail(item))
            item.showExtra = true
        }
      }
    }
  }
}

function saveChapterProgress(chapterName = category.value) {
  const chapter = refVocabulary[chapterName]
  if (!chapter)
    return
  const store = readProgressStore()
  const chapterData = {}
  for (const group of chapter.words || []) {
    for (const item of group) {
      if (item.spellValue) {
        chapterData[String(item.id)] = {
          i: item.inputValue || item.spellValue,
          s: item.spellValue,
          e: Boolean(item.spellError),
        }
      }
    }
  }
  if (Object.keys(chapterData).length > 0)
    store[chapterName] = chapterData
  else
    delete store[chapterName]
  writeProgressStore(store)
}

// 初始化时立刻恢复各章节已保存进度
restoreAllProgress()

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

// 练习模式下例句与拓展改为行下展开（保持 5 列不跳动）；普通模式下若无内容自动隐藏空列
const showExampleCol = computed(() => {
  if (isTrainingModel.value)
    return false
  return displayedGroups.value.some(g => g.words.some(item => hasText(item.example)))
})

const showExtraCol = computed(() => {
  if (isTrainingModel.value)
    return false
  return displayedGroups.value.some(g => g.words.some(item => hasText(item.extra)))
})

// 联动展开 / 收起：一次点击同步控制原词、词义、例句与拓展
function isItemFullyRevealed(item) {
  return Boolean(item.showSource && item.showMeaning && (!hasDetail(item) || item.showExtra))
}

function revealItemAll(item) {
  item.showSource = true
  item.showMeaning = true
  if (hasDetail(item)) {
    item.showExtra = true
    activeMobileDetailId.value = item.id
  }
}

function hideItemAll(item) {
  item.showSource = false
  item.showMeaning = false
  item.showExtra = false
  if (activeMobileDetailId.value === item.id)
    activeMobileDetailId.value = null
}

function toggleItemReveal(item) {
  if (isItemFullyRevealed(item))
    hideItemAll(item)
  else
    revealItemAll(item)
}

function onMeaningClick(item) {
  if (item.showSource)
    hideItemAll(item)
  else
    item.showMeaning = false
}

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

// 进度行右侧的答对数与错词数跟随当前视图（平铺看本章，按组看本组）
const activeCorrectCount = computed(() => (
  isGroupMode.value ? trainingProgress.value.groupCorrect : trainingProgress.value.chapterCorrect
))

const activeErrorCount = computed(() => (
  isGroupMode.value ? trainingProgress.value.groupError : trainingProgress.value.chapterError
))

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

function toggleOnlyShowErrors() {
  isOnlyShowErrors.value = !isOnlyShowErrors.value
  if (isOnlyShowErrors.value) {
    nextTick(() => {
      measureLayout()
      scrollToListTop()
    })
  }
}

watch(category, (newVal) => {
  localStorage.setItem(CHAPTER_KEY, newVal)
  currentGroupIndex.value = 0
  isOnlyShowErrors.value = false
  activeMobileDetailId.value = null
  stopWordAndSentenceAudio()
  nextTick(() => {
    measureLayout()
    scrollToTop()
  })
})

watch([isGroupMode, isTrainingModel, lang], () => {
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
  activeMobileDetailId.value = null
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

function onLangChange(ev) {
  lang.value = ev?.detail === 'en' ? 'en' : 'zh'
}

function onStorageChange(ev) {
  if (ev.key === LANG_KEY)
    lang.value = ev.newValue === 'en' ? 'en' : 'zh'
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
  window.addEventListener('resize', measureLayout)
  window.addEventListener('site-lang-change', onLangChange)
  window.addEventListener('storage', onStorageChange)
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
  window.removeEventListener('site-lang-change', onLangChange)
  window.removeEventListener('storage', onStorageChange)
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
    // 拼写正确后，自动展开原词、词义与例句/拓展
    if (!item.spellError)
      revealItemAll(item)
  }
  saveChapterProgress(category.value)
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
    : 'ml-3 inline-block w-44 rounded-lg border px-3 py-2 text-sm lg:w-52'

  const stateCls = {
    error: 'bg-red-50 border-red-500 text-red-900 placeholder-red-700 focus:ring-red-500 focus:border-red-500 dark:bg-gray-700 dark:text-red-400 dark:placeholder-red-500 dark:border-red-500',
    normal: 'bg-gray-50 border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500',
    success: 'bg-green-50 border-green-500 text-green-900 placeholder-green-700 focus:ring-green-500 focus:border-green-500 dark:bg-gray-700 dark:text-green-400 dark:placeholder-green-500 dark:border-green-500',
  }

  if (item.spellValue)
    return `${base} ${item.spellError ? stateCls.error : stateCls.success}`
  return `${base} ${stateCls.normal}`
}

// 仅重置当前分组进度，不影响本章其他分组
function resetGroupTraining() {
  const targetGroup = allGroups.value[currentGroupIndex.value]
  if (!targetGroup)
    return
  if (trainingProgress.value.groupDone > 0 && typeof window !== 'undefined') {
    if (!window.confirm(formatConfirmResetGroup()))
      return
  }
  for (const item of targetGroup) {
    item.inputValue = ''
    item.spellValue = ''
    item.spellError = false
    item.showSource = isShowSource.value
    item.showMeaning = isShowMeaning.value
    item.showExtra = false
    if (activeMobileDetailId.value === item.id)
      activeMobileDetailId.value = null
  }
  isOnlyShowErrors.value = false
  saveChapterProgress(category.value)
}

// 重置当前整章进度
function resetTraining() {
  if (trainingProgress.value.chapterDone > 0 && typeof window !== 'undefined') {
    if (!window.confirm(t.value.confirmReset))
      return
  }
  for (const group of allGroups.value) {
    for (const item of group) {
      item.inputValue = ''
      item.spellValue = ''
      item.spellError = false
      item.showSource = isShowSource.value
      item.showMeaning = isShowMeaning.value
      item.showExtra = false
    }
  }
  activeMobileDetailId.value = null
  isOnlyShowErrors.value = false
  saveChapterProgress(category.value)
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
    copyFeedback.value = t.value.noErrorsChapter
  }
  else {
    navigator.clipboard.writeText(errorWords.join('\n\n'))
    copyFeedback.value = lang.value === 'en'
      ? `Copied ${errorWords.length} chapter error words`
      : `已复制本章 ${errorWords.length} 个错词`
  }
  setTimeout(() => {
    copyFeedback.value = ''
  }, 2000)
}
</script>

<template>
  <div class="px-2 pt-3 sm:px-4 sm:pt-4 2xl:px-0">
    <!-- 真正固定在视口顶部的快捷工具栏（z-20，位于顶部导航下拉菜单之下） -->
    <div
      ref="toolbarRef"
      :style="{ top: `${headerHeight}px` }"
      class="fixed left-0 right-0 z-20 border-b border-gray-200 bg-white/95 shadow-sm backdrop-blur dark:border-gray-700 dark:bg-gray-800/95"
    >
      <div class="mx-auto max-w-screen-2xl px-2.5 py-2 space-y-1.5 sm:px-4">
        <!-- 第 1 行：紧凑章节选择 + 练习模式开关 + 平铺/按组 + 回到顶部 -->
        <div class="flex flex-nowrap items-center gap-1.5 sm:gap-2">
          <select
            v-model="category"
            :aria-label="t.selectChapter"
            class="min-w-0 flex-1 truncate border border-gray-300 rounded-lg bg-gray-50 px-2 py-1.5 text-xs font-medium text-gray-900 sm:max-w-52 sm:px-2.5 sm:text-sm dark:border-gray-600 focus:border-blue-500 dark:bg-gray-700 dark:text-white focus:ring-blue-500"
          >
            <option v-for="(_, k) in refVocabulary" :key="k" :value="k">
              {{ k }}
            </option>
          </select>

          <!-- 练习模式快捷按钮（与平铺/按组同款选中高亮风格，与下方开关双向同步） -->
          <button
            type="button"
            class="flex-shrink-0 whitespace-nowrap border rounded-lg px-2 py-1.5 text-xs font-medium transition-colors sm:px-2.5"
            :class="isTrainingModel
              ? 'border-blue-600 bg-blue-600 text-white'
              : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'"
            @click="isTrainingModel = !isTrainingModel"
          >
            {{ t.practiceMode }}
          </button>

          <div class="inline-flex flex-shrink-0 overflow-hidden border border-gray-300 rounded-lg text-xs font-medium dark:border-gray-600">
            <button
              type="button"
              class="whitespace-nowrap px-2 py-1.5 transition-colors sm:px-2.5"
              :class="!isGroupMode ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-200'"
              @click="toggleGroupMode(false)"
            >
              {{ t.flatView }}
            </button>
            <button
              type="button"
              class="whitespace-nowrap border-l border-gray-300 px-2 py-1.5 transition-colors sm:px-2.5 dark:border-gray-600"
              :class="isGroupMode ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-200'"
              @click="toggleGroupMode(true)"
            >
              {{ t.groupView }}
            </button>
          </div>

          <button
            type="button"
            :title="t.backToTop"
            class="flex-shrink-0 whitespace-nowrap border border-gray-300 rounded-lg bg-gray-50 px-2 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200 sm:px-2.5 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
            @click="scrollToTop"
          >
            ↑
          </button>
        </div>

        <!-- 第 2 行：按组翻组栏（仅按组模式显示） -->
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
            {{ t.prevGroup }}
          </button>
          <select
            :value="currentGroupIndex"
            :aria-label="t.selectGroup"
            class="min-w-0 flex-1 truncate border border-gray-300 rounded-md bg-gray-50 px-2 py-1 text-center text-xs font-medium text-gray-900 sm:max-w-xs dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            @change="setGroupIndex(Number($event.target.value))"
          >
            <option v-for="(g, idx) in allGroups" :key="idx" :value="idx">
              {{ formatGroupOption(idx, g.length) }}
            </option>
          </select>
          <button
            type="button"
            :disabled="currentGroupIndex >= allGroups.length - 1"
            class="flex-shrink-0 whitespace-nowrap border border-gray-300 rounded-md bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-700 disabled:cursor-not-allowed hover:bg-gray-200 disabled:opacity-40 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
            @click="setGroupIndex(currentGroupIndex + 1)"
          >
            {{ t.nextGroup }}
          </button>
        </div>

        <!-- 第 3 行：练习进度 + 融合错词数的“仅看错词”快捷开关 -->
        <div
          v-if="isTrainingModel"
          class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-gray-100 pt-1.5 text-xs dark:border-gray-700"
        >
          <div class="flex flex-wrap items-center gap-1.5">
            <span
              v-if="isGroupMode"
              class="rounded-full bg-blue-50 px-2 py-0.5 font-semibold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
            >
              {{ t.groupShort }} {{ trainingProgress.groupDone }}/{{ trainingProgress.groupTotal }}
            </span>
            <span class="rounded-full bg-gray-100 px-2 py-0.5 font-semibold text-gray-700 dark:bg-gray-700 dark:text-gray-200">
              {{ t.chapterShort }} {{ trainingProgress.chapterDone }}/{{ trainingProgress.chapterTotal }}
            </span>
          </div>

          <div class="flex items-center gap-2 font-medium">
            <span class="text-green-600 dark:text-green-400">✓ {{ activeCorrectCount }}</span>
            <button
              type="button"
              :title="t.toggleErrorsTitle"
              :aria-pressed="isOnlyShowErrors"
              class="inline-flex items-center gap-1 whitespace-nowrap border rounded-full px-2 py-0.5 text-xs font-semibold transition-colors"
              :class="isOnlyShowErrors
                ? 'border-red-600 bg-red-600 text-white shadow-sm'
                : activeErrorCount > 0
                  ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100 dark:border-red-800/70 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-900/50'
                  : 'border-gray-200 bg-gray-50 text-gray-500 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-700/70 dark:text-gray-400 dark:hover:bg-gray-600'"
              @click="toggleOnlyShowErrors"
            >
              <span>✗</span>
              <span>{{ isGroupMode ? t.groupErrorsShort : t.chapterErrorsShort }} {{ activeErrorCount }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 动态占位块：始终与上方固定工具栏保持一致高度 -->
    <div :style="{ height: `${toolbarHeight}px` }" />

    <div class="border border-gray-200 rounded-lg bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-6">
      <!-- 练习与显示开关（保留在此，与顶部快捷按钮保持同步） -->
      <div class="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
        <label class="inline-flex cursor-pointer items-center">
          <input v-model="isTrainingModel" type="checkbox" class="peer sr-only">
          <div
            class="peer relative h-6 w-11 flex-shrink-0 rounded-full bg-gray-200 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:border after:border-gray-300 dark:border-gray-600 after:rounded-full after:bg-white dark:bg-gray-700 peer-checked:bg-blue-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white dark:peer-focus:ring-blue-800 rtl:peer-checked:after:-translate-x-full"
          />
          <span class="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">{{ t.practiceMode }}</span>
        </label>
        <label v-if="isTrainingModel" class="inline-flex cursor-pointer items-center">
          <input v-model="isShowMeaning" type="checkbox" class="peer sr-only">
          <div
            class="peer relative h-6 w-11 flex-shrink-0 rounded-full bg-gray-200 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:border after:border-gray-300 dark:border-gray-600 after:rounded-full after:bg-white dark:bg-gray-700 peer-checked:bg-blue-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white dark:peer-focus:ring-blue-800 rtl:peer-checked:after:-translate-x-full"
          />
          <span class="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">{{ t.allMeanings }}</span>
        </label>
        <label v-if="isTrainingModel" class="inline-flex cursor-pointer items-center">
          <input v-model="isShowSource" type="checkbox" class="peer sr-only">
          <div
            class="peer relative h-6 w-11 flex-shrink-0 rounded-full bg-gray-200 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:border after:border-gray-300 dark:border-gray-600 after:rounded-full after:bg-white dark:bg-gray-700 peer-checked:bg-blue-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white dark:peer-focus:ring-blue-800 rtl:peer-checked:after:-translate-x-full"
          />
          <span class="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">{{ t.allWords }}</span>
        </label>
        <label v-if="isTrainingModel" class="inline-flex cursor-pointer items-center">
          <input v-model="isAutoPlayWordAudio" type="checkbox" class="peer sr-only">
          <div
            class="peer relative h-6 w-11 flex-shrink-0 rounded-full bg-gray-200 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:border after:border-gray-300 dark:border-gray-600 after:rounded-full after:bg-white dark:bg-gray-700 peer-checked:bg-blue-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white dark:peer-focus:ring-blue-800 rtl:peer-checked:after:-translate-x-full"
          />
          <span class="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">{{ t.autoPlay }}</span>
        </label>
      </div>

      <!-- 章节音频条：用 :key="category" 绑定，仅切换章节时重载 -->
      <div class="mt-4 flex flex-col gap-3 rounded-lg bg-gray-100 p-3 text-sm text-gray-900 sm:mt-5 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-4 dark:bg-gray-700 dark:text-white">
        <div class="flex flex-wrap items-baseline gap-x-2">
          <span class="text-base font-semibold sm:text-lg">{{ category }}</span>
          <span class="text-xs text-gray-600 sm:text-sm dark:text-gray-300">
            {{ formatChapterSummary(currentChapter.groupCount, currentChapter.wordCount) }}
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
        <p>{{ formatNoErrorsText() }}</p>
        <div class="mt-3 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            class="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
            @click="isOnlyShowErrors = false"
          >
            {{ t.showAllWords }}
          </button>
          <button
            v-if="isGroupMode && trainingProgress.chapterError > 0"
            type="button"
            class="rounded-lg border border-gray-300 px-3.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
            @click="toggleGroupMode(false)"
          >
            {{ formatViewChapterErrors(trainingProgress.chapterError) }}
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
            <span>{{ formatMobileGroupTitle(groupObj.groupIndex, groupObj.words.length) }}</span>
            <span v-if="isTrainingModel">
              {{ t.doneLabel }} {{ trainingProgress.groupDone }}/{{ trainingProgress.groupTotal }}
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
                  {{ t.playWordBtn }}
                </button>
                <button
                  type="button"
                  tabindex="-1"
                  class="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-gray-50 px-2.5 py-1.5 text-xs font-medium text-gray-700 active:bg-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
                  @click="playSentence(`vocabulary/audio/${category}/${item.word[0]}.mp3`)"
                >
                  {{ t.playSentenceBtn }}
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
                :placeholder="t.inputPlaceholder"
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

            <!-- 非练习模式：直接展示原词、词义、例句与拓展 -->
            <template v-if="!isTrainingModel">
              <div class="mt-3 flex items-start justify-between gap-2">
                <div class="min-w-0 flex-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <a
                    v-for="w in item.word"
                    :key="w"
                    class="text-lg font-bold text-gray-900 hover:underline dark:text-white"
                    :title="formatCambridgeTitle(w)"
                    target="_blank"
                    :href="`https://dictionary.cambridge.org/dictionary/english-chinese-simplified/${w}`"
                  >{{ w }}</a>
                </div>
                <button
                  type="button"
                  tabindex="-1"
                  :title="t.copyWordTitle"
                  class="flex-shrink-0 rounded p-1.5 text-gray-500 active:bg-gray-100 dark:text-gray-400 dark:active:bg-gray-700"
                  @click="copyText(item)"
                >
                  <i class="i-ph-copy block text-base" />
                </button>
              </div>

              <div class="mt-2 text-sm leading-relaxed text-gray-700 dark:text-gray-200">
                {{ item.meaning }}
              </div>

              <div v-if="hasDetail(item)" class="mt-2.5 border-t border-gray-100 pt-2.5 text-xs leading-relaxed text-gray-500 space-y-1.5 dark:border-gray-700 dark:text-gray-400">
                <p v-if="hasText(item.example)">
                  <span class="font-medium text-gray-600 dark:text-gray-300">{{ t.exampleLabel }}</span>{{ item.example }}
                </p>
                <p v-if="hasText(item.extra)">
                  <span class="font-medium text-gray-600 dark:text-gray-300">{{ t.extraLabel }}</span>{{ item.extra }}
                </p>
              </div>
            </template>

            <!-- 练习模式：合并未展开按钮 + 联动展开 + 例句/拓展手风琴收纳 -->
            <template v-else>
              <div v-if="!item.showSource && !item.showMeaning" class="mt-2.5">
                <button
                  type="button"
                  tabindex="-1"
                  class="inline-flex items-center gap-1.5 rounded-md bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600 active:bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
                  @click="revealItemAll(item)"
                >
                  <i class="i-ph-eye-bold inline-block" />
                  {{ hasDetail(item) ? t.showAllWithDetailBtn : t.showWordMeaningBtn }}
                </button>
              </div>

              <template v-else>
                <!-- 原词区 -->
                <div class="mt-2.5 flex items-start justify-between gap-2">
                  <div class="min-w-0 flex-1">
                    <div v-if="item.showSource" class="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <a
                        v-for="w in item.word"
                        :key="w"
                        class="text-lg font-bold text-gray-900 hover:underline dark:text-white"
                        :title="formatCambridgeTitle(w)"
                        target="_blank"
                        :href="`https://dictionary.cambridge.org/dictionary/english-chinese-simplified/${w}`"
                      >{{ w }}</a>
                    </div>
                    <button
                      v-else
                      type="button"
                      tabindex="-1"
                      class="inline-flex items-center gap-1.5 rounded-md bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600 active:bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
                      @click="revealItemAll(item)"
                    >
                      <i class="i-ph-eye-bold inline-block" />
                      {{ hasDetail(item) ? t.showWordBtn : t.showWordMeaningBtn }}
                    </button>
                  </div>

                  <div class="flex flex-shrink-0 items-center gap-1.5 pt-0.5">
                    <button
                      type="button"
                      tabindex="-1"
                      :title="t.hideAllTitle"
                      class="rounded p-1.5 text-gray-500 active:bg-gray-100 dark:text-gray-400 dark:active:bg-gray-700"
                      @click="hideItemAll(item)"
                    >
                      <i class="i-ph-eye-slash-bold block text-base" />
                    </button>
                    <button
                      v-if="item.showSource"
                      type="button"
                      tabindex="-1"
                      :title="t.copyWordTitle"
                      class="rounded p-1.5 text-gray-500 active:bg-gray-100 dark:text-gray-400 dark:active:bg-gray-700"
                      @click="copyText(item)"
                    >
                      <i class="i-ph-copy block text-base" />
                    </button>
                  </div>
                </div>

                <!-- 词义区 -->
                <div class="mt-2 text-sm leading-relaxed text-gray-700 dark:text-gray-200">
                  <div
                    v-if="item.showMeaning"
                    class="cursor-pointer rounded bg-gray-50 px-2.5 py-1.5 dark:bg-gray-700/60"
                    :title="t.hideMeaningTitle"
                    @click="onMeaningClick(item)"
                  >
                    {{ item.meaning }}
                  </div>
                  <button
                    v-else
                    type="button"
                    tabindex="-1"
                    class="inline-flex items-center gap-1.5 rounded-md bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600 active:bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
                    @click="revealItemAll(item)"
                  >
                    <i class="i-ph-eye-bold inline-block" />
                    {{ hasDetail(item) ? t.showMeaningBtn : t.showWordMeaningBtn }}
                  </button>
                </div>

                <!-- 例句与拓展区：仅当前最新答对/点开的词完整展开，其余自动折为单行小胶囊 -->
                <div v-if="item.showExtra && hasDetail(item)" class="mt-2">
                  <div
                    v-if="activeMobileDetailId === item.id"
                    class="rounded-md border border-blue-100 bg-blue-50/40 px-2.5 py-2 text-xs leading-relaxed text-gray-600 space-y-1 dark:border-blue-900/40 dark:bg-blue-950/20 dark:text-gray-300"
                  >
                    <div class="flex items-start justify-between gap-2">
                      <div class="min-w-0 flex-1 space-y-1">
                        <p v-if="hasText(item.example)">
                          <span class="font-semibold text-gray-700 dark:text-gray-200">{{ t.exampleLabel }}</span>{{ item.example }}
                        </p>
                        <p v-if="hasText(item.extra)">
                          <span class="font-semibold text-gray-700 dark:text-gray-200">{{ t.extraLabel }}</span>{{ item.extra }}
                        </p>
                      </div>
                      <button
                        type="button"
                        tabindex="-1"
                        class="flex-shrink-0 rounded px-1.5 py-0.5 text-xs text-blue-600 active:bg-blue-100 dark:text-blue-400"
                        @click="activeMobileDetailId = null"
                      >
                        {{ t.collapseDetailBtn }}
                      </button>
                    </div>
                  </div>

                  <button
                    v-else
                    type="button"
                    tabindex="-1"
                    class="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs text-gray-500 active:bg-gray-200 dark:border-gray-600 dark:bg-gray-700/70 dark:text-gray-300"
                    @click="activeMobileDetailId = item.id"
                  >
                    <span>▸</span>
                    {{ t.expandDetailBtn }}
                  </button>
                </div>
              </template>
            </template>
          </div>
        </template>
      </div>

      <!-- 电脑端表格（大于等于 768px 显示） -->
      <div v-show="hasVisibleWords" class="mt-4 hidden flex-col md:flex">
        <div
          v-if="isGroupMode"
          class="mb-2 flex items-center justify-between rounded-md bg-blue-50/70 px-4 py-2 text-sm font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
        >
          <span>{{ formatDesktopGroupTitle(currentGroupIndex, allGroups.length, displayedGroups[0]?.words.length || 0) }}</span>
          <span v-if="isTrainingModel">
            {{ t.groupShort }} {{ trainingProgress.groupDone }}/{{ trainingProgress.groupTotal }} · {{ t.chapterShort }} {{ trainingProgress.chapterDone }}/{{ trainingProgress.chapterTotal }}
          </span>
        </div>

        <div class="overflow-x-auto rounded-lg">
          <div class="inline-block min-w-full align-middle">
            <div class="overflow-hidden shadow sm:rounded-lg">
              <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-600">
                <thead class="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th class="w-14 px-4 py-3.5 text-left text-xs font-medium tracking-wider text-gray-500 dark:text-white">
                      #
                    </th>
                    <th
                      :class="isTrainingModel ? 'w-[36%] min-w-[320px]' : 'w-36'"
                      class="whitespace-nowrap px-4 py-3.5 text-left text-xs font-medium tracking-wider text-gray-500 dark:text-white"
                    >
                      {{ t.colAudioSpell }}
                    </th>
                    <th
                      :class="isTrainingModel ? 'w-[22%] min-w-[170px]' : 'min-w-[150px]'"
                      class="whitespace-nowrap px-6 py-3.5 text-left text-xs font-medium tracking-wider text-gray-500 dark:text-white"
                    >
                      {{ t.colWord }}
                    </th>
                    <th class="w-24 whitespace-nowrap px-6 py-3.5 text-left text-xs font-medium tracking-wider text-gray-500 dark:text-white">
                      {{ t.colPos }}
                    </th>
                    <th
                      :class="isTrainingModel ? 'min-w-[220px]' : 'min-w-[180px]'"
                      class="px-6 py-3.5 text-left text-xs font-medium tracking-wider text-gray-500 dark:text-white"
                    >
                      {{ t.colMeaning }}
                    </th>
                    <th
                      v-if="showExampleCol"
                      class="px-5 py-3.5 text-left text-xs font-medium tracking-wider text-gray-500 dark:text-white"
                    >
                      {{ t.colExample }}
                    </th>
                    <th
                      v-if="showExtraCol"
                      class="px-5 py-3.5 text-left text-xs font-medium tracking-wider text-gray-500 dark:text-white"
                    >
                      {{ t.colExtra }}
                    </th>
                  </tr>
                </thead>
                <tbody class="bg-white dark:bg-gray-800">
                  <template v-for="groupObj of displayedGroups" :key="`d_g_${groupObj.groupIndex}`">
                    <template v-for="item of groupObj.words" :key="item.id">
                      <tr
                        v-show="(isTrainingModel && (isOnlyShowErrors ? item.spellError : true)) || !isTrainingModel"
                        :id="`tr_${item.id}`"
                        :class="{ 'bg-gray-50 dark:bg-gray-700': item.id % 2 === 0, [`group-color-${groupObj.groupIndex % 15}`]: true }"
                        class="text-sm text-gray-900 dark:text-white"
                      >
                        <td class="px-4 py-4">
                          {{ item.id }}
                        </td>
                        <td class="whitespace-nowrap px-4 py-3.5">
                          <div class="flex items-center">
                            <i
                              class="i-ph-speaker-simple-high-bold inline-block cursor-pointer text-base hover:text-blue-600"
                              :title="t.playWordTitle"
                              @click="playWord(item.word[0])"
                            />
                            <button
                              type="button"
                              tabindex="-1"
                              :title="t.playSentenceTitle"
                              class="ml-2 inline-flex items-center rounded border border-gray-300 bg-gray-50 px-2 py-0.5 text-xs text-gray-700 hover:bg-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                              @click="playSentence(`vocabulary/audio/${category}/${item.word[0]}.mp3`)"
                            >
                              {{ t.playSentenceBtn }}
                            </button>

                            <template v-if="isTrainingModel">
                              <i
                                :class="`${isItemFullyRevealed(item) ? 'i-ph-eye-slash-bold' : 'i-ph-eye-bold'} inline-block cursor-pointer ml-3 hover:text-blue-600`"
                                :title="isItemFullyRevealed(item) ? t.hideAllTitle : t.showAllTitle"
                                @click="toggleItemReveal(item)"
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
                        <td class="group relative whitespace-nowrap px-6 py-4">
                          <template v-if="!isTrainingModel || item.showSource">
                            <div class="pr-8">
                              <p v-for="w in item.word" :key="w">
                                <a
                                  class="hover:underline"
                                  :title="formatCambridgeTitle(w)"
                                  target="_blank"
                                  :href="`https://dictionary.cambridge.org/dictionary/english-chinese-simplified/${w}`"
                                >{{ w }}</a>
                              </p>
                              <div
                                class="absolute right-1 top-0 hidden h-full items-center group-hover:flex"
                                @click="copyText(item)"
                              >
                                <i class="i-ph-copy block cursor-pointer px-2" :title="t.copyWordTitle" />
                              </div>
                            </div>
                          </template>
                          <button
                            v-else
                            type="button"
                            tabindex="-1"
                            class="inline-flex items-center gap-1 rounded bg-gray-100 px-2.5 py-1 text-xs text-gray-500 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                            @click="revealItemAll(item)"
                          >
                            <i class="i-ph-eye-bold inline-block" />
                            {{ t.clickToShow }}
                          </button>
                        </td>
                        <td class="whitespace-nowrap px-6 py-4" style="font-style: italic; font-family: times;">
                          {{ item.pos }}
                        </td>
                        <td class="px-6 py-4">
                          <template v-if="!isTrainingModel">
                            {{ item.meaning }}
                          </template>
                          <template v-else>
                            <div
                              v-if="item.showMeaning"
                              class="cursor-pointer hover:opacity-75"
                              :title="t.hideMeaningTitle"
                              @click="onMeaningClick(item)"
                            >
                              {{ item.meaning }}
                            </div>
                            <button
                              v-else
                              type="button"
                              tabindex="-1"
                              class="inline-flex items-center gap-1 rounded bg-gray-100 px-2.5 py-1 text-xs text-gray-500 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                              @click="revealItemAll(item)"
                            >
                              <i class="i-ph-eye-bold inline-block" />
                              {{ t.clickToShow }}
                            </button>
                          </template>
                        </td>
                        <td v-if="showExampleCol" class="px-5 py-4">
                          {{ item.example }}
                        </td>
                        <td v-if="showExtraCol" class="px-5 py-4">
                          {{ item.extra }}
                        </td>
                      </tr>

                      <!-- 电脑端练习模式扩展行：答对或手动联动展开且有例句/拓展时自动出现，不挤压上方 5 列 -->
                      <tr
                        v-if="isTrainingModel && item.showExtra && hasDetail(item)"
                        v-show="isOnlyShowErrors ? item.spellError : true"
                        :class="{ 'bg-gray-50/70 dark:bg-gray-700/60': item.id % 2 === 0, [`group-color-${groupObj.groupIndex % 15}`]: true }"
                        class="text-xs text-gray-600 dark:text-gray-300"
                      >
                        <td colspan="5" class="border-t border-dashed border-gray-200 px-6 py-2.5 dark:border-gray-600">
                          <div class="flex flex-col gap-1 pl-10 leading-relaxed">
                            <p v-if="hasText(item.example)">
                              <span class="font-semibold text-gray-700 dark:text-gray-200">{{ t.exampleLabel }}</span>{{ item.example }}
                            </p>
                            <p v-if="hasText(item.extra)">
                              <span class="font-semibold text-gray-700 dark:text-gray-200">{{ t.extraLabel }}</span>{{ item.extra }}
                            </p>
                          </div>
                        </td>
                      </tr>
                    </template>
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
          {{ t.prevGroupArrow }}
        </button>
        <span class="text-xs font-medium text-gray-500 sm:text-sm dark:text-gray-400">
          {{ formatGroupCounter(currentGroupIndex, allGroups.length) }}
        </span>
        <button
          type="button"
          :disabled="currentGroupIndex >= allGroups.length - 1"
          class="border border-gray-300 rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-700 disabled:cursor-not-allowed hover:bg-gray-100 disabled:opacity-40 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
          @click="setGroupIndex(currentGroupIndex + 1)"
        >
          {{ t.nextGroupArrow }}
        </button>
      </div>

      <!-- Card Footer -->
      <div v-if="isTrainingModel" class="mt-4 flex flex-col justify-between gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:items-center sm:pt-5 dark:border-gray-700">
        <div class="text-xs leading-relaxed text-gray-700 space-y-1 sm:text-sm dark:text-gray-300">
          <p v-if="isGroupMode">
            <span class="font-semibold text-blue-700 dark:text-blue-300">{{ t.groupProgressTitle }} {{ trainingProgress.groupDone }}/{{ trainingProgress.groupTotal }}</span>
            {{ formatStatsDetail(trainingProgress.groupCorrect, trainingProgress.groupError, trainingProgress.groupMissing) }}
          </p>
          <p>
            <span class="font-semibold">{{ t.chapterProgressTitle }} {{ trainingProgress.chapterDone }}/{{ trainingProgress.chapterTotal }}</span>
            {{ formatStatsDetail(trainingProgress.chapterCorrect, trainingProgress.chapterError, trainingProgress.chapterMissing) }}
          </p>
          <p v-if="copyFeedback" class="text-xs font-medium text-green-600 dark:text-green-400">
            {{ copyFeedback }}
          </p>
        </div>

        <div
          :class="isGroupMode ? 'grid-cols-2' : 'grid-cols-3'"
          class="grid gap-2 sm:flex sm:flex-wrap sm:flex-shrink-0"
        >
          <button
            v-if="isGroupMode"
            type="button"
            class="border border-gray-300 rounded-lg bg-white px-3 py-2.5 text-xs font-medium text-gray-700 sm:px-4 sm:text-sm hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 dark:focus:ring-gray-700"
            @click="resetGroupTraining"
          >
            {{ t.resetGroup }}
          </button>
          <button
            type="button"
            class="rounded-lg bg-gray-600 px-3 py-2.5 text-xs font-medium text-white sm:px-4 sm:text-sm hover:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-gray-300 dark:bg-gray-600 dark:hover:bg-gray-700 dark:focus:ring-gray-800"
            @click="resetTraining"
          >
            {{ t.resetChapter }}
          </button>
          <button
            type="button"
            class="rounded-lg bg-blue-700 px-3 py-2.5 text-xs font-medium text-white sm:px-4 sm:text-sm dark:bg-blue-600 hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
            @click="toggleOnlyShowErrors"
          >
            {{ isOnlyShowErrors ? t.showAll : t.errorsOnly }}
          </button>
          <button
            type="button"
            class="rounded-lg bg-blue-700 px-3 py-2.5 text-xs font-medium text-white sm:px-4 sm:text-sm dark:bg-blue-600 hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
            @click="copyAllError"
          >
            {{ t.copyErrors }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
