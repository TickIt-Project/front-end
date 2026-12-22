<script lang="ts">
import {defineComponent} from 'vue'
import {Button as PvButton, Dialog as PvDialog} from "primevue";
import { relativeDate, shortDate } from '@/shared/services/format-date';
import ReportIssueCard from "@/shared/components/report-issue-card.component.vue";
import StatusBadge from "@/troubleshooting/components/status-badge.component.vue";
import AssigneeChip from "@/troubleshooting/components/assignee-chip.component.vue";

/** One issue, shown as a table row or as a card. Clicking it opens the detail. */
export default defineComponent({
  name: "dashboard-issue-card",
  components: {ReportIssueCard, PvDialog, PvButton, StatusBadge, AssigneeChip},
  props:{
    issue: {
      type: Object,
      required: true
    },
    layout: {
      type: String,
      default: 'row' // 'row' | 'card'
    }
  },
  data(){
    return{
      productDialogVisible : false
    }
  },
  methods:{
    relativeDate,
    shortDate,
    showIssue(){
      this.productDialogVisible = true;
    }}
})
</script>

<template>

  <pv-dialog v-model:visible="productDialogVisible" modal :showHeader=0 style=" width: 50rem; " :breakpoints="{ '1199px': '75vw', '575px': '90vw' }" :closable=0>

    <report-issue-card :fullInformation="true" :border="false" :issue="issue" style="padding-right: 2rem"></report-issue-card>
    <div style="display:flex; justify-content: center; width: 100%;">
      <pv-button :label="$t('common.cancel')" @click="productDialogVisible=false" variant="text" style="width: 8rem;"></pv-button>
    </div>
  </pv-dialog>

  <!-- Row: same columns as the header in the dashboard page -->
  <button v-if="layout === 'row'" type="button" class="issue issue-row" :class="`sev-${issue.severity}`" @click="showIssue()">
    <span class="severity">{{ $t(`status.${issue.severity}`) }}</span>
    <span class="main">
      <span class="title">{{ issue.title }}</span>
      <span v-if="issue.screen" class="location" v-tooltip.top="$t('common.locationHint')"><i class="pi pi-map-marker" aria-hidden="true"></i> {{ issue.screen }}</span>
    </span>
    <span><status-badge :status="issue.status" /></span>
    <span class="owner"><assignee-chip :assignee="issue.assignee" /></span>
    <time v-if="issue.submittedAt" class="date tabular" :datetime="issue.submittedAt.toISOString()"
          :title="shortDate(issue.submittedAt, $i18n.locale)">
      {{ relativeDate(issue.submittedAt, $i18n.locale) }}
    </time>
    <span v-else class="date">—</span>
    <span class="view">{{ $t('common.viewDetails') }}</span>
  </button>

  <!-- Card -->
  <button v-else type="button" class="issue issue-card" :class="`sev-${issue.severity}`" @click="showIssue()">
    <span class="card-top">
      <span class="severity">{{ $t(`status.${issue.severity}`) }}</span>
      <time v-if="issue.submittedAt" class="date tabular" :datetime="issue.submittedAt.toISOString()"
            :title="shortDate(issue.submittedAt, $i18n.locale)">
        {{ relativeDate(issue.submittedAt, $i18n.locale) }}
      </time>
    </span>
    <span class="title card-title">{{ issue.title }}</span>
    <span v-if="issue.screen" class="location" v-tooltip.top="$t('common.locationHint')"><i class="pi pi-map-marker" aria-hidden="true"></i> {{ issue.screen }}</span>
    <span class="card-bottom">
      <status-badge :status="issue.status" />
      <assignee-chip :assignee="issue.assignee" />
    </span>
  </button>

</template>

<style scoped>
.issue {
  width: 100%;
  background: var(--surface);
  border: none;
  text-align: left;
  font: inherit;
  color: var(--ink);
  cursor: pointer;
}
.issue:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: -2px;
}

/* ---- Row ---- */
.issue-row {
  display: grid;
  grid-template-columns: var(--dash-cols);
  align-items: center;
  gap: 1rem;
  padding: 0.85rem 1.25rem 0.85rem 1rem;
  border-left: 4px solid transparent;
}
.issue-row:hover {
  background: #F8FAFC;
}
.owner {
  min-width: 0;
}
.view {
  color: var(--brand);
  font-weight: 600;
  font-size: 0.85rem;
  white-space: nowrap;
  justify-self: end;
}

/* ---- Card ---- */
.issue-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem 1.1rem;
  border: 1px solid var(--line);
  border-top: 4px solid var(--line);
  border-radius: 8px;
  transition: box-shadow 0.15s, border-color 0.15s;
}
.issue-card:hover {
  box-shadow: 0 4px 14px rgba(23, 33, 43, 0.08);
}
.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.card-title {
  margin-top: 0.25rem;
  white-space: normal !important;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.card-bottom {
  margin-top: auto;
  padding-top: 0.75rem;
  border-top: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

/* ---- Shared ---- */
/* Severity: the only strong color. Critical solid, high outlined, the rest neutral. */
.severity {
  justify-self: start;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.2rem 0.55rem;
  border-radius: 4px;
  color: var(--muted);
  background: #EEF1F4;
}
.sev-critical.issue-row { border-left-color: var(--alert); }
.sev-critical.issue-card { border-top-color: var(--alert); }
.sev-critical .severity { background: var(--alert); color: #fff; }
.sev-high.issue-row { border-left-color: #F0A274; }
.sev-high.issue-card { border-top-color: #F0A274; }
.sev-high .severity { background: #FFF4ED; color: #9A3412; box-shadow: inset 0 0 0 1px #F0A274; }

.main {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}
.title {
  font-weight: 600;
  font-size: 1rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.location {
  color: var(--muted);
  font-size: 0.85rem;
}
.location .pi {
  font-size: 0.75rem;
}
.date {
  color: var(--muted);
  font-size: 0.85rem;
  white-space: nowrap;
}
</style>
