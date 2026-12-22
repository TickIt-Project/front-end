<script lang="ts">
import EmptyState from "@/shared/components/empty-state.component.vue";
import {defineComponent} from 'vue'
import NavHeader from "@/public/components/nav-header.component.vue";
import { IssueReportService } from '@/shared/services/report-api.service';
import DashboardIssueCard from "@/troubleshooting/components/dashboard-issue-card.component.vue";
import { IssueReportAssembler } from '@/shared/services/report-assembler';
import TitleSubtitle from "@/shared/components/title-subtitle.component.vue";
import { severityRank, statusBadge } from '@/shared/services/severity-configurations';
import { Skeleton as PvSkeleton } from 'primevue';

const VIEW_KEY = 'tickit.dashboard.view';

export default defineComponent({
  name: "dashboard-page",
  components: {EmptyState, TitleSubtitle, DashboardIssueCard, NavHeader, PvSkeleton},
  props: {
    // true on /issues/assigned: only the issues assigned to the signed-in user
    assignedOnly: Boolean
  },
  data(){
    return{
      items:[{label: this.$t('nav.dashboard'), route:"/dashboard"}, {label:this.$t('nav.assignedIssues'), route:"/issues/assigned"},{label: this.$t('nav.history'), route:"/history"},{label: this.$t('nav.recurrentIssues'), route:"/recurrent"}],
      info: this.assignedOnly
          ? {title: this.$t('nav.assignedIssues'), sub: this.$t('dashboard.assignedSub')}
          : {title: this.$t('dashboard.info.title'), sub: ''},
      loading: true,
      loadFailed: false,
      issues:[],
      statusOpt:[],
      severityOpt:[],
      statusBadge,
      // ?view=card|row wins; otherwise the view chosen on the last visit
      view: (this.$route.query.view ?? localStorage.getItem(VIEW_KEY)) === 'card' ? 'card' : 'row',
      filters: {
        query: '',
        status: [],        // empty = all
        severity: [],      // empty = all
        assignment: 'all', // all | taken | unassigned
      },
      reportAssembler: new IssueReportAssembler(),
      reportService: new IssueReportService()
    }
  },
  computed: {
    statusFilterOpt(){
      return this.statusOpt.map(s => ({ value: s, label: this.$t(`status.${s}`) }));
    },
    assignmentOpt(){
      return ['all', 'taken', 'unassigned'].map(v => ({ value: v, label: this.$t(`dashboard.filters.${v}`) }));
    },
    statusCount(){
      const count = {};
      this.issues.forEach(i => { count[i.status] = (count[i.status] ?? 0) + 1; });
      return count;
    },
    hasFilters(){
      const f = this.filters;
      return !!f.query || f.status.length > 0 || f.severity.length > 0 || f.assignment !== 'all';
    },
    filteredIssues(){
      const f = this.filters;
      const q = f.query.trim().toLowerCase();
      return this.issues
          .filter(i => !q || i.title?.toLowerCase().includes(q) || i.screen?.toLowerCase().includes(q))
          .filter(i => f.status.length === 0 || f.status.includes(i.status))
          .filter(i => f.severity.length === 0 || f.severity.includes(i.severity))
          .filter(i => f.assignment === 'all'
              || (f.assignment === 'taken') === !!i.assignee?.name)
          // Most urgent first; within a severity, newest first.
          .sort((a, b) =>
              (severityRank[a.severity] ?? 9) - (severityRank[b.severity] ?? 9)
              || (b.submittedAt?.getTime?.() ?? 0) - (a.submittedAt?.getTime?.() ?? 0));
    }
  },
  watch: {
    view(v){ localStorage.setItem(VIEW_KEY, v); }
  },
  methods: {
    toggleStatus(status){
      const s = this.filters.status;
      this.filters.status = s.includes(status) ? s.filter(x => x !== status) : [...s, status];
    },
    clearFilters(){
      this.filters = { query: '', status: [], severity: [], assignment: 'all' };
    }
  },
  mounted(){
    this.reportService.getStatusOptions().then((res) => {
      this.statusOpt = res.data
    })
    this.reportService.getSeverityOptions().then((res) => {
      this.severityOpt = res.data.map(s => ({ value: s, label: this.$t(`status.${s}`) }))
    })
    const request = this.assignedOnly
        ? this.reportService.getIssuesAssignedTo()
        : this.reportService.getIssuesByCompanyId();
    request.then((res) => {
      this.issues = this.reportAssembler.EntitiesFromResponse(res.data)
    }).catch((e) => {
      console.error('Error loading issues', e)
      this.loadFailed = true
      this.$toast.add({ severity: 'error', summary: this.$t('common.loadError'), detail: this.$t('common.loadErrorDetail'), life: 6000 })
    }).finally(() => {
      this.loading = false
    })
  },
})
</script>

