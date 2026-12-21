<script lang="ts">
import {defineComponent} from 'vue'

export default defineComponent({
  name: "title-subtitle",
  props:{
    info: Object,
    // Wide pages (tables) use the full width instead of the 1200px column
    wide: Boolean
  }
})
</script>

<template>
  <div class="page-title" :class="{ wide }">
    <h1>{{info.title}}</h1>
    <p v-if="info.sub">{{info.sub}}</p>
  </div>
</template>

<style scoped>
.page-title{
  max-width: 1200px;
  margin: 2rem auto 1.25rem;
  padding: 0 2rem;
}
.page-title.wide{
  max-width: 1600px;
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
