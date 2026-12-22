<script lang="ts">
import {defineComponent, PropType} from 'vue'
import ReportIssueCard from "@/shared/components/report-issue-card.component.vue";
import { Skeleton as PvSkeleton } from "primevue";
import StatusBadge from "@/troubleshooting/components/status-badge.component.vue";
import EmptyState from "@/shared/components/empty-state.component.vue";

import { severityConfig, statusConfig } from "@/shared/services/severity-configurations";
import { shortDate } from "@/shared/services/format-date";
import { FilterService } from "@primevue/core/api";

interface Field {
  key: string
  title: string
  type?: "text" | "select" | "date" | "tag"
  options?: Array<{ name: string }>
  // Tags that are not issue status/severity (e.g. user roles)
  tagConfig?: { translatePrefix: string, severityMap?: Record<string, string> }
  // Short explanation shown as a tooltip next to the column title
  hint?: string
}

// Deep copy: the table writes into the filter objects, so "clear" needs pristine ones
const cloneFilters = (filters) => JSON.parse(JSON.stringify(filters));

// "Is one of" for list filters. People ({ id, name }) match by id, plain values (location, tags) by value.
// The default IN compares whole objects, so a person never matched.
const IN_BY_ID = 'inById';
FilterService.register(IN_BY_ID, (value, picked) => {
  if (!Array.isArray(picked) || picked.length === 0) return true;
  if (value === null || value === undefined) return false;
  return picked.includes(typeof value === 'object' ? value.id : value);
});
// Select columns use that rule, whatever the page declared
const withIdMatch = (filters, fields) => {
  for (const field of fields ?? []) {
    if (field.type === 'select' && filters[field.key] && !filters[field.key].constraints) filters[field.key].matchMode = IN_BY_ID;
  }
  return filters;
};
const initials = (name = '') => name.trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase() ?? '').join('');

export default defineComponent({
  name: "template-table",
  components: {ReportIssueCard, PvSkeleton, StatusBadge, EmptyState},
  props:{
    filters: {
      type: Object as PropType<Record<string, any>>,
      required: true
    },
    issues: {
      type: Array as PropType<any[]>,
      required: true
    },
    fields: {
      type: Array as PropType<Field[]>,
      required: true
    },
    // While true, placeholder rows are shown instead of the data
    loading: {
      type: Boolean,
      default: false
    },
    // Issue tables open the issue detail; other tables (users) turn it off
    showDetail: {
      type: Boolean,
      default: true
    },
    emptyText: {
      type: String,
      default: ''
    },
    // The data could not be loaded: the empty area says so instead of "no results"
    error: {
      type: Boolean,
      default: false
    }
  },
  data(){
    return {
      localFilters: withIdMatch(cloneFilters(this.filters), this.fields),
      initialFilters: withIdMatch(cloneFilters(this.filters), this.fields),
      visibleCount: this.issues.length,
      productDialogVisible: false,
      issue:{},
      severityConfig,
      statusConfig,

    }
  },

  computed: {
    // One page of empty rows; each cell draws a skeleton
    tableRows(): any[] {
      return this.loading ? Array.from({ length: 10 }, (_, i) => ({ __skeleton: i })) : this.issues;
    },
    // True when any column filter or the search box has a value
    // People filters (assignee, reporter): built from the issues themselves, so everyone who appears
    // in the table can be picked (IT head included) and the filter matches by id
    personOptions(): Record<string, Array<{ id: string, name: string, img_url: string }>> {
      const byKey: Record<string, any[]> = {};
      for (const field of this.fields) {
        if (field.type !== 'select' || !this.isPersonField(field)) continue;
        const seen = new Map();
        for (const issue of this.issues) {
          const p = issue[field.key];
          if (p?.id && !seen.has(p.id)) seen.set(p.id, { id: p.id, name: p.name, img_url: p.img_url || p.imgUrl || '' });
        }
        byKey[field.key] = [...seen.values()].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
      }
      return byKey;
    },
    hasActiveFilters(): boolean {
      return Object.values(this.localFilters).some((f: any) => {
        const values = f?.constraints ? f.constraints.map(c => c.value) : [f?.value];
        return values.some(v => Array.isArray(v) ? v.length > 0 : v !== null && v !== undefined && v !== '');
      });
    },
    emptyTitle(): string {
      if (this.error) return this.$t('common.loadError');
      if (this.issues.length) return this.$t('common.noMatchTitle');
      return this.emptyText || this.$t('common.noIssues');
    },
    emptyBody(): string {
      if (this.error) return this.$t('common.loadErrorDetail');
      if (this.issues.length) return this.$t('common.noMatchText');
      return '';
    }
  },
  watch: {
    issues(list) {
      this.visibleCount = list.length;
    }
  },
  methods:{
    shortDate,
    isPersonField(field: Field) {
      return this.issues.some(issue => issue[field.key] && typeof issue[field.key] === 'object');
    },
    tagLabel(field: Field, value: string) {
      return this.$t((field.tagConfig?.translatePrefix ?? 'status.') + value);
    },
    tagSeverity(field: Field, value: string) {
      if (field.tagConfig) return field.tagConfig.severityMap?.[value] ?? 'secondary';
      return this.severityConfig[value] || this.statusConfig[value] || null;
    },
    // Width by content type: free text gets the room, tags and dates stay narrow
    columnStyle(field){
      const widths = { text: 'min-width: 12rem', select: 'min-width: 9rem', tag: 'width: 7rem', date: 'width: 7.5rem' };
      return widths[field.type] ?? 'min-width: 8rem';
    },
    initials,
    clearFilter(){
      this.localFilters = cloneFilters(this.initialFilters);
      this.visibleCount = this.issues.length;
    },
    onFilter(event){
      this.visibleCount = event.filteredValue?.length ?? 0;
    },
    showIssue(issue){
      this.issue = {...issue.data};
      this.productDialogVisible = true;
    }
  }
})
</script>

