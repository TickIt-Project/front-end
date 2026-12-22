<script lang="ts">
import {defineComponent} from 'vue'
import NavHeader from "@/public/components/nav-header.component.vue";
import TitleSubtitle from "@/shared/components/title-subtitle.component.vue";
import FullStepper from "@/troubleshooting/components/full-stepper.component.vue";

export default defineComponent({
  name: "report-issue",
  components: {FullStepper, TitleSubtitle, NavHeader},
  data(){
    return{
      items:[{label: this.$t('nav.report'), route:"/report"}, {label:this.$t('nav.myIssues'), route:"/issues/reported"}],
      info: {title: this.$t('report.info.title'), sub: this.$t('report.info.subtitle')}
    }
  }
})
</script>

<template>
<nav-header :items = items></nav-header>
  <title-subtitle :info = info></title-subtitle>
  <div class="report-page app-canvas">
    <full-stepper></full-stepper>
  </div>
</template>

<style scoped>
.report-page {
  max-width: 1200px;
  margin: 0 auto 3rem;
  padding: 0 2rem;
  /* Same 1200px content column as the title and the other screens */
  box-sizing: content-box;
}
.report-page :deep(.p-stepper) {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 1.25rem 1.5rem;
}
</style>