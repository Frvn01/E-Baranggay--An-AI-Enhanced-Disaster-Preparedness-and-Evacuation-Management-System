<!-- Admin / Official Secure Sign-In Page -->
<script>
  import '../../layout.css';
  import { enhance } from '$app/forms';
  import Icon from '#lib/components/ui/Icon.svelte';

  /** @type {{ data: { next: string }, form: { error?: string, username?: string } | null }} */
  let { data, form } = $props();

  let loading = $state(false);
</script>

<svelte:head>
  <title>Officials Sign In — E-Baranggay</title>
</svelte:head>

<div class="min-h-screen flex items-center justify-center bg-surface px-4 py-12">
  <div class="w-full max-w-md space-y-6">
    <div class="text-center">
      <div class="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center mx-auto mb-4">
        <Icon name="shield" class="w-6 h-6" />
      </div>
      <h1 class="page-title text-balance">Barangay 87 Officials & DRRM Sign In</h1>
      <p class="text-sm text-subtle mt-1">Restricted to authorized Barangay Officials, BDRRMC, and BHERT personnel</p>
    </div>

    <div class="card p-6 space-y-5">
      {#if form?.error}
        <div class="p-3.5 rounded-xl bg-danger-soft border border-[#f3c4c4] text-xs font-medium text-danger flex items-start gap-2.5 animate-slide-in">
          <Icon name="alert" class="w-4 h-4 shrink-0 mt-0.5" />
          <span>{form.error}</span>
        </div>
      {/if}

      <form
        method="POST"
        use:enhance={() => {
          loading = true;
          return async ({ update }) => {
            loading = false;
            await update();
          };
        }}
        class="space-y-4"
      >
        <input type="hidden" name="next" value={data.next} />

        <div>
          <label for="login-user" class="label">Official Username</label>
          <input
            id="login-user"
            name="username"
            type="text"
            required
            autocomplete="username"
            value={form?.username ?? ''}
            placeholder="Your staff username"
            class="input"
          />
        </div>

        <div>
          <label for="login-pass" class="label">Password</label>
          <input
            id="login-pass"
            name="password"
            type="password"
            required
            autocomplete="current-password"
            class="input"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          class="btn btn-primary w-full"
        >
          {loading ? 'Verifying Credentials…' : 'Sign In to Operations Desk'}
        </button>
      </form>

      <p class="text-xs text-subtle text-center">Forgot your password? Ask the barangay system administrator to reset it.</p>
    </div>

    <div class="text-center">
      <a href="/" class="inline-flex items-center gap-1.5 text-sm font-medium text-subtle hover:text-primary transition-colors">
        <Icon name="arrowLeft" class="w-4 h-4" />
        Return to Resident Portal
      </a>
    </div>
  </div>
</div>
