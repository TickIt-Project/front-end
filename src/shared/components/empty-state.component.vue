<script>
/** Large empty / error message with an illustration, for lists and tables with no results. */
export default {
  name: "empty-state",
  props: {
    title: { type: String, required: true },
    text: { type: String, default: '' },
    error: { type: Boolean, default: false },
  },
};
</script>

<template>
  <div class="empty-state" :role="error ? 'alert' : 'status'">
    <svg class="art" viewBox="0 0 200 150" aria-hidden="true">
      <ellipse cx="100" cy="134" rx="70" ry="8" fill="#DCE2E8" />
      <rect x="44" y="22" width="92" height="106" rx="10" fill="#FFFFFF" stroke="#C9D6E3" stroke-width="2" />
      <rect x="58" y="40" width="50" height="7" rx="3.5" fill="#D6E4F2" />
      <rect x="58" y="56" width="64" height="6" rx="3" fill="#E9EDF1" />
      <rect x="58" y="70" width="56" height="6" rx="3" fill="#E9EDF1" />
      <rect x="58" y="84" width="40" height="6" rx="3" fill="#E9EDF1" />
      <g v-if="!error">
        <circle cx="132" cy="86" r="24" fill="#EEF4FA" stroke="#1F5F99" stroke-width="5" />
        <line x1="149" y1="104" x2="166" y2="122" stroke="#1F5F99" stroke-width="7" stroke-linecap="round" />
        <path d="M124 80 q8 -8 16 0" fill="none" stroke="#7FA6CC" stroke-width="3" stroke-linecap="round" />
      </g>
      <g v-else>
        <circle cx="134" cy="90" r="24" fill="#FFF7ED" stroke="#C2410C" stroke-width="5" />
        <line x1="134" y1="78" x2="134" y2="94" stroke="#C2410C" stroke-width="5" stroke-linecap="round" />
        <circle cx="134" cy="103" r="3.2" fill="#C2410C" />
      </g>
    </svg>
    <p class="title">{{ title }}</p>
    <p v-if="text" class="text">{{ text }}</p>
    <slot />
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  min-height: 22rem;
  padding: 2.5rem 1.5rem;
  text-align: center;
}
.art {
  width: 11rem;
  height: auto;
  margin-bottom: 0.75rem;
}
.title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--ink);
}
.text {
  margin: 0;
  max-width: 28rem;
  color: var(--muted);
}
</style>