<template>

  <nav-header :items="items"></nav-header>
  <title-subtitle :info="info"></title-subtitle>

  <div class="page app-canvas">
    <!-- Status summary: each tile is also a filter -->
    <section class="summary" :aria-label="$t('dashboard.filters.status')" :aria-busy="loading">
      <template v-if="loading">
        <div v-for="n in 5" :key="'tile-' + n" class="stat" aria-hidden="true">
          <pv-skeleton width="6rem" height="0.9rem" />
          <pv-skeleton width="2.5rem" height="1.9rem" />
        </div>
      </template>
      <button v-else v-for="status in statusOpt" :key="status" type="button" class="stat"
              :class="{ active: filters.status.includes(status) }"
              :aria-pressed="filters.status.includes(status)"
              :style="{ '--tint': statusBadge[status]?.bg, '--accent': statusBadge[status]?.fg }"
              @click="toggleStatus(status)">
        <span class="stat-label">
          <i :class="statusBadge[status]?.icon" aria-hidden="true"></i>
          {{ $t(`status.${status}`) }}
        </span>
        <span class="stat-value tabular">{{ statusCount[status] ?? 0 }}</span>
      </button>
    </section>

    <!-- Filters + view switch -->
    <div class="toolbar">
      <span class="search">
        <i class="pi pi-search" aria-hidden="true"></i>
        <pv-input-text v-model="filters.query" :placeholder="$t('dashboard.filters.search')"
                       :aria-label="$t('dashboard.filters.search')" type="search" />
      </span>
      <pv-multi-select v-model="filters.severity" :options="severityOpt" optionLabel="label" optionValue="value"
                       :placeholder="$t('dashboard.filters.severity')" :aria-label="$t('dashboard.filters.severity')"
                       :maxSelectedLabels="2" class="filter" />
      <pv-multi-select v-model="filters.status" :options="statusFilterOpt" optionLabel="label" optionValue="value"
                       :placeholder="$t('dashboard.filters.statusLabel')" :aria-label="$t('dashboard.filters.statusLabel')"
                       :maxSelectedLabels="2" class="filter" />
      <pv-select v-model="filters.assignment" :options="assignmentOpt" optionLabel="label" optionValue="value"
                 :aria-label="$t('dashboard.filters.assignment')" class="filter" />
      <pv-button v-if="hasFilters" :label="$t('dashboard.filters.clear')" icon="pi pi-filter-slash"
                 variant="text" size="small" @click="clearFilters" />

      <div class="view-switch" role="group" :aria-label="$t('dashboard.view.label')">
        <button type="button" :aria-pressed="view === 'row'" :class="{ on: view === 'row' }" @click="view = 'row'">
          <i class="pi pi-list" aria-hidden="true"></i> {{ $t('dashboard.view.rows') }}
        </button>
        <button type="button" :aria-pressed="view === 'card'" :class="{ on: view === 'card' }" @click="view = 'card'">
          <i class="pi pi-th-large" aria-hidden="true"></i> {{ $t('dashboard.view.cards') }}
        </button>
      </div>
    </div>

    <p class="sr-only" aria-live="polite">{{ loading ? '' : $t('dashboard.count', { n: filteredIssues.length, total: issues.length }) }}</p>

    <!-- Loading: placeholders with the same shape as the real rows / cards -->
    <div v-if="loading" :aria-busy="true">
      <div v-if="view === 'row'" class="queue" aria-hidden="true">
        <div class="queue-head"><span v-for="n in 5" :key="n"><pv-skeleton width="4.5rem" height="0.7rem" /></span><span></span></div>
        <ul>
          <li v-for="n in 8" :key="'row-' + n" class="skeleton-row">
            <pv-skeleton width="4rem" height="1.4rem" borderRadius="4px" />
            <span class="skeleton-main">
              <pv-skeleton :width="(55 + (n * 13) % 35) + '%'" height="1rem" />
              <pv-skeleton width="5rem" height="0.75rem" />
            </span>
            <pv-skeleton width="6.5rem" height="1.6rem" borderRadius="999px" />
            <span class="skeleton-owner"><pv-skeleton shape="circle" size="22px" /><pv-skeleton width="6rem" height="0.85rem" /></span>
            <pv-skeleton width="5rem" height="0.85rem" />
            <pv-skeleton width="4.5rem" height="0.85rem" />
          </li>
        </ul>
      </div>
      <ul v-else class="grid" aria-hidden="true">
        <li v-for="n in 6" :key="'card-' + n" class="skeleton-card">
          <span class="skeleton-top"><pv-skeleton width="4rem" height="1.4rem" borderRadius="4px" /><pv-skeleton width="5rem" height="0.85rem" /></span>
          <pv-skeleton width="85%" height="1.1rem" />
          <pv-skeleton width="6rem" height="0.8rem" />
          <span class="skeleton-bottom"><pv-skeleton width="6.5rem" height="1.6rem" borderRadius="999px" /><pv-skeleton width="7rem" height="0.9rem" /></span>
        </li>
      </ul>
    </div>

    <template v-else-if="filteredIssues.length">
      <!-- Rows -->
      <div v-if="view === 'row'" class="queue">
        <div class="queue-head" aria-hidden="true">
          <span>{{ $t('dashboard.columns.severity') }}</span>
          <span>{{ $t('dashboard.columns.issue') }}</span>
          <span>{{ $t('dashboard.columns.status') }}</span>
          <span>{{ $t('dashboard.columns.assignee') }}</span>
          <span>{{ $t('dashboard.columns.submitted') }}</span>
          <span></span>
        </div>
        <ul>
          <li v-for="issue in filteredIssues" :key="issue.id">
            <dashboard-issue-card :issue="issue" layout="row"></dashboard-issue-card>
          </li>
        </ul>
      </div>

      <!-- Cards -->
      <ul v-else class="grid">
        <li v-for="issue in filteredIssues" :key="issue.id">
          <dashboard-issue-card :issue="issue" layout="card"></dashboard-issue-card>
        </li>
      </ul>
    </template>

    <empty-state v-else-if="loadFailed" class="empty" error :title="$t('common.loadError')" :text="$t('common.loadErrorDetail')" />
    <empty-state v-else class="empty"
                 :title="issues.length ? $t('common.noMatchTitle') : (assignedOnly ? $t('dashboard.emptyAssigned') : $t('dashboard.empty'))"
                 :text="issues.length ? $t('common.noMatchText') : ''">
      <pv-button v-if="issues.length && hasFilters" :label="$t('dashboard.filters.clear')" icon="pi pi-filter-slash"
                 variant="outlined" size="small" class="empty-action" @click="clearFilters" />
    </empty-state>
  </div>
