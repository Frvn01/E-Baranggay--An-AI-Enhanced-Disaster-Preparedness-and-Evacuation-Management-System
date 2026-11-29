<!-- Admin Logout Page stub — GET renders a redirect hint; POST is handled by +page.server.js action -->
<script>
  import '../../layout.css';
</script>

<svelte:head>
  <title>Signing out — E-Baranggay</title>
</svelte:head>

<div class="min-h-screen flex items-center justify-center bg-[#F8F9FA]">
  <div class="text-center space-y-4">
    <p class="text-sm text-[#495057]">Signing out…</p>
    <a href="/admin/login" class="text-xs text-[#1D3557] font-medium hover:underline">Back to Login</a>
  </div>
</div>
