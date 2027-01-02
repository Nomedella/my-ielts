<!-- eslint-disable eslint-comments/no-unlimited-disable -->
<script setup generic="T extends any, O extends any">
import vocabulary from './vocabulary'

const CHAPTER_KEY = 'vocabulary_chapter'
const LANG_KEY = 'site_lang'
const PROGRESS_KEY = 'vocabulary_training_progress_v1'
const FAVORITES_KEY = 'vocabulary_favorites_v1'
const FAVORITES_CHAPTER = '__FAVORITES__'
const FAVORITE_GROUP_SIZE = 20

const lang = ref(typeof window !== 'undefined' && localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'zh')

const t = computed(() => (lang.value === 'en'
  ? {
      selectChapter: 'Select chapter',
      favoritesName: '★ Favorites',
      favShort: 'Fav',
      favProgressTitle: 'Favorites',
      resetFavProgress: 'Reset Progress',
      confirmResetFav: 'Clear saved practice progress for all favorited words? (Your favorites list will be kept.)',
      addFavoriteTitle: 'Add to Favorites',
      removeFavoriteTitle: 'Remove from Favorites',
      copyBackupBtn: 'Copy Backup',
      importBackupBtn: 'Import',
      importPlaceholder: 'Paste exported backup text here...',
      mergeImportBtn: 'Merge Import',
      replaceImportBtn: 'Replace All',
      cancelBtn: 'Cancel',
      emptyFavoritesTitle: 'No favorited words yet',
      emptyFavoritesHint: 'Tap ☆ next to any word in any chapter to collect it here, or click Import above to restore a backup.',
      goFirstChapterBtn: 'Browse Chapters',
      noBackupToCopy: 'No favorites to back up yet',
      invalidBackup: 'Invalid backup format or no matching words found',
      confirmReplaceFav: 'Replace your current favorites list with the imported backup?',
      flatView: 'All',
      groupView: 'Group',
      backToTop: 'Back to top',
      prevGroup: 'Prev',
      nextGroup: 'Next',
      prevGroupTitle: 'Previous group (↑)',
      nextGroupTitle: 'Next group (↓)',
      prevGroupArrow: '↑ Prev Group',
      nextGroupArrow: 'Next Group ↓',
      selectGroup: 'Select group',
      groupShort: 'Group',
      chapterShort: 'Chapter',
      chapterErrorsShort: 'Errors',
      groupErrorsShort: 'Grp Err',
      toggleErrorsTitle: 'Toggle errors only',
      clearInputTitle: 'Clear input',
      clearErrorInputsBtn: 'Clear Error Inputs',
      errorInputsClearedBtn: 'Inputs Cleared',
      practiceMode: 'Practice',
      allMeanings: 'All Meanings',
      allWords: 'All Words',
      autoPlay: 'Auto Audio',
      showAllWords: 'Show All Words',
      doneLabel: 'Done',
      playWordBtn: 'Word',
      playWordTitle: 'Play word audio (Press 1 in input to replay)',
      playSentenceBtn: '▶ Sent.',
      playSentenceTitle: 'Play example audio',
      inputPlaceholder: 'Type spelling, Enter for next',
      inputTitle: 'Press 1 to replay audio, Enter for next',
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
      noErrorsFavorites: 'No error words in Favorites',
    }
  : {
      selectChapter: '选择章节',
      favoritesName: '★ 我的收藏',
      favShort: '收藏',
      favProgressTitle: '收藏进度',
      resetFavProgress: '重置进度',
      confirmResetFav: '确定要清空所有收藏单词的练习进度吗？（不会取消收藏）',
      addFavoriteTitle: '加入收藏本',
      removeFavoriteTitle: '取消收藏',
      copyBackupBtn: '复制备份',
      importBackupBtn: '导入恢复',
      importPlaceholder: '粘贴此前复制的收藏备份文本...',
      mergeImportBtn: '合并导入',
      replaceImportBtn: '覆盖导入',
      cancelBtn: '取消',
      emptyFavoritesTitle: '收藏本还是空的',
      emptyFavoritesHint: '在任意章节点击单词旁的 ☆ 即可加入这里；也可以点上方「导入恢复」从其他设备同步收藏。',
      goFirstChapterBtn: '去章节背词',
      noBackupToCopy: '当前还没有收藏单词可备份',
      invalidBackup: '备份格式无效，或未匹配到有效单词',
      confirmReplaceFav: '确定要用导入的备份覆盖当前的全部收藏吗？',
      flatView: '平铺',
      groupView: '按组',
      backToTop: '回到顶部',
      prevGroup: '上一组',
      nextGroup: '下一组',
      prevGroupTitle: '上一组（快捷键 ↑）',
      nextGroupTitle: '下一组（快捷键 ↓）',
      prevGroupArrow: '↑ 上一组',
      nextGroupArrow: '下一组 ↓',
      selectGroup: '选择分组',
      groupShort: '本组',
      chapterShort: '本章',
      chapterErrorsShort: '错词',
      groupErrorsShort: '组错',
      toggleErrorsTitle: '点击切换仅看错词',
      clearInputTitle: '清空输入',
      clearErrorInputsBtn: '清空错词输入',
      errorInputsClearedBtn: '输入已清空',
      practiceMode: '练习模式',
      allMeanings: '全部词义',
      allWords: '全部原词',
      autoPlay: '自动播词',
      showAllWords: '展示全部单词',
      doneLabel: '已练',
      playWordBtn: '播词',
      playWordTitle: '播放单词发音（输入框内按 1 重播）',
      playSentenceBtn: '▶ 例句',
      playSentenceTitle: '播放原书例句音频',
      inputPlaceholder: '输入拼写，回车跳下一词',
      inputTitle: '按 1 重播单词发音，回车跳下一词',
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
      noErrorsFavorites: '收藏本中暂无错词',
    }))

