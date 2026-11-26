<script setup>
import { computed, defineAsyncComponent, ref } from 'vue'
import SidePanel from '../components/SidePanel.vue'
import GlassNiche from '../components/GlassNiche.vue'
import SiteChrome from '../components/SiteChrome.vue'
import { locations, totalCards } from '../data/locations.js'
import { useMemorialState } from '../composables/useMemorialState.js'

const MemorialMap = defineAsyncComponent(() => import('../components/MemorialMap.vue'))

const selected = ref(null)
const listOpen = ref(false)
const nicheOpen = ref(false)

const {
  candleCounts,
  litIds,
  hasLit,
  lightCandle,
  messagesFor,
  leaveCard,
  extraCardCount,
} = useMemorialState()

const shownTotalCards = computed(() => totalCards + extraCardCount.value)

const previewMessages = computed(() =>
  selected.value ? messagesFor(selected.value.id).slice(0, 3) : [],
)

const cardCountForSelected = computed(() => {
  if (!selected.value) return 0
  const mine = messagesFor(selected.value.id).filter((m) =>
    String(m.id).startsWith('mine-'),
  ).length
  return selected.value.count + mine
})

function selectPlace(loc) {
  selected.value = loc
  listOpen.value = false
  nicheOpen.value = false
}

function clearSelection() {
  selected.value = null
  nicheOpen.value = false
}

function onLeaveCard({ message, signature }) {
  if (!selected.value) return
  leaveCard(selected.value.id, message, signature)
}
</script>

<template>
  <main class="chamber">
    <div class="wood-grain" aria-hidden="true" />

    <div class="map-shell">
      <MemorialMap
        :selected-id="selected?.id ?? null"
        :lit-ids="litIds"
        @select="selectPlace"
      />
    </div>

    <header class="chamber-header">
      <p class="eyebrow">Het Monument van Papier</p>
      <h1 class="chamber-title">
        De Digitale Kamer<br />
        van Stille Post
      </h1>
      <p class="chamber-stats">
        {{ locations.length }} gedenkplaatsen · {{ shownTotalCards }} achtergelaten kaartjes
      </p>
    </header>

    <SidePanel
      :selected="selected"
      :list-open="listOpen"
      :locations="locations"
      :candle-count="selected ? candleCounts[selected.id] ?? 0 : 0"
      :card-count="cardCountForSelected"
      :is-lit="selected ? hasLit(selected.id) : false"
      :preview-messages="previewMessages"
      @toggle-list="listOpen = !listOpen"
      @select="selectPlace"
      @back="clearSelection"
      @light-candle="selected && lightCandle(selected.id)"
      @open-niche="nicheOpen = true"
    />

    <GlassNiche
      v-if="selected && nicheOpen"
      :location="selected"
      :messages="messagesFor(selected.id)"
      @close="nicheOpen = false"
      @submit="onLeaveCard"
    />

    <SiteChrome compact />
  </main>
</template>
