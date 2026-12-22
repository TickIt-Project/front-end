<script>
import 'primeicons/primeicons.css'
// Same package as ToastService in main.js, so both share one event bus
import { Toast } from "primevue";
import OnboardingGuide from "@/shared/components/onboarding/onboarding-guide.component.vue";

export default {
  components: { PvToast: Toast, OnboardingGuide },
}
</script>

<template>

  <!-- Focus target after each route change (tabindex -1: focusable from code, not by Tab) -->
  <!-- One toast for the whole app, so a message stays visible after navigating -->
  <pv-toast position="top-right" />
  <main id="main-content" tabindex="-1">
    <!-- Key by path: routes that share a page (Dashboard / Assigned) get a fresh instance, so data and title reload -->
    <router-view :key="$route.path"/>
  </main>
  <!-- First-time tutorial and the help button (FAQ), bottom left -->
  <onboarding-guide />

</template>

<style>
*{
  font-family: "Inter", sans-serif;
}

html, body {
  margin: 0;
  padding: 0;
}

body {
  font-size: 15px;
  line-height: 1.5;
}

#main-content:focus {
  outline: none;
}

/* Route change animation: short fade, content slides up a little */
::view-transition-old(root) {
  animation: 80ms ease-out both vt-fade-out;
}
::view-transition-new(root) {
  animation: 120ms ease-out both vt-fade-in;
}
@keyframes vt-fade-out {
  to { opacity: 0; }
}
@keyframes vt-fade-in {
  from { opacity: 0; translate: 0 4px; }
}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none !important;
  }
}

.p-step .p-step-title {
  font-size: 1rem !important;
}


</style>
