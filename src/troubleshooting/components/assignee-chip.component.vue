<script lang="ts">
import {defineComponent} from 'vue'

/** Who has the issue: avatar + name when taken, a dashed "Sin asignar" chip when not. */
export default defineComponent({
  name: "assignee-chip",
  props: { assignee: { type: Object, default: null } },
  computed: {
    taken(){ return !!this.assignee?.name; },
    img(){ return this.assignee?.img_url || this.assignee?.imgUrl || ''; }
  }
})
</script>

<template>
  <span v-if="taken" class="chip" :title="`${$t('dashboard.takenBy')} ${assignee.name}`">
    <img v-if="img" :src="img" alt="" width="22" height="22" loading="lazy">
    <i v-else class="pi pi-user" aria-hidden="true"></i>
    <span class="sr-only">{{ $t('dashboard.takenBy') }}</span>
    <span class="name">{{ assignee.name }}</span>
  </span>
  <span v-else class="chip unassigned">
    <i class="pi pi-user-minus" aria-hidden="true"></i>
    {{ $t('common.unassigned') }}
  </span>
</template>

<style scoped>
.chip {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  max-width: 100%;
  font-size: 0.875rem;
  color: var(--ink);
}
.chip img {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  object-fit: cover;
  flex: none;
}
.chip .pi-user {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #EEF1F4;
  font-size: 0.7rem;
}
.name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.unassigned {
  padding: 0.15rem 0.55rem;
  border: 1px dashed #B8C0C9;
  border-radius: 999px;
  color: var(--muted);
  font-size: 0.8rem;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
</style>
