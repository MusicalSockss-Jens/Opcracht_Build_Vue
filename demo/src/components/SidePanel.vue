<script setup>
import { computed } from 'vue'
import { descriptions } from '../data/locations.js'

const props = defineProps({
  selected: {
    type: Object,
    default: null,
  },
  listOpen: {
    type: Boolean,
    default: false,
  },
  locations: {
    type: Array,
    required: true,
  },
  candleCount: {
    type: Number,
    default: 0,
  },
  cardCount: {
    type: Number,
    default: 0,
  },
  isLit: {
    type: Boolean,
    default: false,
  },
  previewMessages: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits([
  'toggle-list',
  'select',
  'back',
  'light-candle',
  'open-niche',
])

const candleLabel = computed(() =>
  props.candleCount === 1 ? 'kaarsje' : 'kaarsjes',
)
</script>

<template>
  <aside
    class="side-panel"
    :class="{ expanded: selected || listOpen }"
    aria-label="Gedenkplaatsen"
  >
    <template v-if="selected">
      <div class="panel-scroll">
        <p class="eyebrow">{{ selected.place }}</p>
        <h2 class="panel-title">{{ selected.name }}</h2>
        <p class="panel-desc">{{ descriptions[selected.id] }}</p>
        <p class="panel-meta">
          {{ cardCount }} kaartjes in de nis · {{ candleCount }} {{ candleLabel }}
        </p>

        <button
          type="button"
          class="candle-btn"
          :disabled="isLit"
          @click="emit('light-candle')"
        >
          <span class="candle" :class="{ 'is-lit': isLit }" aria-hidden="true" />
          {{ isLit ? 'Je kaarsje brandt' : 'Steek een kaarsje aan' }}
        </button>

        <ul class="preview-list">
          <li v-for="note in previewMessages" :key="note.id" class="preview-card">
            <p class="note-text">“{{ note.message }}”</p>
            <p class="note-meta">- {{ note.signature }} · {{ note.date }}</p>
          </li>
        </ul>
      </div>

      <div class="panel-actions">
        <button type="button" class="primary-btn" @click="emit('open-niche')">
          Open de glazen nis · laat een kaartje achter
        </button>
        <button type="button" class="back-btn" @click="emit('back')">
          ← Terug naar overzicht
        </button>
      </div>
    </template>

    <template v-else-if="listOpen">
      <button
        type="button"
        class="list-toggle"
        :aria-expanded="true"
        @click="emit('toggle-list')"
      >
        <span>Alle gedenkplaatsen</span>
        <span aria-hidden="true">−</span>
      </button>
      <ul class="place-list">
        <li v-for="loc in locations" :key="loc.id">
          <button type="button" class="place-item" @click="emit('select', loc)">
            <span>{{ loc.name }}</span>
            <span class="count">{{ loc.count }}</span>
          </button>
        </li>
      </ul>
    </template>

    <template v-else>
      <button
        type="button"
        class="list-toggle"
        :aria-expanded="false"
        @click="emit('toggle-list')"
      >
        <span>Alle gedenkplaatsen</span>
        <span aria-hidden="true">+</span>
      </button>
    </template>
  </aside>
</template>