<template>
  <pv-dialog v-model:visible="productDialogVisible" modal :showHeader="false" :style="{ width: '52rem' }" :breakpoints="{ '1199px': '80vw', '575px': '94vw' }" :closable="false" :dismissableMask="true">
    <report-issue-card :fullInformation="true" :border="false" :issue="issue" closable @close="productDialogVisible = false"></report-issue-card>
  </pv-dialog>
  <!-- Outside the table, and only when something is filtered -->
  <div class="table-tools">
    <pv-button v-if="hasActiveFilters" type="button" icon="pi pi-filter-slash" :label="$t('common.clearFilters')"
               variant="outlined" size="small" @click="clearFilter" />
  </div>
  <pv-data-table  v-model:filters="localFilters" :value="tableRows" :paginator="!loading && visibleCount > 0" :rows="10" :aria-busy="loading" filterDisplay="menu"
                 class="issue-table" :class="{ clickable: showDetail }" size="small" :rowHover="!loading && showDetail"
                 @filter="onFilter"
                 @row-click="!loading && showDetail && showIssue($event)">
    <span v-for="field in fields" :key="field.key">
          <pv-column       :field="field.key"
                           :header="field.hint ? undefined : field.title"
                           :filterField="field.key"
                           :dataType="field.type === 'date' ? 'date' : 'text'"
                           :showFilterMatchModes="!(field.type === 'select' || field.type === 'tag')"
                           :style="columnStyle(field)" >
            <template v-if="field.hint" #header>
              <span class="p-datatable-column-title">{{ field.title }}</span>
              <i class="pi pi-info-circle column-hint" tabindex="0" :aria-label="field.hint" v-tooltip.top="field.hint"></i>
            </template>
            <template #body="{ data }">
              <template v-if="loading">
                <span v-if="field.type === 'select'" class="skeleton-person" aria-hidden="true">
                  <pv-skeleton shape="circle" size="1.6rem" />
                  <pv-skeleton width="6rem" height="0.85rem" />
                </span>
                <pv-skeleton v-else-if="field.type === 'tag'" width="4.5rem" height="1.4rem" borderRadius="6px" aria-hidden="true" />
                <pv-skeleton v-else-if="field.type === 'date'" width="5.5rem" height="0.85rem" aria-hidden="true" />
                <pv-skeleton v-else :width="(60 + (data.__skeleton * 17) % 35) + '%'" height="0.9rem" aria-hidden="true" />
              </template>
              <template v-else-if="field.key === 'status'">
                <status-badge v-if="data.status" :status="data.status" />
              </template>
              <template v-else-if="field.type === 'tag'">
                <pv-tag
                    :value="tagLabel(field, data[field.key])"
                    :severity="tagSeverity(field, data[field.key])"
                />
              </template>
              <template v-else-if="field.type === 'date'">
                <span v-if="data[field.key] != null" class="tabular">
                {{ shortDate(data[field.key], $i18n.locale) }}
                </span>
              </template>
              <!-- A person: photo or initials, then the name -->
              <template v-else-if="field.type === 'select' && typeof data[field.key] === 'object'">
                <span v-if="data[field.key]" class="person">
                  <img v-if="data[field.key].img_url" :src="data[field.key].img_url" alt="" width="28" height="28" loading="lazy" class="avatar" />
                  <span v-else class="avatar initials" aria-hidden="true">{{ initials(data[field.key].name) }}</span>
                  {{ data[field.key].name }}
                </span>
                <span v-else class="muted">—</span>
              </template>
              <template v-else-if="data[field.key] != null && data[field.key] !== ''">
                {{ data[field.key] }}
              </template>
              <span v-else class="muted">—</span>
            </template>
            <template #filter="{ filterModel }">
                <pv-input-text
                    v-if="field.type === 'text'"
                    v-model="filterModel.value"
                    :placeholder="$t('statistics.searchBy') + field.title"
                />

                    <!-- People pick by id, with photo or initials; other lists use label / value -->
                    <pv-multi-select     v-else-if="field.type === 'select' && isPersonField(field)"
                                         v-model="filterModel.value"
                                         :options="personOptions[field.key]"
                                         optionLabel="name"
                                         optionValue="id"
                                         filter
                                         :placeholder="$t('statistics.searchBy') + field.title"
                                         display="chip">
                        <template #option="{ option }">
                            <span class="person">
                              <img v-if="option.img_url" :src="option.img_url" alt="" width="28" height="28" loading="lazy" class="avatar" />
                              <span v-else class="avatar initials" aria-hidden="true">{{ initials(option.name) }}</span>
                              {{ option.name }}
                            </span>
                        </template>
                    </pv-multi-select>
                    <pv-multi-select     v-else-if="field.type === 'select'"
                                         v-model="filterModel.value"
                                         :options="field.options"
                                         optionLabel="label"
                                         optionValue="value"
                                         display="chip" />

                    <!-- this one for tags -->

              <pv-multi-select
                  v-else-if="field.type === 'tag'"
                  v-model="filterModel.value"
                  :options="field.options"
                  optionLabel="label"
                  optionValue="value"
                  display="chip"
              >
                <template #option="slotProps">
                  <pv-tag :value="slotProps.option.label" :severity="tagSeverity(field, slotProps.option.value)" />
                </template>
              </pv-multi-select>

                  <pv-date-picker v-else-if="field.type === 'date'"
                                  v-model="filterModel.value"
                                  dateFormat="mm/dd/yy"
                                  placeholder="mm/dd/yyyy" />

                </template>
        </pv-column>

        </span>
        <pv-column v-if="showDetail" style="width: 3.5rem">
          <template #body="slotProps">
            <pv-skeleton v-if="loading" shape="circle" size="2rem" aria-hidden="true" />
            <pv-button v-else variant="text" rounded icon="pi pi-eye" class="view-btn" @click.stop="showIssue(slotProps)"
                       :aria-label="$t('statistics.fields.seeMore')" v-tooltip.left="$t('statistics.fields.seeMore')" />
          </template>
    </pv-column>
    <template #empty>
      <empty-state :title="emptyTitle" :text="emptyBody" :error="error" />
    </template>
  </pv-data-table>
