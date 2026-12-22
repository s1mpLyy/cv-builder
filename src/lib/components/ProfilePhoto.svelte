<script>
  import { cvStore } from '#lib/stores/cvStore.js';
  import { cvStyle } from '#lib/stores/styleStore.js';

  // size in px
  let { size = 144 } = $props();

  let fileInput = $state();

  function handleUpload(event) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => { $cvStore.profileImage = e.target.result; };
      reader.readAsDataURL(file);
    }
  }

  function trigger() { fileInput.click(); }

  let radius = $derived({ circle: '50%', rounded: '18%', square: '4px' }[$cvStyle.photo] || '50%');
</script>

{#if $cvStyle.photo !== 'none'}
<div
  class="overflow-hidden cursor-pointer ring-4 ring-white/70 shadow-md group relative shrink-0"
  style="width: {size}px; height: {size}px; border-radius: {radius};"
  onclick={trigger}
  role="button"
  tabindex="0"
  aria-label="Upload profile photo"
  onkeydown={(e) => e.key === 'Enter' && trigger()}
>
  {#if $cvStore.profileImage}
    <img src={$cvStore.profileImage} alt="Profile" class="w-full h-full object-cover" />
  {:else}
    <div class="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
      <svg width="55%" height="55%" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="38" r="18" fill="#cbd5e1" />
        <path d="M18 92c0-18 14-30 32-30s32 12 32 30z" fill="#cbd5e1" />
      </svg>
    </div>
  {/if}
  <div class="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
    <span class="text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity text-center px-2">
      Click to add photo
    </span>
  </div>
  <input
    bind:this={fileInput}
    type="file"
    accept="image/*"
    onchange={handleUpload}
    class="hidden"
    aria-label="Upload profile picture"
  />
</div>
{/if}