function hasText(val) {
  return Boolean(val && String(val).trim())
}

function hasDetail(item) {
  return hasText(item.example) || hasText(item.extra)
}

function formatFavoritesOption(count) {
  return `${t.value.favoritesName} (${count})`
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

function formatErrorsBannerText() {
  if (isGroupMode.value) {
    return lang.value === 'en'
      ? `Group ${currentGroupIndex.value + 1} Errors: ${activeErrorCount.value}`
      : `本组错词 ${activeErrorCount.value} 个`
  }
  if (isFavoritesView.value) {
    return lang.value === 'en'
      ? `Favorite Errors: ${activeErrorCount.value}`
      : `收藏本错词 ${activeErrorCount.value} 个`
  }
  return lang.value === 'en'
    ? `Chapter Errors: ${activeErrorCount.value}`
    : `本章错词 ${activeErrorCount.value} 个`
}

function formatNoErrorsText() {
  if (isGroupMode.value) {
    return lang.value === 'en'
      ? `No error words in Group ${currentGroupIndex.value + 1}`
      : `第 ${currentGroupIndex.value + 1} 组暂无错词`
  }
  return isFavoritesView.value ? t.value.noErrorsFavorites : t.value.noErrorsChapter
}

function formatViewChapterErrors(count) {
  if (isFavoritesView.value) {
    return lang.value === 'en'
      ? `Switch to All (${count} favorite errors)`
      : `切到平铺查看收藏本 ${count} 个错词`
  }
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

// 手机端练习模式下，当前唯一完整展开例句与拓展的单词 Key（跨章节唯一）
const activeMobileDetailKey = ref(null)

// 收藏备份/导入面板状态
const showImportPanel = ref(false)
const importText = ref('')
const backupFeedback = ref('')
const backupFeedbackType = ref('success')

const chapters = Object.keys(vocabulary)
const savedChapter = typeof window !== 'undefined' ? localStorage.getItem(CHAPTER_KEY) : ''
const category = ref(
  savedChapter === FAVORITES_CHAPTER || chapters.includes(savedChapter)
    ? savedChapter
    : chapters[0],
)

const refVocabulary = reactive(vocabulary)
const chapterAudioRef = ref(null)
const listTopRef = ref(null)

// 为每个词条标记来源章节并建立跨章节 O(1) 索引，确保收藏本内音频、进度与重置精准回写原章节
const itemByKey = new Map()
for (const chapterName in refVocabulary) {
  for (const group of refVocabulary[chapterName]?.words || []) {
    for (const item of group) {
      item._chapter = chapterName
      itemByKey.set(`${chapterName}::${item.id}`, item)
    }
  }
}

function getItemKey(item) {
  return `${item._chapter || category.value}::${item.id}`
}

// 收藏本本地存储（保存去重后的跨章节 Key 数组）
function readFavoritesStore() {
  if (typeof window === 'undefined')
    return []
  try {
    const raw = localStorage.getItem(FAVORITES_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed))
      return []
    return Array.from(new Set(parsed.filter(k => typeof k === 'string' && itemByKey.has(k))))
  }
  catch {
    return []
  }
}

function writeFavoritesStore(list) {
  if (typeof window === 'undefined')
    return
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(list))
  }
  catch {
    // 忽略无痕模式或存储空间满时的异常
  }
}

const favoriteKeys = ref(readFavoritesStore())
const favoriteSet = computed(() => new Set(favoriteKeys.value))
const favoriteCount = computed(() => favoriteKeys.value.length)
const isFavoritesView = computed(() => category.value === FAVORITES_CHAPTER)

function isFavorite(item) {
  return favoriteSet.value.has(getItemKey(item))
}

function toggleFavorite(item) {
  const key = getItemKey(item)
  if (favoriteSet.value.has(key)) {
    favoriteKeys.value = favoriteKeys.value.filter(k => k !== key)
  }
  else {
    favoriteKeys.value = [...favoriteKeys.value, key]
  }
  writeFavoritesStore(favoriteKeys.value)
}

let backupFeedbackTimer = null
function showBackupNotice(msg, type = 'success') {
  backupFeedback.value = msg
  backupFeedbackType.value = type
  if (backupFeedbackTimer)
    clearTimeout(backupFeedbackTimer)
  backupFeedbackTimer = setTimeout(() => {
    backupFeedback.value = ''
  }, 3000)
}

async function copyStringToClipboard(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    }
    catch {
      // 降级到传统方式
    }
  }
  if (typeof document === 'undefined')
    return false
  const ta = document.createElement('textarea')
  ta.value = text
  ta.setAttribute('readonly', '')
  ta.style.position = 'fixed'
  ta.style.opacity = '0'
  document.body.appendChild(ta)
  ta.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  }
  catch {
    ok = false
  }
  document.body.removeChild(ta)
  return ok
}

