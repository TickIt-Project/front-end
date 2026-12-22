<script lang="ts">
import {defineComponent} from 'vue'
import { statusBadge } from '@/shared/services/severity-configurations';

/** Issue status as icon + text on a soft tint. */
export default defineComponent({
  name: "status-badge",
  props: { status: { type: String, required: true } },
  computed: {
    look(){ return statusBadge[this.status] ?? statusBadge.on_hold; }
  }
})
</script>

<template>
  <span class="status-badge" :style="{ color: look.fg, background: look.bg, borderColor: look.border }">
    <i :class="look.icon" aria-hidden="true"></i>
    {{ $t(`status.${status}`) }}
  </span>
</template>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  /* Exactly the same width for every status, so the column lines up */
  width: 8.5rem;
  box-sizing: border-box;
  gap: 0.4rem;
  padding: 0.2rem 0.6rem;
  border: 1px solid;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
}
.status-badge .pi {
  font-size: 0.8rem;
}
</style>
