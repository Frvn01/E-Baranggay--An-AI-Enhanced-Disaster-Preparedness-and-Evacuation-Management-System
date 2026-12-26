<!-- Interactive Barangay 87 GIS Map (modeled on Barangay 87, Tacloban City boundary map) -->
<script>
  import { centerStatus } from '#lib/constants.js';
  import Icon from '#lib/components/ui/Icon.svelte';

  /**
   * @type {{
   *   centers: Array<{ id: string, name: string, address: string, capacity: number, current: number, status: string, distance: string, lat: number, lng: number }>,
   *   compact?: boolean,
   *   onSelectCenter?: (center: any) => void
   * }}
   */
  let { centers = [], compact = false, onSelectCenter = undefined } = $props();

  let showHazards = $state(true);
  let showRoutes = $state(true);
  let showLandmarks = $state(true);
  let zoom = $state(1);
  let selectedId = $state('EC-001');

  /**
   * Pin position on the drawn map (800 x 560), set by staff in Admin → Evacuation Centers.
   * A center without a position is placed along the bottom edge so it is still visible.
   * @param {any} c @param {number} i
   */
  function pinPosition(c, i) {
    if (typeof c.mapX === 'number' && typeof c.mapY === 'number') return { x: c.mapX, y: c.mapY };
    return { x: 60 + ((i * 70) % 680), y: 525 };
  }

  /** Short pin label: EC-001 -> C1, EC-012 -> C12. @param {string} id */
  const pinLabel = (id) => 'C' + (parseInt(id.replace(/\D/g, ''), 10) || '?');

  let selectedCenter = $derived(centers.find(c => c.id === selectedId) ?? centers[0]);

  /** @param {any} c */
  function handleCenterClick(c) {
    selectedId = c.id;
    if (onSelectCenter) onSelectCenter(c);
  }

  /** @param {string} status */
  const statusColor = (status) => centerStatus(status).color;
</script>

