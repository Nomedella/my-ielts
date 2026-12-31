<script setup>
import { useLang } from '../../composables/lang'
import sentences from './100sentences'

const { isEn } = useLang()

const t = computed(() => (isEn.value
  ? {
      tab100: '100 Sentence Drills',
      tabTask2: '[WIP] Task 2 Essay',
      tabTask1: '[WIP] Task 1 Report',
      title: '100 Sentence Translation Drills',
      subtitle: 'Aim to write error-free sentences',
      hideAnswerSwitch: 'Hide Answers (Self-Test)',
      bookRef: 'Book Reference',
      gptRef: 'ChatGPT Reference',
      remarkLabel: 'Notes',
      collapseBtn: 'Hide Answers',
      collapseShort: 'Hide',
      revealBtn: 'Show Reference Translations',
    }
  : {
      tab100: '100 句翻译练习',
      tabTask2: '[WIP] 雅思大作文',
      tabTask1: '[WIP] 雅思小作文',
      title: '100 句翻译练习',
      subtitle: '能够写出 error-free 的句子',
      hideAnswerSwitch: '隐藏译文（自测）',
      bookRef: '书本参考',
      gptRef: 'ChatGPT 参考',
      remarkLabel: '备注',
      collapseBtn: '收起译文',
      collapseShort: '收起',
      revealBtn: '点击查看参考译文',
    }))

const isHideAnswer = ref(false)
const revealedMap = reactive({})

watch(isHideAnswer, () => {
  for (const key of Object.keys(revealedMap))
    delete revealedMap[key]
})

function isItemVisible(no) {
  return !isHideAnswer.value || !!revealedMap[no]
}

function toggleItem(no) {
  revealedMap[no] = !revealedMap[no]
}
</script>

