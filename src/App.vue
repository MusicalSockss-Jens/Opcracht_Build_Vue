<script setup>
import MapWorld from './components/MapWorld.vue'
</script>

<template>
  <main class="app">
    <h1 class="sr-only">Stille Post wereldkaart</h1>
    <MapWorld />
  </main>
</template>

<style scoped>
.app {
  width: 100%;
  min-height: 100dvh;
  margin: 0;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
