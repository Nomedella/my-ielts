import { computed, ref } from 'vue'

export type SiteLang = 'zh' | 'en'

const LANG_KEY = 'site_lang'

function getInitialLang(): SiteLang {
  if (typeof window === 'undefined')
    return 'zh'
  return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'zh'
}

const lang = ref<SiteLang>(getInitialLang())

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (ev) => {
    if (ev.key === LANG_KEY)
      lang.value = ev.newValue === 'en' ? 'en' : 'zh'
  })
}

export function setLang(next: SiteLang) {
  lang.value = next
  if (typeof window !== 'undefined') {
    localStorage.setItem(LANG_KEY, next)
    // 兼容已改好的 vocabulary/index.vue，无需回滚或重改词汇页
    window.dispatchEvent(new CustomEvent('site-lang-change', { detail: next }))
  }
}

export function toggleLang() {
  setLang(lang.value === 'zh' ? 'en' : 'zh')
}

export function useLang() {
  const isEn = computed(() => lang.value === 'en')
  return {
    lang,
    isEn,
    setLang,
    toggleLang,
  }
}
