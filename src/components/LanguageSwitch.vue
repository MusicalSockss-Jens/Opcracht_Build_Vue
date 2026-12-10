<script setup>
import { useLocale } from '../i18n/useLocale.js'

const { locale, t, setLocale } = useLocale()
</script>

<template>
  <div class="language-switch" role="group" :aria-label="t('language')">
    <button
      type="button"
      class="language-switch__btn"
      :aria-pressed="locale === 'nl'"
      :class="{ 'is-active': locale === 'nl' }"
      @click="setLocale('nl')"
    >
      NL
    </button>
    <button
      type="button"
      class="language-switch__btn"
      :aria-pressed="locale === 'en'"
      :class="{ 'is-active': locale === 'en' }"
      @click="setLocale('en')"
    >
      EN
    </button>
  </div>
</template>

<style scoped>
.language-switch {
  position: absolute;
  top: 0.85rem;
  right: 0.85rem;
  z-index: 3;
  display: inline-flex;
  border: 1px solid rgba(229, 223, 211, 0.28);
  background: rgba(11, 12, 14, 0.92);
  font-family:
    'Segoe UI',
    system-ui,
    -apple-system,
    sans-serif;
}

.language-switch__btn {
  margin: 0;
  padding: 0.45rem 0.65rem;
  border: 0;
  background: transparent;
  color: #e5dfd3;
  font: inherit;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  cursor: pointer;
  opacity: 0.65;
}

.language-switch__btn + .language-switch__btn {
  border-left: 1px solid rgba(229, 223, 211, 0.2);
}

.language-switch__btn.is-active {
  opacity: 1;
  background: rgba(229, 223, 211, 0.1);
}

.language-switch__btn:focus-visible {
  outline: 2px solid #e5dfd3;
  outline-offset: -2px;
}

@media (max-width: 640px) {
  .language-switch {
    top: 0.5rem;
    right: 0.5rem;
  }
}
</style>
