<!-- Admin: Adaptable Barangay Configuration, Staff Credential Controls, & Security Audit Log -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import { enhance } from '$app/forms';

  /** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
  let { data, form } = $props();
</script>

<svelte:head>
  <title>Barangay Config — Admin — E-Baranggay</title>
</svelte:head>

<div class="max-w-4xl mx-auto space-y-6">
  <div class="flex flex-wrap items-start justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-[#1D3557] text-balance">Barangay Profile &amp; Security Settings</h1>
      <p class="text-sm text-[#495057] mt-1">Configure local barangay profile, staff access passwords, and inspect audit logs</p>
    </div>
    {#if form?.configSuccess || form?.resetSuccess}
      <span class="animate-check inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-[#ECFDF5] text-[#1B4332]">
        <Icon name="check" class="w-3.5 h-3.5" />
        {form?.resetSuccess ? 'Demo baseline restored' : 'Configuration saved'}
      </span>
    {/if}
  </div>

  {#if data.securityStatus.missingSecret || data.securityStatus.usingDefaultPasswords}
    <div class="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex items-start gap-3">
      <Icon name="alert" class="w-5 h-5 text-[#996300] shrink-0 mt-0.5" />
      <div class="text-xs text-[#996300] leading-relaxed">
        <strong class="text-[#0D1117] block mb-0.5">Production Environment Reminder:</strong>
        {#if data.securityStatus.missingSecret}
          <span class="block">• <code class="font-mono">AUTH_SECRET</code> is not set (using ephemeral session key; sessions reset on server restart).</span>
        {/if}
        {#if data.securityStatus.usingDefaultPasswords}
          <span class="block">• Default evaluation passwords are active. Set <code class="font-mono">ADMIN_PASSWORD</code>, <code class="font-mono">OFFICIAL_PASSWORD</code>, and <code class="font-mono">BHERT_PASSWORD</code> in <code class="font-mono">.env</code> before deployment.</span>
        {/if}
      </div>
    </div>
  {/if}

  <!-- Barangay Profile Form -->
  <form method="POST" action="?/saveConfig" use:enhance class="bg-white rounded-2xl border border-[#DEE2E6] p-6 space-y-5">
    <h2 class="font-bold text-[#1D3557]">Local Barangay Profile</h2>
    {#if form?.configError}
      <p class="text-xs font-semibold text-[#B91C1C]">{form.configError}</p>
    {/if}
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label for="cfg-brgy" class="block text-sm font-medium text-[#1D3557] mb-1.5">Barangay Name</label>
        <input id="cfg-brgy" name="barangayName" type="text" required value={data.config.barangayName} class="w-full px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117]" />
      </div>
      <div>
        <label for="cfg-city" class="block text-sm font-medium text-[#1D3557] mb-1.5">City / Municipality</label>
        <input id="cfg-city" name="municipality" type="text" required value={data.config.municipality} class="w-full px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117]" />
      </div>
      <div>
        <label for="cfg-prov" class="block text-sm font-medium text-[#1D3557] mb-1.5">Province</label>
        <input id="cfg-prov" name="province" type="text" required value={data.config.province} class="w-full px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117]" />
      </div>
      <div>
        <label for="cfg-pop" class="block text-sm font-medium text-[#1D3557] mb-1.5">Total Population (PSA Baseline)</label>
        <input id="cfg-pop" name="population2024" type="number" value={data.config.population2024} class="w-full px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117] tabular" />
      </div>
      <div>
        <label for="cfg-hot" class="block text-sm font-medium text-[#1D3557] mb-1.5">Barangay Hotline</label>
        <input id="cfg-hot" name="hotline" type="text" value={data.config.hotline} class="w-full px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117] tabular" />
      </div>
      <div>
        <label for="cfg-drrmo" class="block text-sm font-medium text-[#1D3557] mb-1.5">City DRRMO Hotline</label>
        <input id="cfg-drrmo" name="drrmoHotline" type="text" value={data.config.drrmoHotline} class="w-full px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117] tabular" />
      </div>
      <div>
        <label for="cfg-off" class="block text-sm font-medium text-[#1D3557] mb-1.5">Barangay Officials</label>
        <input id="cfg-off" name="officialsCount" type="number" value={data.config.officialsCount} class="w-full px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117] tabular" />
      </div>
      <div>
        <label for="cfg-bhert" class="block text-sm font-medium text-[#1D3557] mb-1.5">BHERT Members</label>
        <input id="cfg-bhert" name="bhertCount" type="number" value={data.config.bhertCount} class="w-full px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117] tabular" />
      </div>
    </div>

    <div>
      <label for="cfg-alert" class="block text-sm font-medium text-[#1D3557] mb-1.5">Current Barangay Alert Status Banner</label>
      <input id="cfg-alert" name="activeAlertLevel" type="text" value={data.config.activeAlertLevel} class="w-full px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117]" />
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#DEE2E6]">
      <button type="submit" class="px-5 py-2.5 rounded-xl font-semibold text-sm text-white bg-[#1D3557] hover:bg-[#14263F] transition-colors">
        Save Barangay Configuration
      </button>
    </div>
  </form>

  <!-- Separate Reset Form -->
  <div class="bg-white rounded-2xl border border-[#DEE2E6] p-6 flex flex-wrap items-center justify-between gap-4">
    <div>
      <h2 class="font-bold text-[#1D3557] text-sm">Restore Evaluation Dataset</h2>
      <p class="text-xs text-[#495057] mt-0.5">Resets announcements, occupancy, residents, and incidents to Barangay 87 baseline.</p>
    </div>
    <form method="POST" action="?/resetDemo" use:enhance>
      <button type="submit" class="px-4 py-2 rounded-xl font-medium text-xs border border-[#DEE2E6] text-[#495057] hover:border-[#E63946] hover:text-[#E63946] transition-colors">
        Reset Demo Data
      </button>
    </form>
  </div>

  <!-- Staff Password Rotation -->
  <form method="POST" action="?/changePassword" use:enhance class="bg-white rounded-2xl border border-[#DEE2E6] p-6 space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 class="font-bold text-[#1D3557]">Staff Access Password Rotation</h2>
        <p class="text-xs text-[#495057] mt-0.5">Update scrypt password hash for an authorized staff role (runtime rotation).</p>
      </div>
      {#if form?.pwSuccess}
        <span class="animate-check text-xs font-semibold px-2.5 py-1 rounded-md bg-[#ECFDF5] text-[#1B4332]">
          Password updated for {form.pwTarget}
        </span>
      {/if}
    </div>
    {#if form?.pwError}
      <p class="text-xs font-semibold text-[#B91C1C]">{form.pwError}</p>
    {/if}
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label for="pw-user" class="block text-sm font-medium text-[#1D3557] mb-1.5">Staff Account</label>
        <select id="pw-user" name="targetUser" class="w-full px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm bg-white text-[#0D1117]">
          <option value="admin87">admin87 (Administrator)</option>
          <option value="official87">official87 (BDRRMC Official)</option>
          <option value="bhert87">bhert87 (BHERT Responder)</option>
        </select>
      </div>
      <div>
        <label for="pw-new" class="block text-sm font-medium text-[#1D3557] mb-1.5">New Password (min 10 chars)</label>
        <input id="pw-new" name="newPassword" type="password" minlength="10" required placeholder="••••••••••••" class="w-full px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117]" />
      </div>
    </div>
    <button type="submit" class="px-5 py-2.5 rounded-xl font-semibold text-sm text-white bg-[#1D3557] hover:bg-[#14263F] transition-colors">
      Update Staff Password
    </button>
  </form>

  <!-- Recent Audit Logs -->
  <div class="bg-white rounded-2xl border border-[#DEE2E6] overflow-x-auto">
    <div class="px-5 py-4 border-b border-[#DEE2E6] flex items-center justify-between">
      <h2 class="font-bold text-[#1D3557]">Security &amp; Operations Audit Log</h2>
      <span class="text-xs tabular text-[#495057]">{data.auditLogs.length} recent events</span>
    </div>
    <table class="w-full min-w-[540px]">
      <thead>
        <tr class="bg-[#F8F9FA] border-b border-[#DEE2E6]">
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">ID</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Time</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Actor</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Action</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Detail</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-[#DEE2E6]">
        {#each data.auditLogs.slice(0, 15) as log}
          <tr>
            <td class="px-5 py-3 text-xs font-mono text-[#495057]">{log.id}</td>
            <td class="px-5 py-3 text-xs tabular text-[#495057]">{log.timestamp}</td>
            <td class="px-5 py-3 text-xs font-semibold text-[#1D3557]">{log.actor}</td>
            <td class="px-5 py-3 text-xs font-mono text-[#0D1117]">{log.action}</td>
            <td class="px-5 py-3 text-xs text-[#495057]">{log.detail}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>