async function copyFavoritesBackup() {
  if (favoriteKeys.value.length === 0) {
    showBackupNotice(t.value.noBackupToCopy, 'error')
    return
  }
  const payload = JSON.stringify({ v: 1, favorites: favoriteKeys.value })
  const copied = await copyStringToClipboard(payload)
  if (copied) {
    showBackupNotice(
      lang.value === 'en'
        ? `Copied backup (${favoriteKeys.value.length} words)`
        : `已复制 ${favoriteKeys.value.length} 个收藏词的备份码`,
      'success',
    )
  }
  else {
    // 剪贴板受限时直接填入输入框方便手动复制
    importText.value = payload
    showImportPanel.value = true
    showBackupNotice(
      lang.value === 'en'
        ? 'Please copy the backup text manually from the box below'
        : '请从下方文本框手动全选复制备份码',
      'error',
    )
  }
}

function importFavoritesBackup(mode = 'merge') {
  const raw = importText.value.trim()
  if (!raw) {
    showBackupNotice(t.value.invalidBackup, 'error')
    return
  }
  let parsed = null
  try {
    parsed = JSON.parse(raw)
  }
  catch {
    showBackupNotice(t.value.invalidBackup, 'error')
    return
  }
  const candidateList = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.favorites)
      ? parsed.favorites
      : null

  if (!candidateList) {
    showBackupNotice(t.value.invalidBackup, 'error')
    return
  }

  const validImported = Array.from(new Set(candidateList.filter(k => typeof k === 'string' && itemByKey.has(k))))
  if (validImported.length === 0) {
    showBackupNotice(t.value.invalidBackup, 'error')
    return
  }

  if (mode === 'replace') {
    if (favoriteKeys.value.length > 0 && typeof window !== 'undefined') {
      if (!window.confirm(t.value.confirmReplaceFav))
        return
    }
    favoriteKeys.value = validImported
    writeFavoritesStore(favoriteKeys.value)
    importText.value = ''
    showImportPanel.value = false
    showBackupNotice(
      lang.value === 'en'
        ? `Replaced with ${validImported.length} favorited words`
        : `已覆盖导入 ${validImported.length} 个收藏词`,
      'success',
    )
  }
  else {
    const beforeCount = favoriteKeys.value.length
    const merged = Array.from(new Set([...favoriteKeys.value, ...validImported]))
    const addedCount = merged.length - beforeCount
    favoriteKeys.value = merged
    writeFavoritesStore(favoriteKeys.value)
    importText.value = ''
    showImportPanel.value = false
    showBackupNotice(
      lang.value === 'en'
        ? `Merged backup: ${addedCount} new words added (${merged.length} total)`
        : `合并成功：新增 ${addedCount} 个收藏词（共 ${merged.length} 个）`,
      'success',
    )
  }
}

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
        item.inputValue = typeof record.i === 'string' ? record.i : ''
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
          i: typeof item.inputValue === 'string' ? item.inputValue : '',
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

const favoriteGroups = computed(() => {
  const items = favoriteKeys.value.map(k => itemByKey.get(k)).filter(Boolean)
  const groups = []
  for (let i = 0; i < items.length; i += FAVORITE_GROUP_SIZE)
    groups.push(items.slice(i, i + FAVORITE_GROUP_SIZE))
  return groups
})

const currentChapter = computed(() => {
  if (isFavoritesView.value) {
    return {
      words: favoriteGroups.value,
      groupCount: favoriteGroups.value.length,
      wordCount: favoriteCount.value,
      audio: '',
    }
  }
  return refVocabulary[category.value] || { words: [], groupCount: 0, wordCount: 0, audio: '' }
})

const allGroups = computed(() => currentChapter.value.words || [])

watch(() => allGroups.value.length, (len) => {
  if (len === 0)
    currentGroupIndex.value = 0
  else if (currentGroupIndex.value >= len)
    currentGroupIndex.value = len - 1
})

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
    activeMobileDetailKey.value = getItemKey(item)
  }
}

