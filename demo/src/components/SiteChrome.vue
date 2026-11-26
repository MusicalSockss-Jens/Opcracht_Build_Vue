<script setup>
defineProps({
  compact: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <footer class="site-footer" :class="{ compact }">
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
</template>
