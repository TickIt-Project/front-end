<script>
import 'primeicons/primeicons.css'
// Same package as ToastService in main.js, so both share one event bus
import { Toast } from "primevue";

export default {
  components: { PvToast: Toast },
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
  animation: 150ms ease-out both vt-fade-out;
}
::view-transition-new(root) {
  animation: 220ms ease-out both vt-fade-in;
}
@keyframes vt-fade-out {
  to { opacity: 0; }
}
@keyframes vt-fade-in {
  from { opacity: 0; translate: 0 8px; }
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
