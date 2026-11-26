<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import maplibregl from '../lib/maplibreSetup.js'
import 'maplibre-gl/dist/maplibre-gl.css'
import { locations } from '../data/locations.js'

const props = defineProps({
  selectedId: {
    type: String,
    default: null,
  },
  litIds: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['select'])

const mapEl = ref(null)
let map = null
const markerEls = {}
let clusterMarkers = []

function clearClusters() {
  clusterMarkers.forEach((marker) => marker.remove())
  clusterMarkers = []
}

function updateClusters() {
  if (!map) return
  clearClusters()

  const projected = locations.map((loc) => ({
    loc,
    point: map.project([loc.lng, loc.lat]),
  }))
  const used = new Set()

  projected.forEach((entry) => {
    if (used.has(entry.loc.id)) return

    const group = projected.filter(
      (other) =>
        !used.has(other.loc.id) &&
        Math.hypot(entry.point.x - other.point.x, entry.point.y - other.point.y) < 60,
    )
    group.forEach((item) => used.add(item.loc.id))

    const alone = group.length === 1
    group.forEach((item) => {
      const el = markerEls[item.loc.id]
      if (el) el.style.display = alone ? '' : 'none'
    })
    if (alone) return

    const lng = group.reduce((sum, item) => sum + item.loc.lng, 0) / group.length
    const lat = group.reduce((sum, item) => sum + item.loc.lat, 0) / group.length
    const cards = group.reduce((sum, item) => sum + item.loc.count, 0)

    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'memorial-cluster'
    button.setAttribute(
      'aria-label',
      `${group.length} gedenkplaatsen, ${cards} kaartjes`,
    )
    button.innerHTML = `<span>${group.length}</span><em>${cards}</em>`
    button.addEventListener('click', (event) => {
      event.stopPropagation()
      const bounds = new maplibregl.LngLatBounds()
      group.forEach((item) => bounds.extend([item.loc.lng, item.loc.lat]))
      const nextZoom = Math.min(
        map.getZoom() + 4 > 17 ? 17 : Math.max(map.getZoom() + 3, 6),
        17,
      )
      map.fitBounds(bounds, { padding: 160, maxZoom: nextZoom })
    })

    clusterMarkers.push(
      new maplibregl.Marker({ element: button }).setLngLat([lng, lat]).addTo(map),
    )
  })
}

function addMarkersAndLayers() {
  if (!map) return

  const style = map.getStyle()
  style?.layers?.forEach((layer) => {
    if (layer.type === 'symbol') {
      map.setLayoutProperty(layer.id, 'visibility', 'none')
    }
    if (layer.id.startsWith('building')) {
      map.setLayoutProperty(layer.id, 'visibility', 'none')
    }
  })

  if (!map.getLayer('buildings-3d') && map.getSource('openmaptiles')) {
    map.addLayer({
      id: 'buildings-3d',
      type: 'fill-extrusion',
      source: 'openmaptiles',
      'source-layer': 'building',
      minzoom: 13,
      paint: {
        'fill-extrusion-color': '#E5DFD3',
        'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 8],
        'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
        'fill-extrusion-opacity': [
          'interpolate',
          ['linear'],
          ['zoom'],
          13,
          0,
          14.5,
          0.18,
        ],
      },
    })
  }

  if (!Object.keys(markerEls).length) {
    locations.forEach((loc) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = loc.labelLeft ? 'memorial-marker is-left' : 'memorial-marker'
      button.setAttribute('aria-label', `${loc.name}, ${loc.count} kaartjes`)
      button.innerHTML = `<span class="dot"></span><span class="label">${loc.name}<em>${loc.count}</em></span>`
      button.addEventListener('click', (event) => {
        event.stopPropagation()
        emit('select', loc)
      })
      if (props.selectedId === loc.id) button.classList.add('is-active')
      if (props.litIds.includes(loc.id)) button.classList.add('is-lit')
      markerEls[loc.id] = button
      new maplibregl.Marker({
        element: button,
        anchor: loc.labelLeft ? 'right' : 'left',
      })
        .setLngLat([loc.lng, loc.lat])
        .addTo(map)
    })
  }

  updateClusters()
}

onMounted(() => {
  if (!mapEl.value) return

  map = new maplibregl.Map({
    container: mapEl.value,
    style: 'https://tiles.openfreemap.org/styles/dark',
    center: [14, 49],
    zoom: 3.4,
    attributionControl: { compact: true },
  })

  map.addControl(
    new maplibregl.NavigationControl({ showCompass: false }),
    'bottom-right',
  )

  map.on('load', addMarkersAndLayers)
  map.on('zoomend', updateClusters)
  map.on('moveend', updateClusters)
})

watch(
  () => props.selectedId,
  (id) => {
    Object.entries(markerEls).forEach(([markerId, el]) => {
      el.classList.toggle('is-active', markerId === id)
    })

    const selected = locations.find((loc) => loc.id === id)
    if (!map) return

    if (selected) {
      map.flyTo({
        center: [selected.lng, selected.lat],
        zoom: 16.2,
        pitch: 60,
        bearing: -20,
        speed: 0.8,
      })
    } else {
      map.flyTo({
        center: [14, 49],
        zoom: 3.4,
        pitch: 0,
        bearing: 0,
        speed: 0.8,
      })
    }
  },
)

watch(
  () => props.litIds,
  (ids) => {
    Object.entries(markerEls).forEach(([markerId, el]) => {
      el.classList.toggle('is-lit', ids.includes(markerId))
    })
  },
  { deep: true },
)

onBeforeUnmount(() => {
  clearClusters()
  map?.remove()
  map = null
})
</script>

<template>
  <div ref="mapEl" class="memorial-map" role="application" aria-label="Kaart met gedenkplaatsen" />
</template>

<style scoped>
.memorial-map {
  width: 100%;
  height: 100%;
}
</style>
