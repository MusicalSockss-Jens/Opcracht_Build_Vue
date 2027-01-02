<script setup>
import { onWatcherCleanup, ref, watch } from 'vue'
import { useLocale } from '../i18n/useLocale.js'
import { fetchLocationWikipedia } from '../lib/wikipedia.js'

const props = defineProps({
  location: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['close'])
const { locale, t } = useLocale()

const loading = ref(false)
const error = ref('')
const summary = ref(null)

// Reload when location OR language changes
watch(
  () => [props.location?.id, locale.value],
  async () => {
    summary.value = null
    error.value = ''

    if (!props.location) return

    loading.value = true
    let cancelled = false

    onWatcherCleanup(() => {
      cancelled = true
    })

    try {
      // Preset: vaste wiki-titel. Later custom: zoeken op naam.
      const result = await fetchLocationWikipedia(props.location, locale.value)
      if (!cancelled) {
        summary.value = result
      }
    } catch {
      if (!cancelled) {
        error.value = t.value('wikiMissing')
      }
    } finally {
      if (!cancelled) {
        loading.value = false
      }
    }
  },
  { immediate: true },
)
</script>

<template>
  <aside
    v-if="location"
    class="location-info"
    aria-live="polite"
    :aria-busy="loading"
  >
    <header class="location-info__header">
      <h2 class="location-info__title">{{ location.name }}</h2>
      <button
        type="button"
        class="location-info__close"
        :aria-label="t('closeInfo')"
        @click="emit('close')"
      >
        ×
      </button>
    </header>

    <div class="location-info__body">
      <p v-if="loading" class="location-info__status">{{ t('loadingInfo') }}</p>

      <p v-else-if="error" class="location-info__status">{{ error }}</p>

      <template v-else-if="summary">
        <img
          v-if="summary.thumbnail"
          class="location-info__thumb"
          :src="summary.thumbnail"
          :alt="t('imageAlt', { title: summary.title })"
        />
        <p class="location-info__extract">{{ summary.extract }}</p>
        <a
          class="location-info__link"
          :href="summary.url"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ t('readMoreWiki') }}
        </a>
      </template>
    </div>
  </aside>
</template>

<style scoped>
.location-info {
  position: absolute;
  top: 0.85rem;
  left: 0.85rem;
  z-index: 2;
  width: min(22rem, calc(100vw - 1.7rem));
  max-height: min(48dvh, 26rem);
  display: flex;
  flex-direction: column;
  background: rgba(11, 12, 14, 0.94);
  border: 1px solid rgba(229, 223, 211, 0.28);
  color: #e5dfd3;
  font-family:
    'Segoe UI',
    system-ui,
    -apple-system,
    sans-serif;
  overflow: hidden;
}

.location-info__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.85rem 0.85rem 0.55rem;
  border-bottom: 1px solid rgba(229, 223, 211, 0.18);
}

.location-info__title {
  margin: 0;
  padding-top: 0.15rem;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 1.15rem;
  font-weight: 400;
  line-height: 1.25;
}

.location-info__close {
  flex-shrink: 0;
  width: 2rem;
  height: 2rem;
  margin: 0;
  padding: 0;
  border: 1px solid rgba(229, 223, 211, 0.28);
  background: transparent;
  color: inherit;
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
}

.location-info__close:focus-visible {
  outline: 2px solid #e5dfd3;
  outline-offset: 2px;
}

.location-info__body {
  padding: 0.75rem 0.85rem 0.9rem;
  overflow-y: auto;
}

.location-info__body::-webkit-scrollbar {
  width: 10px;
}

.location-info__body::-webkit-scrollbar-track {
  background: #141820;
}

.location-info__body::-webkit-scrollbar-thumb {
  background: #e5dfd3;
  border-radius: 5px;
}

.location-info__body::-webkit-scrollbar-thumb:hover {
  background: #f2eee6;
}

.location-info__body::-webkit-scrollbar-button {
  display: none;
}

.location-info__status {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.45;
  opacity: 0.85;
}

.location-info__thumb {
  display: block;
  width: 100%;
  max-height: 8.5rem;
  margin: 0 0 0.75rem;
  object-fit: cover;
  border: 1px solid rgba(229, 223, 211, 0.18);
}

.location-info__extract {
  margin: 0 0 0.85rem;
  font-size: 0.88rem;
  line-height: 1.5;
}

.location-info__link {
  color: #e5dfd3;
  font-size: 0.82rem;
  text-underline-offset: 0.18em;
}

.location-info__link:focus-visible {
  outline: 2px solid #e5dfd3;
  outline-offset: 2px;
}

@media (max-width: 640px) {
  .location-info {
    top: 2.75rem;
    left: 0.5rem;
    width: calc(100vw - 1rem);
    max-height: min(38dvh, 18rem);
  }

  .location-info__title {
    font-size: 1.05rem;
  }

  .location-info__extract {
    font-size: 0.84rem;
  }
}
</style>
