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

function getInputStyleClass(item) {
  const cls = {
    error: 'ml-3 bg-red-50 border border-red-500 text-red-900 placeholder-red-700 text-sm rounded-lg focus:ring-red-500 dark:bg-gray-700 focus:border-red-500 inline-block p-2.5 dark:text-red-500 dark:placeholder-red-500 dark:border-red-500',
    normal: 'ml-3 inline-block border border-gray-300 rounded-lg bg-gray-50 p-2.5 text-sm text-gray-900 dark:border-gray-600 focus:border-blue-500 dark:bg-gray-700 dark:text-white focus:ring-blue-500 dark:focus:border-blue-500 dark:focus:ring-blue-500 dark:placeholder-gray-400',
    success: 'ml-3 bg-green-50 border border-green-500 text-green-900 dark:text-green-400 placeholder-green-700 dark:placeholder-green-500 text-sm rounded-lg focus:ring-green-500 focus:border-green-500 inline-block p-2.5 dark:bg-gray-700 dark:border-green-500',
  }
  if (item.spellValue) {
    if (item.spellError)
      return cls.error
    return cls.success
  }
  return cls.normal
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
  <div class="px-4 pt-6 2xl:px-0">
    <div class="border border-gray-200 rounded-lg bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-6">
      <!-- Card header -->
      <div class="items-center justify-between lg:flex">
        <div class="mb-4 lg:mb-0">
          <h3 class="mb-2 text-xl font-bold text-gray-900 dark:text-white">
            雅思词汇真经
          </h3>
          <span class="text-base font-normal text-gray-500 dark:text-gray-400">涵盖雅思必备核心词，逻辑词群记忆法</span>
        </div>
        <div class="items-center sm:flex">
          <div class="flex flex-wrap items-center gap-y-2">
            <select
              v-model="category"
              class="block w-full flex-1 border border-gray-300 rounded-lg bg-gray-50 p-2.5 text-sm text-gray-900 dark:border-gray-600 focus:border-blue-500 dark:bg-gray-700 dark:text-white focus:ring-blue-500 dark:focus:border-blue-500 dark:focus:ring-blue-500 dark:placeholder-gray-400"
            >
              <option v-for="(_, k) in refVocabulary" :key="k" :value="k">
                {{ k }}
              </option>
            </select>
            <label class="ml-2 inline-flex cursor-pointer items-center">
              <input v-model="isTrainingModel" type="checkbox" class="peer sr-only">
              <div
                class="peer relative h-6 w-11 rounded-full bg-gray-200 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:border after:border-gray-300 dark:border-gray-600 after:rounded-full after:bg-white dark:bg-gray-700 peer-checked:bg-blue-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white dark:peer-focus:ring-blue-800 rtl:peer-checked:after:-translate-x-full"
              />
              <span class="ms-3 text-sm font-medium text-gray-900 dark:text-gray-300">练习模式</span>
            </label>
            <label v-if="isTrainingModel" class="ml-2 inline-flex cursor-pointer items-center">
              <input v-model="isShowMeaning" type="checkbox" class="peer sr-only">
              <div
                class="peer relative h-6 w-11 rounded-full bg-gray-200 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:border after:border-gray-300 dark:border-gray-600 after:rounded-full after:bg-white dark:bg-gray-700 peer-checked:bg-blue-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white dark:peer-focus:ring-blue-800 rtl:peer-checked:after:-translate-x-full"
              />
              <span class="ms-3 text-sm font-medium text-gray-900 dark:text-gray-300">全部词义</span>
            </label>
            <label v-if="isTrainingModel" class="ml-2 inline-flex cursor-pointer items-center">
              <input v-model="isShowSource" type="checkbox" class="peer sr-only">
              <div
                class="peer relative h-6 w-11 rounded-full bg-gray-200 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:border after:border-gray-300 dark:border-gray-600 after:rounded-full after:bg-white dark:bg-gray-700 peer-checked:bg-blue-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white dark:peer-focus:ring-blue-800 rtl:peer-checked:after:-translate-x-full"
              />
              <span class="ms-3 text-sm font-medium text-gray-900 dark:text-gray-300">全部原词</span>
            </label>
            <label v-if="isTrainingModel" class="ml-2 inline-flex cursor-pointer items-center">
              <input v-model="isAutoPlayWordAudio" type="checkbox" class="peer sr-only">
              <div
                class="peer relative h-6 w-11 rounded-full bg-gray-200 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:border after:border-gray-300 dark:border-gray-600 after:rounded-full after:bg-white dark:bg-gray-700 peer-checked:bg-blue-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white dark:peer-focus:ring-blue-800 rtl:peer-checked:after:-translate-x-full"
              />
              <span class="ms-3 text-sm font-medium text-gray-900 dark:text-gray-300">自动播词</span>
            </label>
          </div>
        </div>
      </div>
      <!-- Table -->
      <div class="mt-6 flex flex-col">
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
                  <tr class="bg-hex-f3f3f3">
                    <td
                      colspan="7"
                      class="px-4 py-6 text-sm font-normal text-gray-900 dark:bg-gray-500 dark:text-white"
                    >
                      <div class="flex flex-row">
                        <div class="flex flex-1 items-center">
                          <span class="text-lg">{{ category }}</span>
                          （ {{ refVocabulary[category].groupCount }} 组 {{ refVocabulary[category].wordCount }} 个词 ）
                        </div>
                        <div class="justify-items-end">
                          <audio controls class="chapter">
                            <source :src="`vocabulary/audio/${refVocabulary[category].audio}`" type="audio/mpeg">
                          </audio>
                        </div>
                      </div>
                    </td>
                  </tr>
                  <template v-for="(wordGroup, i) of refVocabulary[category].words" :key="wordGroup.label">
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
                      <td class="px-2 py-3 whitespace-nowrap">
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
                              :id="item.id"
                              v-model="item.inputValue"
                              data-vocab-input
                              autocomplete="off"
                              :class="getInputStyleClass(item)"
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
      <div class="flex items-center justify-between pt-3 sm:pt-6">
        <div>
          <p v-if="isTrainingModel">
            {{ trainingStats }}
          </p>
        </div>
        <div v-if="isTrainingModel" class="flex-shrink-0">
          <button
            type="button"
            class="rounded-lg bg-gray-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-gray-300 dark:bg-gray-600 dark:hover:bg-gray-700 dark:focus:ring-gray-800"
            @click="resetTraining"
          >
            重置本页
          </button>
          <button
            type="button"
            class="ml-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white dark:bg-blue-600 hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
            @click="isOnlyShowErrors = !isOnlyShowErrors"
          >
            {{ isOnlyShowErrors ? '展示所有' : '仅展示错词' }}
          </button>
          <button
            type="button"
            class="ml-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white dark:bg-blue-600 hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
            @click="copyAllError"
          >
            拷贝错词
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
