<!-- Admin: Evacuation Centers Management — server-side form actions -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import CapacityMeter from '#lib/components/ui/CapacityMeter.svelte';
  import { enhance } from '$app/forms';

  /** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
  let { data, form } = $props();

  /** @param {string} status */
  function badgeStyle(status) {
    if (status === 'full') return { label: 'Full', color: '#B91C1C', bg: '#FFF1F2' };
    if (status === 'partial') return { label: 'Partial', color: '#996300', bg: '#FFFBEB' };
    return { label: 'Open', color: '#1B4332', bg: '#ECFDF5' };
  }
</script>

<svelte:head>
  <title>Evacuation Centers — Admin — E-Baranggay</title>
</svelte:head>

<div class="max-w-5xl mx-auto space-y-6">
  <div>
    <h1 class="text-2xl font-bold text-[#1D3557] text-balance">Evacuation Center Occupancy Controls</h1>
    <p class="text-sm text-[#495057] mt-1">Manually record headcount updates as residents arrive or depart designated shelters (not automated live sensing)</p>
  </div>

  {#if form?.success}
    <span class="animate-check inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-[#ECFDF5] text-[#1B4332]">
      <Icon name="check" class="w-3.5 h-3.5" />
      Occupancy updated
    </span>
  {/if}

  <div class="space-y-4 stagger">
    {#each data.centers as c}
      {@const st = badgeStyle(c.status)}
      <div class="animate-fade-up bg-white rounded-2xl border border-[#DEE2E6] p-6">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2.5 mb-1.5">
              <span class="text-xs font-mono text-[#495057]">{c.id}</span>
              <span class="text-xs font-semibold px-2.5 py-0.5 rounded-md" style="background: {st.bg}; color: {st.color};">{st.label}</span>
            </div>
            <h2 class="font-bold text-base text-[#1D3557] text-balance">{c.name}</h2>
            <p class="text-sm text-[#495057] mt-0.5 mb-4 tabular">{c.address} · {c.contact}</p>
            <div class="max-w-md">
              <CapacityMeter current={c.current} capacity={c.capacity} status={c.status} />
            </div>
          </div>

          <div class="shrink-0 space-y-2">
            <p class="text-xs font-semibold uppercase tracking-wide text-[#495057]">Adjust Evacuee Count</p>
            <div class="flex items-center gap-2">
              {#each [[-10, '−10'], [-1, '−1']] as [delta, label]}
                <form method="POST" action="?/adjustOccupancy" use:enhance>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="delta" value={delta} />
                  <button type="submit" class="px-3 h-9 rounded-lg border border-[#DEE2E6] text-xs font-bold tabular text-[#0D1117] hover:border-[#1D3557]">{label}</button>
                </form>
              {/each}
              <span class="text-sm font-bold tabular min-w-12 text-center text-[#0D1117]">{c.current}</span>
              {#each [[1, '+1'], [10, '+10']] as [delta, label]}
                <form method="POST" action="?/adjustOccupancy" use:enhance>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="delta" value={delta} />
                  <button type="submit" class="px-3 h-9 rounded-lg border border-[#DEE2E6] text-xs font-bold tabular text-[#1B4332] hover:border-[#2D6A4F]">{label}</button>
                </form>
              {/each}
            </div>
          </div>
        </div>
      </div>
    {/each}
  </div>
</div>
