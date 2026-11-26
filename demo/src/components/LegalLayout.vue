<script setup>
defineProps({
  title: {
    type: String,
    required: true,
  },
})
</script>

<template>
  <div class="legal-page">
    <div class="wood-grain" aria-hidden="true" />
    <header class="legal-header">
      <p class="eyebrow">Het Monument van Papier</p>
      <p class="legal-brand">
        <RouterLink to="/">De Digitale Kamer van Stille Post</RouterLink>
      </p>
      <nav class="legal-nav" aria-label="Hoofdnavigatie">
        <RouterLink to="/">← Terug naar de kamer</RouterLink>
      </nav>
    </header>

    <main class="legal-main">
      <h1>{{ title }}</h1>
      <slot />
    </main>

    <footer class="site-footer legal-footer">
      <nav aria-label="Juridische pagina's">
        <RouterLink to="/legal/disclaimer">Disclaimer</RouterLink>
        <RouterLink to="/legal/toegankelijkheid">Toegankelijkheid</RouterLink>
        <RouterLink to="/legal/privacy">Privacy</RouterLink>
        <RouterLink to="/legal/cookies">Cookies</RouterLink>
      </nav>
      <p class="credit">
        <a href="https://nunziov.be/" rel="noopener noreferrer">Crafted by Nunzio</a>
      </p>
    </footer>
  </div>
</template>