function hideItemAll(item) {
  item.showSource = false
  item.showMeaning = false
  item.showExtra = false
  if (activeMobileDetailKey.value === getItemKey(item))
    activeMobileDetailKey.value = null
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

// 实时计算本章（或收藏本）与本组的练习进度（n/m）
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

// 进度行右侧的答对数与错词数跟随当前视图（平铺看本章/收藏本，按组看本组）
const activeCorrectCount = computed(() => (
  isGroupMode.value ? trainingProgress.value.groupCorrect : trainingProgress.value.chapterCorrect
))

const activeErrorCount = computed(() => (
  isGroupMode.value ? trainingProgress.value.groupError : trainingProgress.value.chapterError
))

const isFavoritesEmpty = computed(() => isFavoritesView.value && favoriteCount.value === 0)

const hasVisibleWords = computed(() => {
  if (isFavoritesEmpty.value)
    return false
  if (!isTrainingModel.value || !isOnlyShowErrors.value)
    return true
  return displayedGroups.value.some(g => g.words.some(item => item.spellError))
})

// 当前视图的错词中，是否还有未清空的错误输入文本
const hasClearableErrorInputs = computed(() => {
  if (!isTrainingModel.value || !isOnlyShowErrors.value)
    return false
  return displayedGroups.value.some(g => g.words.some(item => item.spellError && Boolean(item.inputValue)))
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
  activeMobileDetailKey.value = null
  showImportPanel.value = false
  stopWordAndSentenceAudio()
  nextTick(() => {
    measureLayout()
    scrollToTop()
  })
})

watch([isGroupMode, isTrainingModel, lang, favoriteCount], () => {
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

function setGroupIndex(idx, autoFocusInput = false) {
  const maxIdx = Math.max(0, allGroups.value.length - 1)
  currentGroupIndex.value = Math.min(Math.max(0, idx), maxIdx)
  activeMobileDetailKey.value = null
  nextTick(() => {
    measureLayout()
    scrollToListTop()
    if (autoFocusInput && isTrainingModel.value) {
      const firstInput = Array.from(document.querySelectorAll('input[data-vocab-input]'))
        .find(el => el.offsetParent !== null)
      if (firstInput)
        firstInput.focus({ preventScroll: true })
    }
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
  if (ev.metaKey || ev.ctrlKey || ev.altKey)
    return
  const tag = ev.target?.tagName
  if (['INPUT', 'TEXTAREA', 'SELECT', 'AUDIO'].includes(tag))
    return

  // 按组模式下：↑ / ↓ 切换上一组 / 下一组
  if (isGroupMode.value && (ev.key === 'ArrowUp' || ev.key === 'ArrowDown')) {
    ev.preventDefault()
    if (ev.key === 'ArrowUp' && currentGroupIndex.value > 0)
      setGroupIndex(currentGroupIndex.value - 1)
    else if (ev.key === 'ArrowDown' && currentGroupIndex.value < allGroups.value.length - 1)
      setGroupIndex(currentGroupIndex.value + 1)
    return
  }

  if (tag === 'BUTTON')
    return

  // 其他按键功能保持不变：← / → 控制章节音频进度，空格控制音频播放/暂停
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
  else if (ev.key === FAVORITES_KEY)
    favoriteKeys.value = readFavoritesStore()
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
  if (backupFeedbackTimer)
    clearTimeout(backupFeedbackTimer)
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

// 统一使用词条所属原章节拼接音频路径，收藏本内也能正常播原书例句
function playSentence(item) {
  const chapterName = item._chapter || category.value
  const word = item.word?.[0]
  if (!chapterName || !word || chapterName === FAVORITES_CHAPTER)
    return
  pauseChapterAudio()
  stopWordAndSentenceAudio()
  const currentAudio = document.createElement('audio')
  currentAudio.src = `vocabulary/audio/${chapterName}/${word}.mp3`
  audio = currentAudio
  currentAudio.play().catch(() => {})
}

function copyText(item) {
  const text = `${item.word} ${item.pos} ${item.meaning}`
  copyStringToClipboard(text)
}

function judgeItem(item) {
  const spellValue = (item.inputValue || '').toLowerCase().trim()
  if (spellValue.length < 1) {
    // 仅看错词模式下，空框失焦保留错词状态与红框，避免点击播词等操作导致错词消失
    if (isOnlyShowErrors.value && item.spellError) {
      saveChapterProgress(item._chapter || category.value)
      return
    }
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
  saveChapterProgress(item._chapter || category.value)
}

// 单个输入框内嵌 × 清空：清掉输入文字并保持/回到聚焦；仅看错词模式下保留错词标记
function clearSingleInput(e, item) {
  item.inputValue = ''
  if (isOnlyShowErrors.value && item.spellError)
    saveChapterProgress(item._chapter || category.value)
  const inputEl = e.currentTarget?.parentElement?.querySelector('input[data-vocab-input]')
  if (inputEl && document.activeElement !== inputEl)
    inputEl.focus()
}

// 批量清空当前视图所有错词的输入内容（保留错词标记与红框，方便逐词重打）
function clearAllErrorInputs() {
  const affectedChapters = new Set()
  for (const groupObj of displayedGroups.value) {
    for (const item of groupObj.words) {
      if (item.spellError && item.inputValue) {
        item.inputValue = ''
        if (item._chapter)
          affectedChapters.add(item._chapter)
      }
    }
  }
  if (affectedChapters.size > 0) {
    for (const ch of affectedChapters)
      saveChapterProgress(ch)
  }
  // 电脑端自动聚焦第 1 个错词输入框直接开打；手机端不强弹键盘以免遮挡视野
  nextTick(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      const firstInput = Array.from(document.querySelectorAll('input[data-vocab-input]'))
        .find(el => el.offsetParent !== null)
      if (firstInput)
        firstInput.focus({ preventScroll: true })
    }
  })
}

function onInputKeydown(e, item) {
  e.stopPropagation()
  if (e.key === 'Escape') {
    e.target.blur()
    return
  }
  // 输入框内按数字键 1 重播当前单词发音（放行 Cmd/Ctrl/Alt 组合键，避免影响浏览器快捷键）
  if (e.key === '1' && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault()
    playWord(item.word[0])
    return
  }
  if (e.key === 'Enter') {
    e.preventDefault()
    const normalized = (item.inputValue || '').toLowerCase().trim()
    const alreadyJudgedSame = Boolean(normalized && item.spellValue === normalized)
    judgeItem(item)
    const inputs = Array.from(document.querySelectorAll('input[data-vocab-input]'))
      .filter(el => el.offsetParent !== null)
    const idx = inputs.indexOf(e.target)
    if (idx !== -1 && idx + 1 < inputs.length) {
      inputs[idx + 1].focus()
    }
    else if (isGroupMode.value && alreadyJudgedSame && currentGroupIndex.value < allGroups.value.length - 1) {
      // 本组最后一个词已判分且未修改时，再按一次回车自动切到下一组并聚焦首词
      setGroupIndex(currentGroupIndex.value + 1, true)
    }
  }
}

function onInputFocusIn(word) {
  if (isAutoPlayWordAudio.value)
    playWord(word)
}

function getInputStyleClass(item, isMobile = false) {
  const pad = item.inputValue ? (isMobile ? 'pl-3 pr-9' : 'pl-3 pr-8') : 'px-3'
  const base = isMobile
    ? `w-full rounded-lg border py-2 text-base ${pad}`
    : `inline-block w-44 rounded-lg border py-2 text-sm lg:w-52 ${pad}`

  const stateCls = {
    error: 'bg-red-50 border-red-500 text-red-900 placeholder-red-700 focus:ring-red-500 focus:border-red-500 dark:bg-gray-700 dark:text-red-400 dark:placeholder-red-500 dark:border-red-500',
    normal: 'bg-gray-50 border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500',
    success: 'bg-green-50 border-green-500 text-green-900 placeholder-green-700 focus:ring-green-500 focus:border-green-500 dark:bg-gray-700 dark:text-green-400 dark:placeholder-green-500 dark:border-green-500',
  }

  if (item.spellValue)
    return `${base} ${item.spellError ? stateCls.error : stateCls.success}`
  return `${base} ${stateCls.normal}`
}

// 仅重置当前分组进度，不影响本章/收藏本其他分组
function resetGroupTraining() {
  const targetGroup = allGroups.value[currentGroupIndex.value]
  if (!targetGroup)
    return
  if (trainingProgress.value.groupDone > 0 && typeof window !== 'undefined') {
    if (!window.confirm(formatConfirmResetGroup()))
      return
  }
  const affectedChapters = new Set()
  for (const item of targetGroup) {
    item.inputValue = ''
    item.spellValue = ''
    item.spellError = false
    item.showSource = isShowSource.value
    item.showMeaning = isShowMeaning.value
    item.showExtra = false
    if (activeMobileDetailKey.value === getItemKey(item))
      activeMobileDetailKey.value = null
    if (item._chapter)
      affectedChapters.add(item._chapter)
  }
  isOnlyShowErrors.value = false
  if (affectedChapters.size > 0) {
    for (const ch of affectedChapters)
      saveChapterProgress(ch)
  }
  else {
    saveChapterProgress(category.value)
  }
}

// 重置当前整章（或收藏本全部词）的练习进度，不影响收藏星标
function resetTraining() {
  if (trainingProgress.value.chapterDone > 0 && typeof window !== 'undefined') {
    const confirmMsg = isFavoritesView.value ? t.value.confirmResetFav : t.value.confirmReset
    if (!window.confirm(confirmMsg))
      return
  }
  const affectedChapters = new Set()
  for (const group of allGroups.value) {
    for (const item of group) {
      item.inputValue = ''
      item.spellValue = ''
      item.spellError = false
      item.showSource = isShowSource.value
      item.showMeaning = isShowMeaning.value
      item.showExtra = false
      if (item._chapter)
        affectedChapters.add(item._chapter)
    }
  }
  activeMobileDetailKey.value = null
  isOnlyShowErrors.value = false
  if (affectedChapters.size > 0) {
    for (const ch of affectedChapters)
      saveChapterProgress(ch)
  }
  else {
    saveChapterProgress(category.value)
  }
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
    copyFeedback.value = isFavoritesView.value ? t.value.noErrorsFavorites : t.value.noErrorsChapter
  }
  else {
    copyStringToClipboard(errorWords.join('\n\n'))
    if (isFavoritesView.value) {
      copyFeedback.value = lang.value === 'en'
        ? `Copied ${errorWords.length} favorite error words`
        : `已复制收藏本 ${errorWords.length} 个错词`
    }
    else {
      copyFeedback.value = lang.value === 'en'
        ? `Copied ${errorWords.length} chapter error words`
        : `已复制本章 ${errorWords.length} 个错词`
    }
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
        <!-- 第 1 行：紧凑章节选择（含顶部 ★ 我的收藏）+ 练习模式开关 + 平铺/按组 + 回到顶部 -->
        <div class="flex flex-nowrap items-center gap-1.5 sm:gap-2">
          <select
            v-model="category"
            :aria-label="t.selectChapter"
            class="min-w-0 flex-1 truncate border border-gray-300 rounded-lg bg-gray-50 px-2 py-1.5 text-xs font-medium text-gray-900 sm:max-w-52 sm:px-2.5 sm:text-sm dark:border-gray-600 focus:border-blue-500 dark:bg-gray-700 dark:text-white focus:ring-blue-500"
          >
            <option :value="FAVORITES_CHAPTER">
              {{ formatFavoritesOption(favoriteCount) }}
            </option>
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

        <!-- 第 2 行：按组翻组栏（仅按组模式且有分组时显示） -->
        <div
          v-if="isGroupMode && allGroups.length > 0"
          class="flex flex-nowrap items-center gap-1.5 border-t border-gray-100 pt-1.5 dark:border-gray-700"
        >
          <button
            type="button"
            :title="t.prevGroupTitle"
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
            :title="t.nextGroupTitle"
            :disabled="currentGroupIndex >= allGroups.length - 1"
            class="flex-shrink-0 whitespace-nowrap border border-gray-300 rounded-md bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-700 disabled:cursor-not-allowed hover:bg-gray-200 disabled:opacity-40 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
            @click="setGroupIndex(currentGroupIndex + 1)"
          >
            {{ t.nextGroup }}
          </button>
        </div>

        <!-- 第 3 行：练习进度 + 融合错词数的“仅看错词”快捷开关 -->
        <div
          v-if="isTrainingModel && !isFavoritesEmpty"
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
              {{ isFavoritesView ? t.favShort : t.chapterShort }} {{ trainingProgress.chapterDone }}/{{ trainingProgress.chapterTotal }}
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

      <!-- 收藏本信息与备份/导入栏（仅 ★ 我的收藏 视图显示） -->
      <div
        v-if="isFavoritesView"
        class="mt-4 rounded-lg bg-amber-50/70 p-3 text-sm text-gray-900 sm:mt-5 sm:px-4 sm:py-4 dark:bg-amber-950/25 dark:text-white"
      >
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex flex-wrap items-baseline gap-x-2">
            <span class="text-base font-semibold text-amber-700 sm:text-lg dark:text-amber-400">{{ t.favoritesName }}</span>
            <span class="text-xs text-gray-600 sm:text-sm dark:text-gray-300">
              {{ formatChapterSummary(currentChapter.groupCount, currentChapter.wordCount) }}
            </span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              class="border border-amber-300 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100/70 dark:border-amber-700/70 dark:bg-gray-800 dark:text-amber-300 dark:hover:bg-gray-700"
              @click="copyFavoritesBackup"
            >
              {{ t.copyBackupBtn }}
            </button>
            <button
              type="button"
              class="border rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
              :class="showImportPanel
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700'"
              @click="showImportPanel = !showImportPanel"
            >
              {{ t.importBackupBtn }}
            </button>
          </div>
        </div>

        <p
          v-if="backupFeedback"
          class="mt-2 text-xs font-medium"
          :class="backupFeedbackType === 'error' ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'"
        >
          {{ backupFeedback }}
        </p>

        <!-- 折叠式导入恢复区 -->
        <div
          v-if="showImportPanel"
          class="mt-3 border-t border-amber-200/80 pt-3 space-y-2.5 dark:border-amber-800/50"
        >
          <textarea
            v-model="importText"
            rows="3"
            :placeholder="t.importPlaceholder"
            class="block w-full border border-gray-300 rounded-lg bg-white p-2.5 font-mono text-xs text-gray-900 dark:border-gray-600 focus:border-blue-500 dark:bg-gray-800 dark:text-white focus:ring-blue-500"
          />
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              class="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
              @click="importFavoritesBackup('merge')"
            >
              {{ t.mergeImportBtn }}
            </button>
            <button
              type="button"
              class="border border-gray-300 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              @click="importFavoritesBackup('replace')"
            >
              {{ t.replaceImportBtn }}
            </button>
            <button
              type="button"
              class="px-2 py-1.5 text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              @click="showImportPanel = false"
            >
              {{ t.cancelBtn }}
            </button>
          </div>
        </div>
      </div>

      <!-- 常规章节音频条：用 :key="category" 绑定，仅切换章节时重载 -->
      <div
        v-else
        class="mt-4 flex flex-col gap-3 rounded-lg bg-gray-100 p-3 text-sm text-gray-900 sm:mt-5 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-4 dark:bg-gray-700 dark:text-white"
      >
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

      <!-- 收藏本为空时的引导提示 -->
      <div
        v-if="isFavoritesEmpty"
        class="mt-6 rounded-lg border border-dashed border-amber-300/80 p-8 text-center text-sm text-gray-500 dark:border-amber-800/60 dark:text-gray-400"
      >
        <p class="text-base font-semibold text-gray-700 dark:text-gray-200">
          {{ t.emptyFavoritesTitle }}
        </p>
        <p class="mt-1.5 text-xs leading-relaxed sm:text-sm">
          {{ t.emptyFavoritesHint }}
        </p>
        <div class="mt-4 flex justify-center">
          <button
            type="button"
            class="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
            @click="category = chapters[0]"
          >
            {{ t.goFirstChapterBtn }}
          </button>
        </div>
      </div>

      <!-- 仅看错词且当前视图无错词时的提示 -->
      <div
        v-else-if="!hasVisibleWords"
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

      <!-- 仅看错词专属操作栏：一键清空当前视图所有错词输入，保留错词状态方便重打 -->
      <div
        v-if="isTrainingModel && isOnlyShowErrors && hasVisibleWords"
        class="mt-4 flex flex-wrap items-center justify-between gap-2 border border-red-200/80 rounded-lg bg-red-50/70 px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm dark:border-red-900/50 dark:bg-red-950/25"
      >
        <span class="font-semibold text-red-700 dark:text-red-300">
          {{ formatErrorsBannerText() }}
        </span>
        <button
          type="button"
          :disabled="!hasClearableErrorInputs"
          class="inline-flex flex-shrink-0 items-center gap-1 whitespace-nowrap border rounded-md px-2.5 py-1 text-xs font-medium transition-colors sm:px-3 sm:py-1.5"
          :class="hasClearableErrorInputs
            ? 'border-red-300 bg-white text-red-700 active:bg-red-100 hover:bg-red-100/70 dark:border-red-800 dark:bg-gray-800 dark:text-red-300 dark:hover:bg-red-900/40'
            : 'cursor-not-allowed border-gray-200 bg-gray-100/70 text-gray-400 dark:border-gray-700 dark:bg-gray-800/60 dark:text-gray-500'"
          @click="clearAllErrorInputs"
        >
          <span>×</span>
          <span>{{ hasClearableErrorInputs ? t.clearErrorInputsBtn : t.errorInputsClearedBtn }}</span>
        </button>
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
            :key="`m_${getItemKey(item)}`"
            :class="`group-color-${groupObj.groupIndex % 15}`"
            class="border border-gray-200 rounded-lg bg-white p-3.5 shadow-sm dark:border-gray-700 dark:bg-gray-800/80"
          >
            <!-- 顶部：星标 + 序号 + 词性 + 来源章节（收藏本） + 音频按钮 -->
            <div class="flex items-center justify-between gap-2">
              <div class="flex min-w-0 items-center gap-1.5">
                <button
                  type="button"
                  tabindex="-1"
                  :title="isFavorite(item) ? t.removeFavoriteTitle : t.addFavoriteTitle"
                  :aria-label="isFavorite(item) ? t.removeFavoriteTitle : t.addFavoriteTitle"
                  class="-ml-1 flex-shrink-0 rounded p-1 text-lg leading-none transition-colors active:scale-95"
                  :class="isFavorite(item) ? 'text-amber-400' : 'text-gray-300 hover:text-amber-400 dark:text-gray-600'"
                  @click="toggleFavorite(item)"
                >
                  {{ isFavorite(item) ? '★' : '☆' }}
                </button>
                <span class="flex-shrink-0 rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                  #{{ item.id }}
                </span>
                <span class="flex-shrink-0 text-sm text-gray-600 dark:text-gray-300" style="font-style: italic; font-family: times;">
                  {{ item.pos }}
                </span>
                <span
                  v-if="isFavoritesView && item._chapter"
                  class="truncate rounded bg-amber-50 px-1.5 py-0.5 text-[11px] text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                >
                  {{ item._chapter }}
                </span>
              </div>
              <div class="flex flex-shrink-0 items-center gap-2">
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
                  @click="playSentence(item)"
                >
                  {{ t.playSentenceBtn }}
                </button>
              </div>
            </div>

            <!-- 练习模式输入框（右侧内嵌 × 单清按钮） -->
            <div v-if="isTrainingModel" class="mt-3 flex items-center gap-2">
              <div class="relative min-w-0 flex-1">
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
                <button
                  v-if="item.inputValue"
                  type="button"
                  tabindex="-1"
                  :title="t.clearInputTitle"
                  :aria-label="t.clearInputTitle"
                  class="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-base leading-none text-gray-400 active:bg-gray-200 hover:bg-gray-200/80 hover:text-gray-600 dark:text-gray-400 dark:active:bg-gray-600 dark:hover:bg-gray-600 dark:hover:text-gray-200"
                  @mousedown.prevent
                  @click="clearSingleInput($event, item)"
                >
                  ×
                </button>
              </div>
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
                    v-if="activeMobileDetailKey === getItemKey(item)"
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
                        @click="activeMobileDetailKey = null"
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
                    @click="activeMobileDetailKey = getItemKey(item)"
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
            {{ t.groupShort }} {{ trainingProgress.groupDone }}/{{ trainingProgress.groupTotal }} · {{ isFavoritesView ? t.favShort : t.chapterShort }} {{ trainingProgress.chapterDone }}/{{ trainingProgress.chapterTotal }}
          </span>
        </div>

        <div class="overflow-x-auto rounded-lg">
          <div class="inline-block min-w-full align-middle">
            <div class="overflow-hidden shadow sm:rounded-lg">
              <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-600">
                <thead class="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th class="w-20 whitespace-nowrap px-4 py-3.5 text-left text-xs font-medium tracking-wider text-gray-500 dark:text-white">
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
                    <template v-for="(item, rowIdx) of groupObj.words" :key="getItemKey(item)">
                      <tr
                        v-show="(isTrainingModel && (isOnlyShowErrors ? item.spellError : true)) || !isTrainingModel"
                        :id="`tr_${getItemKey(item)}`"
                        :class="{ 'bg-gray-50 dark:bg-gray-700': rowIdx % 2 === 1, [`group-color-${groupObj.groupIndex % 15}`]: true }"
                        class="text-sm text-gray-900 dark:text-white"
                      >
                        <td class="whitespace-nowrap px-4 py-4">
                          <div class="flex items-center gap-1.5">
                            <button
                              type="button"
                              tabindex="-1"
                              :title="isFavorite(item) ? t.removeFavoriteTitle : t.addFavoriteTitle"
                              :aria-label="isFavorite(item) ? t.removeFavoriteTitle : t.addFavoriteTitle"
                              class="text-base leading-none transition-colors hover:scale-110"
                              :class="isFavorite(item) ? 'text-amber-400' : 'text-gray-300 hover:text-amber-400 dark:text-gray-600'"
                              @click="toggleFavorite(item)"
                            >
                              {{ isFavorite(item) ? '★' : '☆' }}
                            </button>
                            <span>{{ item.id }}</span>
                          </div>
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
                              @click="playSentence(item)"
                            >
                              {{ t.playSentenceBtn }}
                            </button>

                            <template v-if="isTrainingModel">
                              <i
                                :class="`${isItemFullyRevealed(item) ? 'i-ph-eye-slash-bold' : 'i-ph-eye-bold'} inline-block cursor-pointer ml-3 hover:text-blue-600`"
                                :title="isItemFullyRevealed(item) ? t.hideAllTitle : t.showAllTitle"
                                @click="toggleItemReveal(item)"
                              />
                              <div class="relative ml-3 inline-flex items-center">
                                <input
                                  v-model="item.inputValue"
                                  data-vocab-input
                                  autocomplete="off"
                                  autocapitalize="none"
                                  autocorrect="off"
                                  spellcheck="false"
                                  :title="t.inputTitle"
                                  :class="getInputStyleClass(item, false)"
                                  type="text"
                                  @focusout="judgeItem(item)"
                                  @focusin="onInputFocusIn(item.word[0])"
                                  @keydown="onInputKeydown($event, item)"
                                >
                                <button
                                  v-if="item.inputValue"
                                  type="button"
                                  tabindex="-1"
                                  :title="t.clearInputTitle"
                                  :aria-label="t.clearInputTitle"
                                  class="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-sm leading-none text-gray-400 hover:bg-gray-200/80 hover:text-gray-600 dark:text-gray-400 dark:hover:bg-gray-600 dark:hover:text-gray-200"
                                  @mousedown.prevent
                                  @click="clearSingleInput($event, item)"
                                >
                                  ×
                                </button>
                              </div>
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
                              <span
                                v-if="isFavoritesView && item._chapter"
                                class="mt-1 inline-block rounded bg-amber-50 px-1.5 py-0.5 text-[11px] text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                              >
                                {{ item._chapter }}
                              </span>
                              <div
                                class="absolute right-1 top-0 hidden h-full items-center group-hover:flex"
                                @click="copyText(item)"
                              >
                                <i class="i-ph-copy block cursor-pointer px-2" :title="t.copyWordTitle" />
                              </div>
                            </div>
                          </template>
                          <div v-else class="flex flex-col items-start gap-1">
                            <button
                              type="button"
                              tabindex="-1"
                              class="inline-flex items-center gap-1 rounded bg-gray-100 px-2.5 py-1 text-xs text-gray-500 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                              @click="revealItemAll(item)"
                            >
                              <i class="i-ph-eye-bold inline-block" />
                              {{ t.clickToShow }}
                            </button>
                            <span
                              v-if="isFavoritesView && item._chapter"
                              class="rounded bg-amber-50 px-1.5 py-0.5 text-[11px] text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                            >
                              {{ item._chapter }}
                            </span>
                          </div>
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
                        :class="{ 'bg-gray-50/70 dark:bg-gray-700/60': rowIdx % 2 === 1, [`group-color-${groupObj.groupIndex % 15}`]: true }"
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
          :title="t.prevGroupTitle"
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
          :title="t.nextGroupTitle"
          :disabled="currentGroupIndex >= allGroups.length - 1"
          class="border border-gray-300 rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-700 disabled:cursor-not-allowed hover:bg-gray-100 disabled:opacity-40 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
          @click="setGroupIndex(currentGroupIndex + 1)"
        >
          {{ t.nextGroupArrow }}
        </button>
      </div>

      <!-- Card Footer -->
      <div v-if="isTrainingModel && !isFavoritesEmpty" class="mt-4 flex flex-col justify-between gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:items-center sm:pt-5 dark:border-gray-700">
        <div class="text-xs leading-relaxed text-gray-700 space-y-1 sm:text-sm dark:text-gray-300">
          <p v-if="isGroupMode">
            <span class="font-semibold text-blue-700 dark:text-blue-300">{{ t.groupProgressTitle }} {{ trainingProgress.groupDone }}/{{ trainingProgress.groupTotal }}</span>
            {{ formatStatsDetail(trainingProgress.groupCorrect, trainingProgress.groupError, trainingProgress.groupMissing) }}
          </p>
          <p>
            <span class="font-semibold">{{ isFavoritesView ? t.favProgressTitle : t.chapterProgressTitle }} {{ trainingProgress.chapterDone }}/{{ trainingProgress.chapterTotal }}</span>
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
            {{ isFavoritesView ? t.resetFavProgress : t.resetChapter }}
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
