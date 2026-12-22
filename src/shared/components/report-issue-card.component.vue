<script lang="ts">
import {defineComponent} from 'vue'
import { severityConfig, statusConfig } from '../services/severity-configurations';
import {Avatar as PvAvatar, Tag as PvTag} from "primevue";
import StatusBadge from "@/troubleshooting/components/status-badge.component.vue";
import AssigneeChip from "@/troubleshooting/components/assignee-chip.component.vue";
import { relativeDate, shortDate } from "@/shared/services/format-date";
import { IssueReportService } from "@/shared/services/report-api.service";
import { UsersService, toPerson } from "@/shared/services/users-api.service";
import { getCurrentRole, Roles } from "@/shared/navigation/role-navigation.js";

export default defineComponent({
  name: "report-issue-card",
  components: {PvTag, PvAvatar, StatusBadge, AssigneeChip},
  emits: ['close'],
  props: {
    border: Boolean,
    issue: Object, //objeto clave - valor
    fullInformation: Boolean,
    // Shown in a dialog: adds the close button
    closable: Boolean
  },
  data() {
    return { severityConfig, statusConfig, taking: false, savingStatus: false,
      statusOptions: ['open', 'in_progress', 'on_hold', 'closed', 'cancelled'] };
  },
  computed: {
    // The editor can save spaces as &nbsp;, which glues a whole paragraph into one "word" and breaks it mid-word
    descriptionHtml() {
      return (this.issue?.description ?? '').replace(/&nbsp;|\u00a0/g, ' ');
    },
    // Only IT can take an issue, and only while it is open and nobody has it
    hasImage() {
      return !!this.issue?.imgUrl;
    },
    reporterName() {
      return typeof this.issue?.reporter === 'object' ? this.issue.reporter?.name : '';
    },
    // The person who has the issue, or the IT head, can move it to another status
    canChangeStatus() {
      if (!this.fullInformation || !this.issue?.id || !this.issue.assignee) return false;
      const role = getCurrentRole();
      if (role === Roles.IT_HEAD) return true;
      return role === Roles.IT_MEMBER && (!this.issue.assignee.id || this.issue.assignee.id === localStorage.getItem('user_id'));
    },
    canTake() {
      return this.fullInformation && !!this.issue?.id && this.issue.status === 'open' && !this.issue.assignee
          && [Roles.IT_MEMBER, Roles.IT_HEAD].includes(getCurrentRole());
    }
  },
  methods:{
    async changeStatus(status){
      if (!status || status === this.issue.status) return;
      const previous = this.issue.status;
      this.savingStatus = true;
      try {
        await new IssueReportService().updateIssueStatus(this.issue.id, status);
        // Same object as the page list: rows, cards and counters follow
        Object.assign(this.issue, { status, resolvedAt: status === 'closed' ? new Date() : null });
        this.$toast.add({ severity: 'success', summary: this.$t('card.statusChange.done'),
          detail: this.$t('card.statusChange.doneDetail', { title: this.issue.title, status: this.$t(`status.${status}`) }), life: 4000 });
      } catch (e) {
        console.error('Error changing status', e);
        this.issue.status = previous;
        this.$toast.add({ severity: 'error', summary: this.$t('card.statusChange.error'),
          detail: this.$t('card.statusChange.errorDetail'), life: 5000 });
      } finally {
        this.savingStatus = false;
      }
    },
    relativeDate,
    shortDate,
    async takeIssue(){
      this.taking = true;
      try {
        await new IssueReportService().takeIssue(this.issue.id);
        const me = await new UsersService().getCurrentUser().then(res => toPerson(res.data)).catch(() => null);
        // The issue object is the one held by the page list, so rows, cards and counters update too
        Object.assign(this.issue, { assignee: me, status: 'in_progress' });
        this.$toast.add({ severity: 'success', summary: this.$t('card.toastIssueTake.takeIssue.issueTaken'),
          detail: this.$t('card.toastIssueTake.takeIssue.issueTakenDesc', { title: this.issue.title }), life: 4000 });
      } catch (e) {
        console.error('Error taking issue', e);
        this.$toast.add({ severity: 'error', summary: this.$t('card.toastIssueTake.error.summary'),
          detail: this.$t('card.toastIssueTake.error.detail'), life: 5000 });
      } finally {
        this.taking = false;
      }
    }}
})
</script>

