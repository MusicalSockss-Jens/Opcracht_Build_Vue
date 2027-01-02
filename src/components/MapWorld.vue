<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import {
  AttributionControl,
  Map as MapLibreMap,
  NavigationControl,
} from '../lib/maplibreSetup.js'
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
    // Own attribution control below: start as "i" button, expand on click
    attributionControl: false,
  })

  map.addControl(new NavigationControl({ showCompass: false }), 'bottom-right')
  map.addControl(new AttributionControl({ compact: true }), 'bottom-right')

  // Markers + clusters once the basemap style is ready
  map.on('load', () => {
    addLocationMarkers(map, {
      onSelectLocation: openLocationById,
    })

    // Force collapsed "i" credit button (license text on click)
    const attrib = container.querySelector('.maplibregl-ctrl-attrib')
    if (attrib) {
      attrib.classList.add('maplibregl-compact')
      attrib.classList.remove('maplibregl-compact-show')
    }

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

/* Stack zoom + info under each other in the bottom-right */
.map-world :deep(.maplibregl-ctrl-bottom-right) {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.45rem;
  right: 0.85rem;
  bottom: 0.85rem;
}

.map-world :deep(.maplibregl-ctrl-bottom-right .maplibregl-ctrl) {
  float: none;
  margin: 0;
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

/* Kill MapLibre's default blue focus glow */
.map-world :deep(.maplibregl-ctrl-attrib-button:focus),
.map-world :deep(.maplibregl-ctrl-group button:focus) {
  box-shadow: none;
}

/* Collapsed credit button: same size/look as zoom buttons */
.map-world :deep(.maplibregl-ctrl-attrib.maplibregl-compact) {
  position: relative;
  box-sizing: border-box;
  width: 2.25rem;
  height: 2.25rem;
  min-height: 2.25rem;
  padding: 0;
  margin: 0;
  border: 1px solid rgba(229, 223, 211, 0.28);
  border-radius: 0;
  background: rgba(11, 12, 14, 0.88);
  color: #e5dfd3;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 0.7rem;
  overflow: visible;
}

.map-world :deep(.maplibregl-ctrl-attrib.maplibregl-compact .maplibregl-ctrl-attrib-button) {
  display: block;
  position: absolute;
  inset: 0;
  top: 0;
  right: 0;
  left: 0;
  bottom: 0;
  width: 2.25rem;
  height: 2.25rem;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background-color: transparent;
  background-image: none;
  color: #e5dfd3;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 0.95rem;
  font-style: italic;
  line-height: 2.25rem;
  text-align: center;
  box-shadow: none;
}

.map-world :deep(.maplibregl-ctrl-attrib.maplibregl-compact .maplibregl-ctrl-attrib-button)::after {
  content: 'i';
}

/* Expanded: credits panel, close (×) in the top-right corner */
.map-world :deep(.maplibregl-ctrl-attrib.maplibregl-compact-show) {
  width: auto;
  max-width: min(70vw, 20rem);
  height: auto;
  min-height: 2.25rem;
  padding: 0.55rem 2.1rem 0.55rem 0.7rem;
}

.map-world :deep(.maplibregl-ctrl-attrib.maplibregl-compact-show .maplibregl-ctrl-attrib-button) {
  inset: auto;
  top: 0.15rem;
  right: 0.15rem;
  left: auto;
  bottom: auto;
  width: 1.6rem;
  height: 1.6rem;
  line-height: 1.5rem;
  font-size: 1.05rem;
  font-style: normal;
}

.map-world :deep(.maplibregl-ctrl-attrib.maplibregl-compact-show .maplibregl-ctrl-attrib-button)::after {
  content: '×';
}

.map-world :deep(.maplibregl-ctrl-attrib a) {
  color: #e5dfd3;
}

.map-world :deep(.maplibregl-ctrl-attrib a:focus-visible),
.map-world :deep(.maplibregl-ctrl-attrib-button:focus-visible),
.map-world :deep(.maplibregl-ctrl-group button:focus-visible) {
  outline: 2px solid #e5dfd3;
  outline-offset: -2px;
}

@media (max-width: 640px) {
  .map-world :deep(.maplibregl-ctrl-bottom-right) {
    right: 0.5rem;
    bottom: 0.5rem;
  }

  .map-world :deep(.maplibregl-ctrl-attrib.maplibregl-compact-show) {
    max-width: min(72vw, 16rem);
    font-size: 0.65rem;
  }
}
</style>
