<!-- Real street map (Leaflet + OpenStreetMap). Needs internet for map tiles; EvacuationMap falls back to the drawn map. -->
<script>
  import 'leaflet/dist/leaflet.css';
  import { onMount } from 'svelte';
  import { centerStatus } from '#lib/constants.js';
  import Icon from '#lib/components/ui/Icon.svelte';

  /**
   * @type {{
   *   centers: any[],
   *   tall?: boolean,
   *   onTilesFailed?: () => void
   * }}
   */
  let { centers, tall = false, onTilesFailed } = $props();

  /** Barangay 87, Tacloban City (used when no center has coordinates). */
  const FALLBACK_VIEW = /** @type {[number, number]} */ ([11.2050, 125.0220]);

  let mapEl = $state(/** @type {HTMLDivElement | undefined} */ (undefined));
  /** @type {import('leaflet').Map | null} */
  let map = null;
  /** @type {typeof import('leaflet') | null} */
  let L = null;
  /** @type {import('leaflet').LayerGroup | null} */
  let pinLayer = null;
  /** @type {import('leaflet').Marker | null} */
  let meMarker = null;

  let locating = $state(false);
  let locateError = $state('');
  /** @type {{ center: any, km: number } | null} */
  let nearest = $state(null);

  let mapped = $derived(centers.filter((c) => typeof c.lat === 'number' && typeof c.lng === 'number'));
  let unmappedCount = $derived(centers.length - mapped.length);

  /** @param {unknown} s */
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] ?? ch);

  /** Straight-line distance in km. @param {number} lat1 @param {number} lng1 @param {number} lat2 @param {number} lng2 */
  function km(lat1, lng1, lat2, lng2) {
    const r = Math.PI / 180;
    const a =
      Math.sin(((lat2 - lat1) * r) / 2) ** 2 +
      Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lng2 - lng1) * r) / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(a));
  }

  /**
   * @param {any} c
   * @param {number} [shift] pixels to move the pin sideways, so centers on the same campus do not hide each other
   * @param {number} [order] position in the list, to stagger the drop-in animation
   */
  function pinIcon(c, shift = 0, order = 0) {
    const st = centerStatus(c.status);
    const label = 'C' + (parseInt(String(c.id).replace(/\D/g, ''), 10) || '');
    return /** @type {typeof import('leaflet')} */ (L).divIcon({
      className: 'eb-pin',
      html: `<span class="eb-pin-drop" style="animation-delay:${order * 90}ms"><span class="eb-pin-body" style="--pin:${st.color}"><span class="eb-pin-label">${esc(label)}</span></span></span>`,
      iconSize: [36, 44],
      iconAnchor: [18 - shift, 42],
      popupAnchor: [shift, -38]
    });
  }

  /** @param {any} c */
  function popupHtml(c) {
    const st = centerStatus(c.status);
    const free = Math.max(0, c.capacity - c.current);
    return `<div class="eb-pop">
      <span class="eb-pop-badge" style="color:${st.color};background:${st.bg}">${esc(st.label)}</span>
      <strong>${esc(c.name)}</strong>
      <span>${esc(c.current)} / ${esc(c.capacity)} people · ${esc(free)} spaces left</span>
      <a href="/evacuation-centers/${encodeURIComponent(c.id)}">View details &rarr;</a>
    </div>`;
  }

  function drawPins() {
    if (!map || !L || !pinLayer) return;
    pinLayer.clearLayers();
    /** @type {Array<{ lat: number, lng: number, n: number }>} */
    const placed = [];
    for (const [order, c] of mapped.entries()) {
      // Pins within about 30 m of an earlier one are drawn side by side at the same spot.
      const near = placed.find((p) => Math.abs(p.lat - c.lat) < 0.0003 && Math.abs(p.lng - c.lng) < 0.0003);
      const shift = near ? ++near.n * 30 : 0;
      if (!near) placed.push({ lat: c.lat, lng: c.lng, n: 0 });
      L.marker([c.lat, c.lng], { icon: pinIcon(c, shift, order), title: c.name, keyboard: true })
        .bindPopup(popupHtml(c))
        .addTo(pinLayer);
    }
    if (mapped.length > 1) map.fitBounds(L.latLngBounds(mapped.map((c) => [c.lat, c.lng])), { padding: [40, 40], maxZoom: 16 });
    else if (mapped.length === 1) map.setView([mapped[0].lat, mapped[0].lng], 16);
  }

  function locate() {
    locateError = '';
    if (!('geolocation' in navigator)) {
      locateError = 'This browser cannot share your location.';
      return;
    }
    locating = true;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        locating = false;
        if (!map || !L) return;
        const { latitude, longitude } = pos.coords;
        meMarker?.remove();
        meMarker = L.marker([latitude, longitude], {
          icon: L.divIcon({ className: 'eb-me', html: '<span></span>', iconSize: [20, 20], iconAnchor: [10, 10] }),
          title: 'You are here'
        }).addTo(map);
        // Only centers that can still take people count as "nearest".
        const usable = mapped.filter((c) => c.status === 'open' || c.status === 'partial');
        const ranked = usable
          .map((c) => ({ center: c, km: km(latitude, longitude, c.lat, c.lng) }))
          .sort((a, b) => a.km - b.km);
        nearest = ranked[0] ?? null;
        const pts = [[latitude, longitude], ...(nearest ? [[nearest.center.lat, nearest.center.lng]] : [])];
        map.fitBounds(L.latLngBounds(/** @type {any} */ (pts)), { padding: [60, 60], maxZoom: 16 });
        if (!nearest) locateError = 'No open evacuation center is on the map right now.';
      },
      (err) => {
        locating = false;
        locateError = err.code === err.PERMISSION_DENIED ? 'Location permission was denied.' : 'Could not get your location. Try again outdoors.';
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  }

  onMount(() => {
    let cancelled = false;
    let loaded = 0;
    let failed = 0;
    (async () => {
      L = (await import('leaflet')).default;
      if (cancelled || !mapEl) return;
      map = L.map(mapEl, { center: FALLBACK_VIEW, zoom: 15, scrollWheelZoom: false, zoomControl: true });
      const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);
      tiles.on('tileload', () => loaded++);
      tiles.on('tileerror', () => {
        failed++;
        if (failed >= 4 && loaded === 0) onTilesFailed?.();
      });
      pinLayer = L.layerGroup().addTo(map);
      drawPins();
    })();
    return () => {
      cancelled = true;
      map?.remove();
      map = null;
    };
  });

  // Redraw when staff data changes (e.g. after navigation).
  $effect(() => {
    void mapped;
    drawPins();
  });
