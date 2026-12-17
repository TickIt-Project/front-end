<script lang="ts">

export default {
  name: "parallax-decoration",
  data() {
    return { controller: null as AbortController | null, frame: 0 };
  },
  mounted() {
    // Modern Web Guidance (motion): respetar prefers-reduced-motion -> sin parallax.
    if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

    const front = this.$refs.front as HTMLElement | undefined;
    const back = this.$refs.back as HTMLElement | undefined;
    if (!front || !back) return;

    //sensitivity -- less = more sensitivity
    const sFront = 40;
    const sBack = 100;

    let x = 0;
    let y = 0;
    this.controller = new AbortController();

    // Modern Web Guidance (performance): un solo update por frame con requestAnimationFrame
    // y propiedad individual `translate` (compositor) en lugar de escribir estilos en cada evento.
    window.addEventListener('pointermove', (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (this.frame) return;
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        front.style.translate = `${x / sFront}px ${y / sFront}px`;
        back.style.translate = `${x / sBack}px ${y / sBack}px`;
      });
    }, { passive: true, signal: this.controller.signal });
  },
  beforeUnmount() {
    // Evita fuga del listener global al salir de signin/signup.
    this.controller?.abort();
    if (this.frame) cancelAnimationFrame(this.frame);
  }
}

</script>

<template>

  <div class="parallax">
    <div class="front-layer" ref="front">
      <div class="circle" style="background-color: var(--bright-cyan); height: 22vh; width: 22vh; opacity: 50% ; top: 20%; left: -5%; "/>
      <div class="circle" style="background-color: var(--bright-cyan); height: 25vh; width: 25vh; opacity: 70%; bottom: -9%; left:12%"/>
    </div>

    <div class="back-layer" ref="back">
      <div class="circle" style="background-color: var(--bright-blue); height: 45vh; width: 45vh; opacity: 60%; bottom: -10%; left: -10%"/>
      <div class="circle" style="background-color: var(--bright-blue); height: 55vh; width: 55vh; opacity: 50%; top: -25%; left: -5%"/>
      <div class="circle" style="background-color: var(--bright-blue); height: 40vh; width: 40vh; opacity: 25%; bottom: 20%; left: -12%" />
    </div>
  </div>
</template>

<style scoped>
  .circle {
    border-radius: 50%;
  }
  .parallax {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100vh;
    overflow: hidden;
  }

  .front-layer, .back-layer {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .front-layer {
    z-index: 1;
  }
  @media (prefers-reduced-motion: no-preference) {
    .front-layer, .back-layer {
      will-change: translate;
    }
  }
  .front-layer div, .back-layer div{
    position: absolute;
  }

</style>