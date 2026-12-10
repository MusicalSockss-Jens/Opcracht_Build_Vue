<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Map as MapLibreMap, NavigationControl } from '../lib/maplibreSetup.js'
import { addLocationMarkers } from '../lib/locationMarkers.js'
import { getLocationById } from '../data/locations.js'
import { useLocale } from '../i18n/useLocale.js'
import LanguageSwitch from './LanguageSwitch.vue'
import LocationInfo from './LocationInfo.vue'
import LocationPanel from './LocationPanel.vue'

const host = ref(null)
const activeLocation = ref(null)
const { t } = useLocale()

let map
let resizeObserver

onMounted(() => {
  const container = host.value
  if (!container) return

  map = new MapLibreMap({
    container,
    /*
    STYLES OF THE MAP - Official OpenFreeMap
      Dark (nu)
        URL: https://tiles.openfreemap.org/styles/dark
      Liberty:
        URL: https://tiles.openfreemap.org/styles/liberty
      Bright
        URL: https://tiles.openfreemap.org/styles/bright
      Positron
        URL: https://tiles.openfreemap.org/styles/positron
      Fiord
        URL: https://tiles.openfreemap.org/styles/fiord
    */
    style: 'https://tiles.openfreemap.org/styles/dark',
    center: [14, 49],
    zoom: 3.4,
    attributionControl: { compact: true },
  })

  map.addControl(new NavigationControl({ showCompass: false }), 'bottom-right')

  // Markers + clusters once the basemap style is ready
  map.on('load', () => {
    addLocationMarkers(map, {
      onSelectLocation: openLocationById,
    })
    // Dev helper: inspect / click-test from browser console
    if (import.meta.env.DEV) {
      window.__stillePostMap = map
    }
  })

  /*
  ============================================================
  OWN MAP COLORS
  Place your color code INSIDE the map.on('load', ...) below.
  Wait for 'load' first, otherwise the layers do not exist yet.

  1. Uncomment the map.on('load', ...) block
  2. Change the hex colors to your brand colors
  3. Layer names come from the style JSON, e.g.:
     https://tiles.openfreemap.org/styles/dark

  Example (Stille Post vibe):
  */
  // map.on('load', () => {
  //   // Background / land base
  //   if (map.getLayer('background')) {
  //     map.setPaintProperty('background', 'background-color', '#0B0C0E')
  //   }
  //
  //   // Water
  //   if (map.getLayer('water')) {
  //     map.setPaintProperty('water', 'fill-color', '#050608')
  //   }
  //
  //   // Example road color (name can differ per style)
  //   if (map.getLayer('road_path')) {
  //     map.setPaintProperty('road_path', 'line-color', '#E5DFD3')
  //   }
  // })

  resizeObserver = new ResizeObserver(() => {
    map?.resize()
  })
  resizeObserver.observe(container)
})

function openLocationById(locationId) {
  activeLocation.value = getLocationById(locationId)
}

// Fly the map to a chosen gedenkplaats + show Wikipedia info
function onSelectLocation(location) {
  activeLocation.value = location
  if (!map) return

  map.flyTo({
    center: [location.lng, location.lat],
    zoom: location.zoom ?? 13,
    essential: true,
  })
}

function closeLocationInfo() {
  activeLocation.value = null
}

// Zoom back out to the Europe overview of all sites
function onOverview() {
  activeLocation.value = null
  if (!map) return

  map.flyTo({
    center: [14, 49],
    zoom: 3.4,
    essential: true,
  })
}

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  map?.remove()
  map = null
})
</script>

<template>
  <div class="map-world-wrap">
    <div
      ref="host"
      class="map-world"
      role="application"
      :aria-label="t('mapAria')"
    ></div>

    <LanguageSwitch />
    <LocationInfo :location="activeLocation" @close="closeLocationInfo" />
    <LocationPanel @select="onSelectLocation" @overview="onOverview" />
  </div>
</template>

<style scoped>
.map-world-wrap {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 100dvh;
  overflow: hidden;
  background: #0b0c0e;
}

.map-world {
  width: 100%;
  height: 100%;
  min-height: 100dvh;
}

.map-world :deep(.maplibregl-canvas:focus-visible) {
  outline: 3px solid #e5dfd3;
  outline-offset: -3px;
}

.map-world :deep(.maplibregl-ctrl-group) {
  background: rgba(11, 12, 14, 0.88);
  border: 1px solid rgba(229, 223, 211, 0.28);
  box-shadow: none;
}

.map-world :deep(.maplibregl-ctrl-group button) {
  background-color: transparent;
  width: 2.25rem;
  height: 2.25rem;
}

.map-world :deep(.maplibregl-ctrl-group button + button) {
  border-top-color: rgba(229, 223, 211, 0.2);
}

.map-world :deep(.maplibregl-ctrl-icon) {
  filter: invert(1) brightness(0.92);
}

.map-world :deep(.maplibregl-ctrl-attrib) {
  background: rgba(11, 12, 14, 0.72);
  color: #e5dfd3;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 0.7rem;
}

.map-world :deep(.maplibregl-ctrl-attrib a) {
  color: #e5dfd3;
}

.map-world :deep(.maplibregl-ctrl-attrib a:focus-visible) {
  outline: 2px solid #e5dfd3;
  outline-offset: 2px;
}

@media (max-width: 640px) {
  .map-world :deep(.maplibregl-ctrl-bottom-right) {
    margin: 0 0.5rem 0.5rem 0;
  }

  .map-world :deep(.maplibregl-ctrl-attrib) {
    font-size: 0.65rem;
    max-width: 70vw;
  }
}
</style>
