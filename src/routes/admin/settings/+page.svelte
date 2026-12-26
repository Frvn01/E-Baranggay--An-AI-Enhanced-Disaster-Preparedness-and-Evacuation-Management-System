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
      <h1 class="page-title text-balance">Barangay Profile &amp; Security Settings</h1>
      <p class="text-sm text-subtle mt-1">Configure local barangay profile, staff access passwords, and inspect audit logs</p>
    </div>
    {#if form?.configSuccess || form?.resetSuccess}
      <span class="animate-check inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-success-soft text-success">
        <Icon name="check" class="w-3.5 h-3.5" />
        {form?.resetSuccess ? 'Demo baseline restored' : 'Configuration saved'}
      </span>
    {/if}
  </div>

  {#if data.securityStatus.missingSecret}
    <div class="p-4 rounded-xl bg-warning-soft border border-[#f5d9a8] flex items-start gap-3">
      <Icon name="alert" class="w-5 h-5 text-warning shrink-0 mt-0.5" />
      <div class="text-xs text-warning leading-relaxed">
        <strong class="text-ink block mb-0.5">Production Environment Reminder:</strong>
        <span class="block">• <code class="font-mono">AUTH_SECRET</code> is not set (using a temporary session key; everyone is signed out when the server restarts). Set it before deploying.</span>
      </div>
    </div>
  {/if}

  <!-- Barangay Profile Form -->
  <form method="POST" action="?/saveConfig" use:enhance class="card p-6 space-y-5">
    <h2 class="font-bold text-primary">Local Barangay Profile</h2>
    {#if form?.configError}
      <p class="text-xs font-semibold text-danger">{form.configError}</p>
    {/if}
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label for="cfg-brgy" class="label">Barangay Name</label>
        <input id="cfg-brgy" name="barangayName" type="text" required value={data.config.barangayName} class="w-full px-3.5 py-2.5 rounded-xl border border-line text-sm text-ink" />
      </div>
      <div>
        <label for="cfg-city" class="label">City / Municipality</label>
        <input id="cfg-city" name="municipality" type="text" required value={data.config.municipality} class="w-full px-3.5 py-2.5 rounded-xl border border-line text-sm text-ink" />
      </div>
      <div>
        <label for="cfg-prov" class="label">Province</label>
        <input id="cfg-prov" name="province" type="text" required value={data.config.province} class="w-full px-3.5 py-2.5 rounded-xl border border-line text-sm text-ink" />
      </div>
      <div>
        <label for="cfg-pop" class="label">Total Population (PSA Baseline)</label>
        <input id="cfg-pop" name="population2024" type="number" value={data.config.population2024} class="w-full px-3.5 py-2.5 rounded-xl border border-line text-sm text-ink tabular" />
      </div>
      <div>
        <label for="cfg-hot" class="label">Barangay Hotline</label>
        <input id="cfg-hot" name="hotline" type="text" value={data.config.hotline} class="w-full px-3.5 py-2.5 rounded-xl border border-line text-sm text-ink tabular" />
      </div>
      <div>
        <label for="cfg-drrmo" class="label">City DRRMO Hotline</label>
        <input id="cfg-drrmo" name="drrmoHotline" type="text" value={data.config.drrmoHotline} class="w-full px-3.5 py-2.5 rounded-xl border border-line text-sm text-ink tabular" />
      </div>
      <div>
        <label for="cfg-off" class="label">Barangay Officials</label>
        <input id="cfg-off" name="officialsCount" type="number" value={data.config.officialsCount} class="w-full px-3.5 py-2.5 rounded-xl border border-line text-sm text-ink tabular" />
      </div>
      <div>
        <label for="cfg-bhert" class="label">BHERT Members</label>
        <input id="cfg-bhert" name="bhertCount" type="number" value={data.config.bhertCount} class="w-full px-3.5 py-2.5 rounded-xl border border-line text-sm text-ink tabular" />
      </div>
    </div>

    <div>
      <label for="cfg-alert" class="label">Current Barangay Alert Status Banner</label>
      <input id="cfg-alert" name="activeAlertLevel" type="text" value={data.config.activeAlertLevel} class="w-full px-3.5 py-2.5 rounded-xl border border-line text-sm text-ink" />
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
      <button type="submit" class="btn btn-primary">
        Save Barangay Configuration
      </button>
    </div>
  </form>

  <!-- Separate Reset Form -->
  <div class="card p-6 flex flex-wrap items-center justify-between gap-4">
    <div>
      <h2 class="font-bold text-primary text-sm">Restore Evaluation Dataset</h2>
      <p class="text-xs text-subtle mt-0.5">Resets announcements, occupancy, residents, and incidents to Barangay 87 baseline.</p>
    </div>
    <form method="POST" action="?/resetDemo" use:enhance>
      <button type="submit" class="btn btn-secondary btn-sm">
        Reset Demo Data
      </button>
    </form>
  </div>

  <!-- Staff Password Rotation -->
  <form method="POST" action="?/changePassword" use:enhance class="card p-6 space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 class="font-bold text-primary">Staff Access Password Rotation</h2>
        <p class="text-xs text-subtle mt-0.5">Set a new password for a staff member's own account (stored by Supabase Auth).</p>
      </div>
      {#if form?.pwSuccess}
        <span class="animate-check text-xs font-semibold px-2.5 py-1 rounded-md bg-success-soft text-success">
          Password updated for {form.pwTarget}
        </span>
      {/if}
    </div>
    {#if form?.pwError}
      <p class="text-xs font-semibold text-danger">{form.pwError}</p>
    {/if}
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label for="pw-user" class="label">Staff Account</label>
        <select id="pw-user" name="targetUser" class="w-full px-3.5 py-2.5 rounded-xl border border-line text-sm bg-white text-ink">
          {#each data.staff as s}
            <option value={s.username}>{s.username} · {s.displayName} ({s.role}){s.isActive ? '' : ' — inactive'}</option>
          {/each}
        </select>
      </div>
      <div>
        <label for="pw-new" class="label">New Password (min 10 chars)</label>
        <input id="pw-new" name="newPassword" type="password" minlength="10" required placeholder="••••••••••••" class="w-full px-3.5 py-2.5 rounded-xl border border-line text-sm text-ink" />
      </div>
    </div>
    <button type="submit" class="btn btn-primary">
      Update Staff Password
    </button>
  </form>

  <!-- Recent Audit Logs -->
  <div class="card overflow-x-auto">
    <div class="px-5 py-4 border-b border-line flex items-center justify-between">
      <h2 class="font-bold text-primary">Security &amp; Operations Audit Log</h2>
      <span class="text-xs tabular text-subtle">{data.auditLogs.length} recent events</span>
    </div>
    <table class="w-full min-w-[540px]">
      <thead>
        <tr class="bg-surface border-b border-line">
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-subtle">ID</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-subtle">Time</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-subtle">Actor</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-subtle">Action</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-subtle">Detail</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-line">
        {#each data.auditLogs.slice(0, 15) as log}
          <tr>
            <td class="px-5 py-3 text-xs font-mono text-subtle">{log.id}</td>
            <td class="px-5 py-3 text-xs tabular text-subtle">{log.timestamp}</td>
            <td class="px-5 py-3 text-xs font-semibold text-primary">{log.actor}</td>
            <td class="px-5 py-3 text-xs font-mono text-ink">{log.action}</td>
            <td class="px-5 py-3 text-xs text-subtle">{log.detail}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>