<div class="bg-white rounded-2xl border border-[#DEE2E6] p-2">
  <!-- Toolbar -->
  <div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-[#DEE2E6]">
    <div class="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onclick={() => showRoutes = !showRoutes}
        class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors"
        style={showRoutes
          ? 'background: #ECFDF5; color: #1B4332; border-color: #A7F3D0;'
          : 'background: #FFFFFF; color: #495057; border-color: #DEE2E6;'}
      >
        <span class="w-2.5 h-0.5 bg-[#2D6A4F] inline-block"></span>
        Evacuation Routes
      </button>
      <button
        type="button"
        onclick={() => showHazards = !showHazards}
        class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors"
        style={showHazards
          ? 'background: #FFFBEB; color: #996300; border-color: #FDE68A;'
          : 'background: #FFFFFF; color: #495057; border-color: #DEE2E6;'}
      >
        <span class="w-2.5 h-2.5 rounded-sm bg-[#F59E0B] opacity-60 inline-block"></span>
        Storm Surge & Flood Zone
      </button>
      {#if !compact}
        <button
          type="button"
          onclick={() => showLandmarks = !showLandmarks}
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors"
          style={showLandmarks
            ? 'background: #F1F5F9; color: #1D3557; border-color: #CBD5E1;'
            : 'background: #FFFFFF; color: #495057; border-color: #DEE2E6;'}
        >
          Landmarks
        </button>
      {/if}
    </div>

    <div class="flex items-center gap-1">
      <button
        type="button"
        onclick={() => zoom = Math.max(0.85, +(zoom - 0.15).toFixed(2))}
        class="w-7 h-7 rounded-lg border border-[#DEE2E6] text-xs font-semibold text-[#0D1117] hover:bg-[#F8F9FA]"
        aria-label="Zoom out"
      >−</button>
      <span class="text-xs font-medium tabular text-[#495057] w-11 text-center">{Math.round(zoom * 100)}%</span>
      <button
        type="button"
        onclick={() => zoom = Math.min(1.45, +(zoom + 0.15).toFixed(2))}
        class="w-7 h-7 rounded-lg border border-[#DEE2E6] text-xs font-semibold text-[#0D1117] hover:bg-[#F8F9FA]"
        aria-label="Zoom in"
      >+</button>
    </div>
  </div>

  <!-- Map Canvas (concentric inner radius: rounded-lg inside p-2 of rounded-2xl) -->
  <div class="relative overflow-hidden rounded-lg bg-[#EDF1F4] mt-2" style="height: {compact ? '320px' : '500px'};">
    <svg
      viewBox="0 0 800 560"
      class="w-full h-full select-none transition-transform duration-200"
      style="transform: scale({zoom}); transform-origin: center center;"
      role="img"
      aria-label="Evacuation map of Barangay 87, Tacloban City showing Manlurip Road, Cogon Road, Baybay coastline, hazard zones, evacuation centers, and safe routes"
    >
      <!-- Land base -->
      <rect width="800" height="560" fill="#ECEFF1" />

      <!-- Green vegetative / coastal park zones -->
      <path d="M510,330 L640,295 L615,430 L390,545 L280,535 L395,410 Z" fill="#D4EAD9" />
      <ellipse cx="520" cy="145" rx="22" ry="12" fill="#A7D7B8" />

      <!-- Sea / Leyte Gulf (East / Baybay coastline) -->
      <path
        d="M745,0 L800,0 L800,560 L440,560 L545,445 L625,355 L655,260 L668,185 L710,95 Z"
        fill="#8ACAE8"
      />
      <!-- Coastal shoreline edge -->
      <path
        d="M745,0 L710,95 L668,185 L655,260 L625,355 L545,445 L440,560"
        fill="none"
        stroke="#6FB5D6"
        stroke-width="2"
      />

      <!-- Northwest creek (Barangay 83-C) -->
      <path
        d="M170,0 C175,55 150,85 110,125 C75,160 55,195 0,245"
        fill="none"
        stroke="#8ACAE8"
        stroke-width="18"
        stroke-linecap="round"
      />

      <!-- Secondary road grid (Barangay 86 & interiors) -->
      <g stroke="#FFFFFF" stroke-width="4" stroke-linecap="round">
        <!-- Barangay 86 grid -->
        <line x1="430" y1="30" x2="650" y2="30" />
        <line x1="440" y1="58" x2="645" y2="58" />
        <line x1="470" y1="0" x2="470" y2="80" />
        <line x1="520" y1="0" x2="520" y2="80" />
        <line x1="570" y1="0" x2="570" y2="85" />
        <!-- Cogon Rd -->
        <line x1="340" y1="0" x2="500" y2="95" stroke-width="6" />
        <line x1="390" y1="55" x2="215" y2="230" />
        <!-- Baybay coastal road -->
        <path d="M685,65 L658,155 L646,245 L615,320" fill="none" stroke-width="5" />
        <!-- Interior residential streets -->
        <line x1="255" y1="335" x2="355" y2="410" />
        <line x1="160" y1="450" x2="295" y2="545" />
        <line x1="490" y1="215" x2="640" y2="225" />
      </g>

      <!-- Main arterial: Manlurip Road -->
      <path
        d="M500,95 C508,145 480,195 415,248 C345,305 275,368 230,435 C205,472 200,508 235,548"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="10"
        stroke-linecap="round"
      />
      <path
        d="M500,95 C508,145 480,195 415,248 C345,305 275,368 230,435 C205,472 200,508 235,548"
        fill="none"
        stroke="#D8DEE4"
        stroke-width="1"
      />

      <!-- Storm Surge & Flood Hazard Zone (Coastal Baybay Strip) -->
      {#if showHazards}
        <path
          d="M595,88 L685,78 L658,195 L638,285 L545,390 L425,495 L325,510 L395,385 L505,270 L565,180 Z"
          fill="#F59E0B"
          fill-opacity="0.22"
          stroke="#D97706"
          stroke-width="1.5"
          stroke-dasharray="5 4"
        />
      {/if}

      <!-- Barangay 87 Official Dashed Boundary (matches uploaded map) -->
      <polygon
        points="500,95 628,85 590,155 585,220 495,295 395,385 335,512 222,508 205,445 255,365 345,285 455,205 496,145"
        fill="#E63946"
        fill-opacity="0.04"
        stroke="#E63946"
        stroke-width="2.2"
        stroke-dasharray="6 4"
      />

      <!-- Safe Evacuation Routes (Green dashed) -->
      {#if showRoutes}
        <!-- Primary inland route along Manlurip Rd to Brgy 87 Hall & Brgy 86 School -->
        <path
          d="M235,485 C270,415 345,320 465,245 L515,140 L525,82"
          fill="none"
          stroke="#2D6A4F"
          stroke-width="3.5"
          stroke-dasharray="8 5"
          stroke-linecap="round"
        />
        <!-- Coastal escape perpendicular west from Baybay to Manlurip -->
        <path
          d="M585,220 L465,245 L335,285 L118,318"
          fill="none"
          stroke="#2D6A4F"
          stroke-width="3"
          stroke-dasharray="6 4"
          stroke-linecap="round"
        />
      {/if}

      <!-- Neighboring Barangay & Road Labels -->
      <g font-family="Inter, sans-serif" font-weight="600" fill="#495057" font-size="11" letter-spacing="0.4">
        <text x="48" y="65">BARANGAY 83-C</text>
        <text x="58" y="80" font-size="10" font-weight="500">(SAN JOSE)</text>
        <text x="572" y="24">BARANGAY 86</text>
        <text x="455" y="345">BARANGAY 89</text>
        <text x="545" y="388">BARANGAY 90</text>
        <text x="556" y="402" font-size="10" font-weight="500">(SAN JOSE)</text>
      </g>

      <g font-family="Inter, sans-serif" font-weight="600" fill="#1D3557" font-size="11">
        <text x="360" y="70" transform="rotate(-36 360 70)">Cogon Rd</text>
        <text x="330" y="295" transform="rotate(-38 330 295)">Manlurip Road</text>
        <text x="642" y="160" transform="rotate(-68 642 160)">Baybay</text>
      </g>

      <!-- Key Local Landmarks (from uploaded map) -->
      {#if showLandmarks}
        <g font-family="Inter, sans-serif" font-size="10" fill="#0D1117" font-weight="500">
          <circle cx="315" cy="128" r="4" fill="#495057" />
          <text x="324" y="131">Randevu Travellers Inn</text>

          <circle cx="358" cy="190" r="4" fill="#495057" />
          <text x="367" y="193">Espazzi.ph</text>

          <circle cx="115" cy="295" r="4" fill="#495057" />
          <text x="124" y="298">BMF Homestay</text>

          <circle cx="242" cy="348" r="4" fill="#495057" />
          <text x="140" y="345">Doorz @ Manlurip</text>

          <circle cx="245" cy="402" r="4" fill="#495057" />
          <text x="255" y="405">Madison Park Hotel</text>

          <circle cx="195" cy="472" r="4" fill="#D97706" />
          <text x="205" y="475">Kaligan (Flavors of Home)</text>
        </g>
      {/if}

      <!-- Evacuation Center Pins -->
      {#each centers as c, i (c.id)}
        {@const pos = pinPosition(c, i)}
        {@const isSel = c.id === selectedId}
        {@const pinCol = statusColor(c.status)}
        <g
          class="cursor-pointer"
          transform="translate({pos.x}, {pos.y})"
          onclick={() => handleCenterClick(c)}
          role="button"
          tabindex="0"
          onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && handleCenterClick(c)}
          aria-label="{c.name} — {c.current} of {c.capacity} occupied"
        >
          {#if isSel}
            <circle r="22" fill="#1D3557" fill-opacity="0.14" />
          {/if}
          <rect
            x="-14"
            y="-14"
            width="28"
            height="28"
            rx="8"
            fill={isSel ? '#1D3557' : '#FFFFFF'}
            stroke={isSel ? '#FFFFFF' : '#1D3557'}
            stroke-width="2"
          />
          <text
            x="0"
            y="4"
            text-anchor="middle"
            font-family="JetBrains Mono, monospace"
            font-size="9"
            font-weight="700"
            fill={isSel ? '#FFFFFF' : '#1D3557'}
          >
            {pinLabel(c.id)}
          </text>
          <circle cx="11" cy="-11" r="4.5" fill={pinCol} stroke="#FFFFFF" stroke-width="1.5" />
        </g>
      {/each}
    </svg>

    <!-- Selected Center Floating Card -->
    {#if selectedCenter}
      {@const col = statusColor(selectedCenter.status)}
      <div class="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-80 bg-white rounded-xl border border-[#DEE2E6] p-3.5 shadow-sm">
        <div class="flex items-start justify-between gap-2 mb-1">
          <span class="font-mono text-xs text-[#495057]">{selectedCenter.id}</span>
          <span
            class="text-xs font-semibold px-2 py-0.5 rounded-md"
            style="background: {col}18; color: {col};"
          >
            {centerStatus(selectedCenter.status).label}
          </span>
        </div>
        <p class="text-sm font-semibold text-[#0D1117] text-balance">{selectedCenter.name}</p>
        <p class="text-xs text-[#495057] mt-0.5">{selectedCenter.distance}</p>
        <div class="flex items-center justify-between mt-2.5 pt-2.5 border-t border-[#DEE2E6] text-xs">
          <span class="tabular font-semibold text-[#0D1117]">
            {selectedCenter.current} / {selectedCenter.capacity} occupied
          </span>
          <a
            href="/evacuation-centers/{selectedCenter.id}"
            class="inline-flex items-center gap-1 font-semibold text-[#1D3557] hover:text-[#E63946] transition-colors"
          >
            Details
            <Icon name="chevronRight" class="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    {/if}
  </div>
</div>
