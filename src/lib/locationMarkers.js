import { getAllLocations } from '../data/locations.js'
import { LngLatBounds } from './maplibreSetup.js'

const SOURCE_ID = 'gedenkplaatsen'
const LAYER_CLUSTER_GLOW = 'gedenkplaatsen-cluster-glow'
const LAYER_CLUSTER = 'gedenkplaatsen-cluster'
const LAYER_CLUSTER_LABEL = 'gedenkplaatsen-cluster-label'
const LAYER_POINT = 'gedenkplaatsen-point'
const LAYER_POINT_LABEL = 'gedenkplaatsen-point-label'

/** Build GeoJSON from all locations (preset + custom later). */
export function locationsToGeoJSON(locations = getAllLocations()) {
  return {
    type: 'FeatureCollection',
    features: locations.map((location) => ({
      type: 'Feature',
      id: location.id,
      properties: {
        id: location.id,
        name: location.name,
        zoom: location.zoom ?? 13,
      },
      geometry: {
        type: 'Point',
        coordinates: [location.lng, location.lat],
      },
    })),
  }
}

/**
 * Add clustered markers + labels on the map.
 * Clusters: automatic count of locations in that radius
 * Points: white dot + place name
 * @param {import('maplibre-gl').Map} map
 * @param {{ onSelectLocation?: (locationId: string) => void }} [options]
 */
export function addLocationMarkers(map, options = {}) {
  if (!map || map.getSource(SOURCE_ID)) return

  const { onSelectLocation } = options

  map.addSource(SOURCE_ID, {
    type: 'geojson',
    data: locationsToGeoJSON(),
    cluster: true,
    // How close points must be (in px) to merge into one cluster
    clusterRadius: 70,
    // Above this zoom, clusters split into separate markers
    clusterMaxZoom: 10,
  })

  // Soft glow behind cluster circles
  map.addLayer({
    id: LAYER_CLUSTER_GLOW,
    type: 'circle',
    source: SOURCE_ID,
    filter: ['has', 'point_count'],
    paint: {
      'circle-color': '#e5dfd3',
      'circle-opacity': 0.2,
      'circle-radius': [
        'step',
        ['get', 'point_count'],
        34,
        3,
        42,
        5,
        50,
      ],
      'circle-blur': 0.6,
    },
  })

  // Main cluster circle
  map.addLayer({
    id: LAYER_CLUSTER,
    type: 'circle',
    source: SOURCE_ID,
    filter: ['has', 'point_count'],
    paint: {
      'circle-color': 'rgba(229, 223, 211, 0.28)',
      'circle-stroke-color': 'rgba(229, 223, 211, 0.75)',
      'circle-stroke-width': 1.25,
      'circle-radius': [
        'step',
        ['get', 'point_count'],
        26,
        3,
        32,
        5,
        38,
      ],
    },
  })

  // Cluster label: only the automatic location count
  map.addLayer({
    id: LAYER_CLUSTER_LABEL,
    type: 'symbol',
    source: SOURCE_ID,
    filter: ['has', 'point_count'],
    layout: {
      'text-field': ['get', 'point_count_abbreviated'],
      'text-font': ['Noto Sans Regular'],
      'text-size': 16,
      'text-allow-overlap': true,
      'text-ignore-placement': true,
    },
    paint: {
      'text-color': '#e5dfd3',
      'text-opacity': 1,
    },
  })

  // Single location dot
  map.addLayer({
    id: LAYER_POINT,
    type: 'circle',
    source: SOURCE_ID,
    filter: ['!', ['has', 'point_count']],
    paint: {
      'circle-color': '#e5dfd3',
      'circle-radius': 5.5,
      'circle-stroke-color': 'rgba(11, 12, 14, 0.9)',
      'circle-stroke-width': 1.5,
    },
  })

  // Single location label: name only
  map.addLayer({
    id: LAYER_POINT_LABEL,
    type: 'symbol',
    source: SOURCE_ID,
    filter: ['!', ['has', 'point_count']],
    layout: {
      'text-field': ['get', 'name'],
      'text-font': ['Noto Sans Regular'],
      'text-size': 13,
      'text-offset': [0, 1.2],
      'text-anchor': 'top',
      'text-optional': true,
      'text-padding': 2,
    },
    paint: {
      'text-color': '#e5dfd3',
      'text-halo-color': 'rgba(11, 12, 14, 0.9)',
      'text-halo-width': 1.5,
    },
  })

  const clusterLayers = [LAYER_CLUSTER_GLOW, LAYER_CLUSTER, LAYER_CLUSTER_LABEL]
  const pointLayers = [LAYER_POINT, LAYER_POINT_LABEL]

  // One click: zoom so all locations inside the cluster become visible
  // MapLibre v6 uses Promises for cluster helpers (no callback API)
  async function zoomToCluster(feature) {
    const clusterId = Number(feature.properties.cluster_id)
    const pointCount = Number(feature.properties.point_count) || 20
    const source = map.getSource(SOURCE_ID)
    if (!source || Number.isNaN(clusterId)) return

    try {
      const leaves = await source.getClusterLeaves(clusterId, pointCount, 0)
      const bounds = new LngLatBounds()

      for (const leaf of leaves) {
        bounds.extend(leaf.geometry.coordinates)
      }

      // Single point fallback (should be rare for clusters)
      if (leaves.length === 1) {
        flyToPoint(leaves[0])
        return
      }

      map.fitBounds(bounds, {
        padding: 80,
        maxZoom: 14,
        duration: 700,
      })
    } catch {
      // Fallback if leaves cannot be read
      const zoom = await source.getClusterExpansionZoom(clusterId).catch(() => map.getZoom() + 2)
      map.easeTo({
        center: feature.geometry.coordinates,
        zoom,
        duration: 500,
      })
    }
  }

  function flyToPoint(feature) {
    map.flyTo({
      center: feature.geometry.coordinates,
      zoom: feature.properties.zoom ?? 13,
      essential: true,
    })

    // Open Wikipedia info for this place
    if (feature.properties?.id) {
      onSelectLocation?.(feature.properties.id)
    }
  }

  // One click handler: works on circle, glow and number label
  map.on('click', (event) => {
    const clusterHit = map.queryRenderedFeatures(event.point, {
      layers: clusterLayers,
    })[0]

    if (clusterHit) {
      zoomToCluster(clusterHit)
      return
    }

    const pointHit = map.queryRenderedFeatures(event.point, {
      layers: pointLayers,
    })[0]

    if (pointHit) {
      flyToPoint(pointHit)
    }
  })

  // Pointer cursor on interactive layers
  for (const layerId of [...clusterLayers, ...pointLayers]) {
    map.on('mouseenter', layerId, () => {
      map.getCanvas().style.cursor = 'pointer'
    })
    map.on('mouseleave', layerId, () => {
      map.getCanvas().style.cursor = ''
    })
  }
}

/** Refresh marker source after locations change (e.g. custom added later). */
export function refreshLocationMarkers(map, locations = getAllLocations()) {
  const source = map?.getSource(SOURCE_ID)
  if (!source) return
  source.setData(locationsToGeoJSON(locations))
}
