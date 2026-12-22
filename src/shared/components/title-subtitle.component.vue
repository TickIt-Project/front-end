<script lang="ts">
import {defineComponent} from 'vue'

export default defineComponent({
  name: "title-subtitle",
  props:{
    info: Object
  }
})
</script>

<template>
  <div class="page-title">
    <h1>{{info.title}}</h1>
    <p v-if="info.sub">{{info.sub}}</p>
  </div>
</template>

<style scoped>
/* Same column as .page-body, so every screen title starts at the same place */
.page-title{
  max-width: 1200px;
  margin: 2rem auto 1.25rem;
  padding: 0 2rem;
  box-sizing: content-box;
}
h1{
  margin: 0;
  font-size: 1.6rem;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--ink);
}
p{
  margin: 0.25rem 0 0;
  color: var(--muted);
}
</style>
