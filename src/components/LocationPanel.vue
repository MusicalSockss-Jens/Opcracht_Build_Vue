<script setup>
import { computed, ref } from 'vue'
import { getAllLocations } from '../data/locations.js'
import { useLocale } from '../i18n/useLocale.js'

const emit = defineEmits(['select', 'overview'])
const { t } = useLocale()

const isOpen = ref(false)
const selectedId = ref(null)

// Ready for custom locations later via the same list
const locations = computed(() => getAllLocations())

function togglePanel() {
  isOpen.value = !isOpen.value
}

function selectLocation(location) {
  selectedId.value = location.id
  emit('select', location)
}

function goToOverview() {
  selectedId.value = null
  emit('overview')
}
</script>

<template>
  <div class="location-controls">
    <button
      type="button"
      class="location-controls__overview"
      @click="goToOverview"
    >
      {{ t('overview') }}
    </button>

    <aside class="location-panel" :class="{ 'is-open': isOpen }">
    <button
      type="button"
      class="location-panel__toggle"
      :aria-expanded="isOpen"
      aria-controls="location-panel-list"
      @click="togglePanel"
    >
      <span class="location-panel__title">{{ t('allSites') }}</span>
      <span class="location-panel__icon" aria-hidden="true">{{ isOpen ? '−' : '+' }}</span>
    </button>

    <div
      v-show="isOpen"
      id="location-panel-list"
      class="location-panel__body"
      role="region"
      :aria-label="t('sitesList')"
    >
      <ul class="location-panel__list" role="listbox" :aria-label="t('presetSites')">
        <li v-for="location in locations" :key="location.id" role="none">
          <button
            type="button"
            class="location-panel__item"
            role="option"
            :aria-selected="selectedId === location.id"
            :class="{ 'is-selected': selectedId === location.id }"
            @click="selectLocation(location)"
          >
            <span class="location-panel__name">{{ location.name }}</span>
          </button>
        </li>
      </ul>
    </div>
  </aside>
  </div>
</template>

<style scoped>
.location-controls {
  position: absolute;
  left: 0.85rem;
  bottom: 0.85rem;
  z-index: 2;
  width: min(17.5rem, calc(100vw - 5.5rem));
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  font-family:
    'Segoe UI',
    system-ui,
    -apple-system,
    sans-serif;
}

.location-controls__overview {
  align-self: flex-start;
  margin: 0;
  padding: 0.5rem 0.75rem;
  border: 1px solid rgba(229, 223, 211, 0.28);
  background: rgba(11, 12, 14, 0.92);
  color: #e5dfd3;
  font: inherit;
  font-size: 0.78rem;
  letter-spacing: 0.02em;
  cursor: pointer;
}

.location-controls__overview:hover {
  background: rgba(229, 223, 211, 0.08);
}

.location-controls__overview:focus-visible {
  outline: 2px solid #e5dfd3;
  outline-offset: 2px;
}

.location-panel {
  width: 100%;
  display: flex;
  flex-direction: column;
  background: rgba(11, 12, 14, 0.92);
  border: 1px solid rgba(229, 223, 211, 0.28);
  color: #e5dfd3;
  box-shadow: none;
}

.location-panel__toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  width: 100%;
  margin: 0;
  padding: 0.7rem 0.85rem;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  text-align: left;
}

.location-panel__toggle:focus-visible {
  outline: 2px solid #e5dfd3;
  outline-offset: -2px;
}

.location-panel__title {
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  line-height: 1.2;
}

.location-panel__icon {
  flex-shrink: 0;
  font-size: 1rem;
  line-height: 1;
  opacity: 0.9;
}

.location-panel__body {
  border-top: 1px solid rgba(229, 223, 211, 0.18);
  max-height: min(50dvh, 22rem);
  overflow: hidden;
}

.location-panel__list {
  list-style: none;
  margin: 0;
  padding: 0.15rem 0 0.35rem;
  max-height: inherit;
  overflow-y: auto;
}

.location-panel__list::-webkit-scrollbar {
  width: 10px;
}

.location-panel__list::-webkit-scrollbar-track {
  background: #141820;
}

.location-panel__list::-webkit-scrollbar-thumb {
  background: #e5dfd3;
  border-radius: 5px;
}

.location-panel__list::-webkit-scrollbar-thumb:hover {
  background: #f2eee6;
}

.location-panel__list::-webkit-scrollbar-button {
  display: none;
}

.location-panel__item {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  width: 100%;
  margin: 0;
  padding: 0.45rem 0.85rem;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  text-align: left;
  font: inherit;
}

.location-panel__item:hover,
.location-panel__item.is-selected {
  background: rgba(229, 223, 211, 0.08);
}

.location-panel__item:focus-visible {
  outline: 2px solid #e5dfd3;
  outline-offset: -2px;
}

.location-panel__name {
  font-size: 0.84rem;
  line-height: 1.35;
}

@media (max-width: 640px) {
  .location-controls {
    left: 0.5rem;
    bottom: 0.5rem;
    width: min(16rem, calc(100vw - 4.25rem));
  }

  .location-controls__overview {
    font-size: 0.74rem;
    padding: 0.45rem 0.65rem;
  }

  .location-panel__body {
    max-height: min(42dvh, 18rem);
  }

  .location-panel__title {
    font-size: 0.68rem;
  }

  .location-panel__name {
    font-size: 0.8rem;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .location-panel__body {
    animation: panel-open 160ms ease-out;
  }
}

@keyframes panel-open {
  from {
    opacity: 0;
    transform: translateY(0.35rem);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