</template>

<style scoped>
.page {
  /* Columns shared by the header row and each issue row */
  --dash-cols: 5.5rem minmax(0, 1fr) 8.5rem 11rem 6.5rem 5.5rem;
  max-width: 1200px;
  margin: 0 auto 3rem;
  padding: 0 2rem;
  /* Same 1200px content column as the title and the other screens */
  box-sizing: content-box;
}

/* ---- Status tiles ---- */
.summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
  gap: 0.75rem;
}
.stat {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.9rem 1.1rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}
.stat:hover {
  border-color: var(--accent);
}
.stat.active {
  background: #EEF4FA;
  border-color: var(--brand);
  box-shadow: inset 0 0 0 1px var(--brand), 0 4px 14px -6px rgba(31, 95, 153, 0.45);
}
.stat:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: 2px;
}
.stat-label {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  color: var(--accent);
  font-size: 0.85rem;
  font-weight: 600;
}
.stat-value {
  font-size: 1.75rem;
  font-weight: 650;
  color: var(--ink);
}

/* ---- Toolbar ---- */
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1.5rem;
}
.search {
  position: relative;
  flex: 1 1 16rem;
  max-width: 22rem;
}
.search .pi {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--muted);
  font-size: 0.85rem;
}
.search :deep(input) {
  width: 100%;
  padding-left: 2.1rem;
}
.filter {
  min-width: 10rem;
}
.view-switch {
  margin-left: auto;
  display: inline-flex;
  padding: 3px;
  background: #E9EDF1;
  border-radius: 8px;
}
.view-switch button {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.8rem;
  border: none;
  border-radius: 6px;
  background: transparent;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--muted);
  cursor: pointer;
}
.view-switch button.on {
  background: var(--brand);
  color: #FFFFFF;
  box-shadow: 0 1px 3px rgba(31, 95, 153, 0.35);
}
.view-switch button:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: 1px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

/* ---- Skeletons ---- */
.skeleton-row {
  display: grid;
  grid-template-columns: var(--dash-cols);
  align-items: center;
  gap: 1rem;
  padding: 0.95rem 1.25rem 0.95rem calc(1rem + 4px);
}
.skeleton-main,
.skeleton-card {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}
.skeleton-owner {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}
.skeleton-card {
  gap: 0.75rem;
  padding: 1rem 1.1rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-top: 4px solid var(--line);
  border-radius: 8px;
}
.skeleton-top,
.skeleton-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.skeleton-bottom {
  margin-top: 0.5rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--line);
}

/* ---- Rows ---- */
.queue {
  border: 1px solid var(--line);
  border-radius: 8px;
  overflow: hidden;
  background: var(--surface);
}
.queue-head {
  display: grid;
  grid-template-columns: var(--dash-cols);
  gap: 1rem;
  padding: 0.6rem 1.25rem 0.6rem calc(1rem + 4px);
  background: #163F66;
  border-bottom: 1px solid #163F66;
  font-size: 0.75rem;
  font-weight: 600;
  color: #FFFFFF;
}
.queue ul,
.grid {
  list-style: none;
  margin: 0;
  padding: 0;
}
.queue li + li {
  border-top: 1px solid var(--line);
}

/* ---- Cards ---- */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1rem;
}

.empty {
  background: var(--surface);
  border: 1px dashed var(--line);
  border-radius: 8px;
}
.empty-action {
  margin-top: 0.75rem;
}

/* Space between the toolbar and the results (last, so `.grid { margin: 0 }` does not cancel it) */
.queue,
.grid,
.empty {
  margin-top: 1.25rem;
}
</style>