</script>

<div class="space-y-3">
  <div class="relative isolate rounded-xl overflow-hidden border border-line">
    <div bind:this={mapEl} class="w-full {tall ? 'h-[60vh] min-h-[380px] max-h-[640px]' : 'h-[340px] sm:h-[400px]'} bg-surface-3" role="region" aria-label="Street map of evacuation centers"></div>
    <button
      type="button"
      onclick={locate}
      disabled={locating}
      class="btn btn-primary btn-sm absolute top-3 right-3 z-[500] shadow-lg"
    >
      <Icon name="mapPin" class="w-4 h-4" />
      {locating ? 'Finding you…' : 'Nearest open center'}
    </button>
  </div>

  {#if nearest}
    {@const st = centerStatus(nearest.center.status)}
    <a href="/evacuation-centers/{nearest.center.id}" class="card card-hover flex items-center gap-3 p-3.5">
      <span class="icon-tile" style="--tile: {st.color}"><Icon name="building" class="w-5 h-5" /></span>
      <span class="flex-1 min-w-0">
        <span class="block text-xs text-subtle">Nearest open center · about {nearest.km < 1 ? `${Math.round(nearest.km * 1000)} m` : `${nearest.km.toFixed(1)} km`} straight-line</span>
        <span class="block font-semibold text-ink truncate">{nearest.center.name}</span>
      </span>
      <span class="badge" style="--badge: {st.color}; --badge-bg: {st.bg}">{st.label}</span>
    </a>
    <p class="text-xs text-subtle">Follow the marked evacuation routes and BHERT instructions; the straight-line distance is not a walking route. Your location stays on your phone.</p>
  {/if}
  {#if locateError}
    <p class="text-xs font-medium text-danger">{locateError}</p>
  {/if}
  {#if unmappedCount > 0}
    <p class="text-xs text-subtle">{unmappedCount} center{unmappedCount === 1 ? ' has' : 's have'} no map location yet and {unmappedCount === 1 ? 'is' : 'are'} not shown.</p>
  {/if}
</div>

<style>
  :global(.eb-pin) {
    background: none;
    border: 0;
  }
  :global(.eb-pin-drop) {
    display: block;
    animation: pin-drop 0.35s var(--ease-spring) both;
  }
  :global(.eb-pin-body) {
    position: relative;
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 50% 50% 50% 0;
    transform: rotate(-45deg);
    background: var(--pin);
    border: 3px solid #fff;
    box-shadow: 0 4px 10px rgb(13 17 23 / 0.3);
  }
  :global(.eb-pin-label) {
    transform: rotate(45deg);
    color: #fff;
    font: 700 11px/1 var(--font-mono);
  }
  :global(.eb-me span) {
    display: block;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #2563eb;
    border: 3px solid #fff;
    box-shadow: 0 0 0 6px rgb(37 99 235 / 0.25);
  }
  :global(.eb-pop) {
    display: grid;
    gap: 4px;
    font: 13px/1.4 var(--font-sans);
    min-width: 190px;
  }
  :global(.eb-pop-badge) {
    justify-self: start;
    font-size: 11px;
    font-weight: 700;
    padding: 1px 8px;
    border-radius: 999px;
  }
  :global(.eb-pop a) {
    font-weight: 600;
    color: var(--color-primary);
  }
</style>
