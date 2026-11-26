<script setup>
import { computed, ref, watch } from 'vue'
import { descriptions } from '../data/locations.js'

const props = defineProps({
  location: {
    type: Object,
    required: true,
  },
  messages: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['close', 'submit'])

const message = ref('')
const signature = ref('')

const canSubmit = computed(() => message.value.trim().length > 0)

watch(
  () => props.location?.id,
  () => {
    message.value = ''
    signature.value = ''
  },
)

function onSubmit() {
  if (!canSubmit.value) return
  emit('submit', {
    message: message.value,
    signature: signature.value,
  })
  message.value = ''
  signature.value = ''
}

function onBackdropClick() {
  emit('close')
}
</script>

<template>
  <div
    class="niche-backdrop"
    role="dialog"
    aria-modal="true"
    :aria-labelledby="`niche-title-${location.id}`"
    @click="onBackdropClick"
  >
    <section class="niche-glass" @click.stop>
      <div class="niche-top">
        <div>
          <p class="eyebrow">De glazen nis · {{ location.place }}</p>
          <h2 :id="`niche-title-${location.id}`" class="niche-title">
            {{ location.name }}
          </h2>
          <p class="niche-desc">{{ descriptions[location.id] }}</p>
        </div>
        <button type="button" class="close-btn" @click="emit('close')">
          Sluiten ✕
        </button>
      </div>

      <form class="card-form" @submit.prevent="onSubmit">
        <label class="field-label" for="kaartje">Jouw kaartje</label>
        <textarea
          id="kaartje"
          v-model="message"
          maxlength="280"
          rows="3"
          placeholder="Schrijf een stille boodschap…"
        />
        <div class="form-row">
          <label class="sr-only" for="ondertekening">Ondertekening (optioneel)</label>
          <input
            id="ondertekening"
            v-model="signature"
            maxlength="40"
            placeholder="Ondertekening (optioneel)"
          />
          <span class="counter" aria-live="polite">{{ message.length }}/280</span>
          <button type="submit" class="submit-btn" :disabled="!canSubmit">
            Achterlaten
          </button>
        </div>
      </form>

      <div class="notes-grid">
        <article
          v-for="(note, index) in messages"
          :key="note.id"
          class="paper-note"
          :style="{ transform: `rotate(${(index * 37) % 5 - 2}deg)` }"
        >
          <p class="note-text">“{{ note.message }}”</p>
          <p class="note-meta">- {{ note.signature }} · {{ note.date }}</p>
        </article>
      </div>
    </section>
  </div>
</template>
