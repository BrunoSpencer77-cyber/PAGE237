import { maplibreGL } from '@maplibre/maplibre-gl-leaflet';
import { setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';

// OpenFreeMap provides commercial-use OpenStreetMap vector tiles without an API key.
setWorkerUrl(workerUrl);

export const createPage237Basemap = () => maplibreGL({
  style: 'https://tiles.openfreemap.org/styles/positron',
  attributionControl: true,
  cooperativeGestures: true,
});