<template>
  <div class="px-2 pt-4 sm:px-4 sm:pt-6 2xl:px-0">
    <div class="mb-4 border border-gray-200 rounded-lg bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-6">
      <!-- 顶部子栏目导航 -->
      <ul class="mb-5 grid grid-cols-1 overflow-hidden border border-gray-200 rounded-lg text-center text-sm font-medium text-gray-500 divide-y divide-gray-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:border-gray-700 dark:text-gray-400 dark:divide-gray-700">
        <li>
          <router-link
            to="/writing"
            class="block w-full bg-gray-100 p-3 font-semibold text-gray-900 sm:p-4 dark:bg-gray-700 dark:text-white"
            aria-current="page"
          >
            {{ t.tab100 }}
          </router-link>
        </li>
        <li>
          <span class="block w-full cursor-not-allowed bg-white p-3 text-gray-400 sm:p-4 dark:bg-gray-800 dark:text-gray-500">
            {{ t.tabTask2 }}
          </span>
        </li>
        <li>
          <span class="block w-full cursor-not-allowed bg-white p-3 text-gray-400 sm:p-4 dark:bg-gray-800 dark:text-gray-500">
            {{ t.tabTask1 }}
          </span>
        </li>
      </ul>

      <!-- 标题与自测开关 -->
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 class="mb-1 text-xl font-bold text-gray-900 dark:text-white">
            {{ t.title }}
          </h3>
          <span class="text-sm font-normal text-gray-500 sm:text-base dark:text-gray-400">{{ t.subtitle }}</span>
        </div>
        <label class="inline-flex cursor-pointer items-center">
          <input v-model="isHideAnswer" type="checkbox" class="peer sr-only">
          <div class="peer relative h-6 w-11 flex-shrink-0 rounded-full bg-gray-200 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:border after:border-gray-300 dark:border-gray-600 after:rounded-full after:bg-white dark:bg-gray-700 peer-checked:bg-blue-600 after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white" />
          <span class="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">{{ t.hideAnswerSwitch }}</span>
        </label>
      </div>

      <!-- 手机端卡片列表 -->
      <div class="mt-5 block space-y-3 md:hidden">
        <template v-for="(item, idx) of sentences" :key="`m_${item.no ?? `title_${idx}`}`">
          <div
            v-if="item.no == null"
            class="mt-6 rounded-lg bg-gray-100 px-3.5 py-2.5 text-base font-bold text-gray-900 first:mt-0 dark:bg-gray-700 dark:text-white"
          >
            {{ item.title }}
          </div>
          <div
            v-else
            class="border border-gray-200 rounded-lg bg-white p-3.5 shadow-sm dark:border-gray-700 dark:bg-gray-800/80"
          >
            <!-- 序号与中文原句 -->
            <div class="flex items-start gap-2">
              <span class="mt-0.5 flex-shrink-0 rounded bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                #{{ item.no }}
              </span>
              <p class="text-sm font-medium leading-relaxed text-gray-900 dark:text-white">
                {{ item.sentence }}
              </p>
            </div>

            <!-- 参考译文区 -->
            <div class="mt-3">
              <template v-if="isItemVisible(item.no)">
                <div class="space-y-2.5">
                  <div class="rounded-md bg-gray-50 p-2.5 text-sm leading-relaxed text-gray-800 dark:bg-gray-700/60 dark:text-gray-100">
                    <div class="mb-1 flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-300">
                      <i class="i-carbon-book inline-block" />
                      {{ t.bookRef }}
                    </div>
                    <div>{{ item.translationFromBook }}</div>
                  </div>

                  <div class="rounded-md bg-gray-50 p-2.5 text-sm leading-relaxed text-gray-800 dark:bg-gray-700/60 dark:text-gray-100">
                    <div class="mb-1 flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-300">
                      <i class="i-simple-icons-openai inline-block" />
                      {{ t.gptRef }}
                    </div>
                    <div>{{ item.chatgpt }}</div>
                  </div>

                  <div
                    v-if="item.remark"
                    class="whitespace-pre-line rounded-md bg-amber-50/70 p-2.5 text-xs leading-relaxed text-gray-700 dark:bg-amber-900/20 dark:text-gray-300"
                  >
                    <div class="mb-1 font-semibold text-amber-700 dark:text-amber-300">
                      {{ t.remarkLabel }}
                    </div>
                    {{ item.remark }}
                  </div>
                </div>

                <button
                  v-if="isHideAnswer"
                  type="button"
                  class="mt-2.5 inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400"
                  @click="toggleItem(item.no)"
                >
                  <i class="i-ph-eye-slash-bold inline-block" />
                  {{ t.collapseBtn }}
                </button>
              </template>

              <button
                v-else
                type="button"
                class="inline-flex items-center gap-1.5 rounded-md bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600 active:bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
                @click="toggleItem(item.no)"
              >
                <i class="i-ph-eye-bold inline-block" />
                {{ t.revealBtn }}
              </button>
            </div>
          </div>
        </template>
      </div>

      <!-- 电脑端表格 -->
      <div class="mt-6 hidden flex-col md:flex">
        <div class="overflow-x-auto rounded-lg">
          <div class="inline-block min-w-full align-middle">
            <div class="overflow-hidden shadow sm:rounded-lg">
              <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <tbody class="border-b border-gray-200 bg-white text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white">
                  <template v-for="(item, idx) of sentences" :key="`d_${item.no ?? `title_${idx}`}`">
                    <template v-if="item.no == null">
                      <tr class="border-x border-t border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-700">
                        <td colspan="4" class="p-4 text-xl font-bold">
                          {{ item.title }}
                        </td>
                      </tr>
                    </template>
                    <template v-else>
                      <tr class="border-t border-gray-200 dark:border-gray-700">
                        <td class="border-x border-gray-200 p-4 dark:border-gray-700" rowspan="2">
                          {{ item.no }}
                        </td>
                        <td class="border-r border-gray-200 p-4 dark:border-gray-700" rowspan="2">
                          {{ item.sentence }}
                        </td>
                        <td class="border-b border-gray-200 p-4 dark:border-gray-700">
                          <div v-if="isItemVisible(item.no)" class="flex items-start">
                            <div class="mr-3 mt-1 flex-shrink-0" :title="t.bookRef">
                              <i class="i-carbon-book block" />
                            </div>
                            <div>{{ item.translationFromBook }}</div>
                          </div>
                          <button
                            v-else
                            type="button"
                            class="inline-flex items-center gap-1 rounded bg-gray-100 px-2.5 py-1 text-xs text-gray-500 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
                            @click="toggleItem(item.no)"
                          >
                            <i class="i-ph-eye-bold inline-block" />
                            {{ t.revealBtn }}
                          </button>
                        </td>
                        <td class="w-30% whitespace-pre-line border-x border-gray-200 p-4 dark:border-gray-700" rowspan="2">
                          <template v-if="isItemVisible(item.no)">
                            {{ item.remark }}
                            <div v-if="isHideAnswer" class="mt-2">
                              <button
                                type="button"
                                class="text-xs text-gray-400 hover:text-gray-600"
                                @click="toggleItem(item.no)"
                              >
                                {{ t.collapseShort }}
                              </button>
                            </div>
                          </template>
                        </td>
                      </tr>
                      <tr>
                        <td class="p-4">
                          <div v-if="isItemVisible(item.no)" class="flex items-start">
                            <div class="mr-3 mt-1 flex-shrink-0" :title="t.gptRef">
                              <i class="i-simple-icons-openai block" />
                            </div>
                            <div>{{ item.chatgpt }}</div>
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
    </div>
  </div>
</template>
