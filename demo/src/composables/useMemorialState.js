import { computed, ref } from 'vue'
import { seedMessages } from '../data/locations.js'

const STORAGE_KAARTJES = 'mijn-kaartjes'
const STORAGE_KAARSJES = 'kaarsjes'
const STORAGE_MIJN_KAARSJES = 'mijn-kaarsjes'

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '') ?? fallback
  } catch {
    return fallback
  }
}

const myCards = ref({})
const candleCounts = ref({})
const litIds = ref([])
const hydrated = ref(false)

export function useMemorialState() {
  if (!hydrated.value && typeof window !== 'undefined') {
    myCards.value = readJson(STORAGE_KAARTJES, {})
    candleCounts.value = readJson(STORAGE_KAARSJES, {})
    litIds.value = readJson(STORAGE_MIJN_KAARSJES, [])
    hydrated.value = true
  }

  const hasLit = (id) => litIds.value.includes(id)

  const lightCandle = (id) => {
    if (hasLit(id)) return
    candleCounts.value = {
      ...candleCounts.value,
      [id]: (candleCounts.value[id] ?? 0) + 1,
    }
    litIds.value = [...litIds.value, id]
    localStorage.setItem(STORAGE_KAARSJES, JSON.stringify(candleCounts.value))
    localStorage.setItem(STORAGE_MIJN_KAARSJES, JSON.stringify(litIds.value))
  }

  const messagesFor = (id) => [
    ...(myCards.value[id] ?? []),
    ...(seedMessages[id] ?? []),
  ]

  const leaveCard = (id, message, signature) => {
    const text = message.trim().slice(0, 280)
    if (!text) return false

    const card = {
      id: `mine-${Date.now()}`,
      message: text,
      signature: signature.trim().slice(0, 40) || 'Anoniem',
      date: new Date().toLocaleDateString('nl-BE', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    }

    myCards.value = {
      ...myCards.value,
      [id]: [card, ...(myCards.value[id] ?? [])],
    }
    localStorage.setItem(STORAGE_KAARTJES, JSON.stringify(myCards.value))
    return true
  }

  const extraCardCount = computed(() =>
    Object.values(myCards.value).reduce((sum, list) => sum + list.length, 0),
  )

  return {
    myCards,
    candleCounts,
    litIds,
    hasLit,
    lightCandle,
    messagesFor,
    leaveCard,
    extraCardCount,
  }
}