</template>

<style scoped>
.table-tools {
  display: flex;
  justify-content: flex-end;
  min-height: 2.25rem;
  margin-bottom: 0.5rem;
}
.person {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}
.avatar {
  width: 28px;
  height: 28px;
  flex: none;
  border-radius: 50%;
  object-fit: cover;
}
.initials {
  display: grid;
  place-items: center;
  background: #D6E4F2;
  color: #163F66;
  font-size: 0.7rem;
  font-weight: 700;
}
.muted {
  color: var(--muted);
}
.column-hint {
  margin-left: 0.35rem;
  font-size: 0.8rem;
  color: #D6E4F2;
  cursor: help;
}
/* Paginator: arrows that cannot be used are hidden (keeping their place), current page in brand blue */
.issue-table :deep(.p-paginator-first.p-disabled),
.issue-table :deep(.p-paginator-prev.p-disabled),
.issue-table :deep(.p-paginator-next.p-disabled),
.issue-table :deep(.p-paginator-last.p-disabled) {
  visibility: hidden;
}
.issue-table :deep(.p-paginator-page.p-paginator-page-selected) {
  background: #1F5F99;
  color: #FFFFFF;
}
.issue-table :deep(.p-datatable-empty-message > td) {
  padding: 0;
}
/* On narrow screens the table scrolls sideways: keep the empty message in the visible part */
.issue-table :deep(.p-datatable-empty-message .empty-state) {
  position: sticky;
  left: 0;
  max-width: min(100%, calc(100vw - 4rem));
  box-sizing: border-box;
}
.issue-table {
  border: 1px solid var(--line);
  border-radius: 8px;
  overflow: hidden;
}
.issue-table.clickable :deep(.p-datatable-tbody > tr) {
  cursor: pointer;
}
.issue-table :deep(.p-datatable-tbody > tr > td) {
  padding-top: 0.7rem;
  padding-bottom: 0.7rem;
}
/* Header row in the brand blue so it reads apart from the data */
.issue-table :deep(.p-datatable-thead > tr > th) {
  background: #163F66;
  color: #FFFFFF;
  border-color: #163F66;
}
.issue-table :deep(.p-datatable-thead .p-datatable-column-title) {
  color: #FFFFFF !important;
}
.issue-table :deep(.p-datatable-tbody .p-tag) {
  white-space: nowrap;
}
.issue-table :deep(.p-datatable-thead .p-datatable-column-filter-button) {
  color: #D6E4F2;
}
.issue-table :deep(.p-datatable-thead .p-datatable-column-filter-button:hover),
.issue-table :deep(.p-datatable-thead .p-datatable-column-filter-button-active) {
  color: #163F66;
  background: #FFFFFF;
}
.skeleton-person {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}
.issue-table :deep(.p-datatable-column-title) {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--muted);
  white-space: nowrap;
}
.view-btn {
  white-space: nowrap;
}
</style>