<template>
  <article class="detail" :class="{ 'no-border': border === false, 'has-image': hasImage, 'no-image': !hasImage }">

    <!-- 1. What and how urgent -->
    <header class="detail-head">
      <div class="chips">
        <pv-tag v-if="issue.severity" :severity="severityConfig[issue.severity]" :value="$t(`status.${issue.severity}`)" />
        <status-badge v-if="issue.status" :status="issue.status" />
      </div>
      <h3 class="detail-title">{{ issue.title }}</h3>
      <p class="meta">
        <span v-if="issue.submittedAt" :title="shortDate(issue.submittedAt, $i18n.locale)">
          <i class="pi pi-calendar" aria-hidden="true"></i>
          {{ issue.submittedAt.toLocaleDateString($i18n.locale) }}
        </span>
        <span v-if="issue.screen" class="location" v-tooltip.top="$t('common.locationHint')">
          <i class="pi pi-map-marker" aria-hidden="true"></i> {{ issue.screen }}
        </span>
        <span v-if="issue.companyRole">
          <i class="pi pi-briefcase" aria-hidden="true"></i> {{ issue.companyRole }}
        </span>
      </p>
    </header>

    <!-- 2. The description, with the screenshot beside it when there is one -->
    <div class="detail-body">
      <section class="desc">
        <h4 class="label">{{ $t('card.description') }}</h4>
        <div class="htmlDesc" v-html="descriptionHtml"></div>
      </section>
      <figure v-if="hasImage" class="shot">
        <a :href="issue.imgUrl" target="_blank" rel="noopener">
          <img class="issue-image" :src="issue.imgUrl" alt="" loading="lazy">
        </a>
        <figcaption>{{ $t('card.attachment') }}</figcaption>
      </figure>
    </div>

    <!-- 3. Who has it and when -->
    <dl v-if="fullInformation" class="facts">
      <div class="fact">
        <dt>{{ $t('card.assignedMember') }}</dt>
        <dd><assignee-chip :assignee="issue.assignee" /></dd>
      </div>
      <div class="fact" v-if="reporterName">
        <dt>{{ $t('card.reportedBy') }}</dt>
        <dd>{{ reporterName }}</dd>
      </div>
      <div class="fact" v-if="issue.submittedAt">
        <dt>{{ $t('card.reportedAt') }}</dt>
        <dd>{{ relativeDate(issue.submittedAt, $i18n.locale) }}</dd>
      </div>
      <div class="fact" v-if="issue.resolvedAt">
        <dt>{{ $t('card.solvedAt') }}</dt>
        <dd>{{ issue.resolvedAt.toLocaleDateString($i18n.locale) }}</dd>
      </div>
    </dl>

    <!-- 4. Actions -->
    <footer v-if="canTake || canChangeStatus || closable" class="actions">
      <div v-if="canChangeStatus" class="status-change">
        <label :for="`status-${issue.id}`">{{ $t('card.statusChange.label') }}</label>
        <pv-select :inputId="`status-${issue.id}`" :modelValue="issue.status" :options="statusOptions"
                   :loading="savingStatus" :disabled="savingStatus" @update:modelValue="changeStatus" class="status-select">
          <template #value="{ value }"><status-badge v-if="value" :status="value" /></template>
          <template #option="{ option }"><status-badge :status="option" /></template>
        </pv-select>
      </div>
      <span v-if="canChangeStatus" class="actions-spacer"></span>
      <pv-button v-if="closable" :label="$t('common.cancel')" variant="text" severity="secondary" @click="$emit('close')" />
      <pv-button v-if="canTake" icon="pi pi-check" :label="$t('card.takeIssue')" :loading="taking" @click="takeIssue()" />
    </footer>
  </article>
</template>

<style scoped>
.detail {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.5rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 12px;
  box-sizing: border-box;
  width: 100%;
  color: var(--ink);
}
.no-border {
  border: none;
  padding: 1.5rem 0.5rem 0.5rem;
}

/* ---- Head ---- */
.detail-head {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}
.detail-title {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 650;
  line-height: 1.3;
  overflow-wrap: anywhere;
}
.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 1.25rem;
  margin: 0;
  color: var(--muted);
  font-size: 0.875rem;
}
.meta .pi {
  font-size: 0.8rem;
  margin-right: 0.2rem;
}
.location {
  cursor: help;
}

/* ---- Body ---- */
.detail-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
}
.has-image .detail-body {
  grid-template-columns: minmax(0, 1fr) minmax(0, 260px);
  align-items: start;
}
.desc {
  padding: 1rem 1.15rem;
  background: var(--bg);
  border: 1px solid var(--line);
  border-radius: 10px;
  min-width: 0;
}
.label {
  margin: 0 0 0.4rem;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--muted);
}
.htmlDesc {
  overflow-wrap: break-word;
  /* Long descriptions (up to 3000 characters) scroll inside their own box */
  max-height: 18rem;
  overflow-y: auto;
  padding-right: 0.5rem;
  scrollbar-width: thin;
  scrollbar-color: #9DB8D3 transparent;
}
.htmlDesc :deep(p) {
  margin: 0 0 0.5rem;
}
.htmlDesc :deep(p:last-child) {
  margin-bottom: 0;
}
.shot {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.issue-image {
  display: block;
  width: 100%;
  max-height: 18rem;
  border-radius: 12px;
  border: 1px solid var(--line);
  object-fit: cover;
}
.shot figcaption {
  font-size: 0.75rem;
  color: var(--muted);
  text-align: center;
}

/* ---- Facts ---- */
.facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
  gap: 0.75rem;
  margin: 0;
}
.fact {
  padding: 0.75rem 0.9rem;
  border: 1px solid var(--line);
  border-radius: 10px;
  min-width: 0;
}
.fact dt {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--muted);
  margin-bottom: 0.3rem;
}
.fact dd {
  margin: 0;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Without an image everything is centered on the card */
.no-image .detail-head {
  align-items: center;
  text-align: center;
}
.no-image .chips,
.no-image .meta {
  justify-content: center;
}
.no-image .fact {
  text-align: center;
}
.no-image .fact dd {
  display: flex;
  justify-content: center;
}

/* ---- Actions ---- */
.actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding-top: 1rem;
  border-top: 1px solid var(--line);
}
.no-image .actions {
  justify-content: center;
}
.actions {
  flex-wrap: wrap;
  align-items: center;
}
.status-change {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}
.status-change label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--muted);
}
.actions-spacer {
  flex: 1;
}

@media (max-width: 640px) {
  .detail { padding: 1rem; }
  .has-image .detail-body { grid-template-columns: minmax(0, 1fr); }
}
</style>
