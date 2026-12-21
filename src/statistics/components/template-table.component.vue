<script lang="ts">
import {defineComponent, PropType} from 'vue'
import ReportIssueCard from "@/shared/components/report-issue-card.component.vue";
import { Skeleton as PvSkeleton } from "primevue";

import { severityConfig, statusConfig } from "@/shared/services/severity-configurations";
import { shortDate } from "@/shared/services/format-date";

interface Field {
  key: string
  title: string
  type?: "text" | "select" | "date" | "tag"
  options?: Array<{ name: string }>
  // Tags that are not issue status/severity (e.g. user roles)
  tagConfig?: { translatePrefix: string, severityMap?: Record<string, string> }
}

export default defineComponent({
  name: "template-table",
  components: {ReportIssueCard, PvSkeleton},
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
    }
  },
  data(){
    return {
      localFilters: { ...this.filters },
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
    }
  },
  methods:{
    shortDate,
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
    clearFilter(){
      this.localFilters = { ...this.filters }
    },
    showIssue(issue){
      this.issue = {...issue.data};
      this.productDialogVisible = true;
    }
  }
})
</script>

<template>
  <pv-dialog v-model:visible="productDialogVisible" modal :showHeader=0 style=" width: 50rem; " :breakpoints="{ '1199px': '75vw', '575px': '90vw' }" :closable=0>

      <report-issue-card :fullInformation="true" :border="false" :issue="issue" style="padding-right: 2rem"></report-issue-card>
      <div style="display:flex; justify-content: center; width: 100%;">
        <pv-button :label="$t('common.cancel')" @click="productDialogVisible=false" variant="text" style="width: 8rem;"></pv-button>
      </div>
  </pv-dialog>
  <pv-data-table  v-model:filters="localFilters" :value="tableRows" :paginator="!loading" :rows="10" :aria-busy="loading" filterDisplay="menu"
                 class="issue-table" :class="{ clickable: showDetail }" size="small" :rowHover="!loading && showDetail"
                 @row-click="!loading && showDetail && showIssue($event)">
    <template #header>
      <div class="flex justify-between">
        <pv-button type="button" icon="pi pi-filter-slash" :label="$t('common.clear')" variant="text" size="small" @click="clearFilter" />
      </div>
    </template>
    <span v-for="field in fields" :key="field.key">
          <pv-column       :field="field.key"
                           :header="field.title"
                           :filterField="field.key"
                           :dataType="field.type === 'date' ? 'date' : 'text'"
                           :showFilterMatchModes="!(field.type === 'select' || field.type === 'tag')"
                           :style="columnStyle(field)" >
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
              <template v-else-if = "data[field.key] != null">
                  <template v-if="data[field.key]?.img_url">
                      <div style="display: flex; align-items: center; gap: 5px">
                          <img
                              :src="data[field.key].img_url"
                              alt=""
                              width="28" height="28" loading="lazy"
                              style="max-width: 2em; border-radius: 50%"
                          />
                          {{ data[field.key].name }}
                      </div>
                  </template>
                  <template v-else>
                {{ data[field.key] }}
                  </template>
              </template>
            </template>
            <template #filter="{ filterModel }">
                <pv-input-text
                    v-if="field.type === 'text'"
                    v-model="filterModel.value"
                    :placeholder="$t('statistics.searchBy') + field.title"
                />

                    <!-- arrow function de si existe label lo usa, sino name. option es cada objeto del array -->
                    <pv-multi-select     v-else-if="field.type === 'select'"
                                         v-model="filterModel.value"
                                         :options="field.options"
                                         :optionLabel="(option) => option.label || option.name"
                                         :optionValue="(option) => option.value || option"
                                         display="chip">
                        <template #option="slotProps">
                            <div v-if="slotProps.option?.img_url" style="display: flex; align-items: center;gap: 5px">
                              <img
                                  :src="slotProps.option.img_url"
                                  alt=""
                                  width="28" height="28" loading="lazy"
                                  style="max-width: 2em; border-radius: 50%"
                              />
                                <span>{{ slotProps.option.name }}</span>
                            </div>
                            <div v-else>
                              <span>{{ slotProps.option.label }}</span>
                            </div>
                           </template>
                    </pv-multi-select>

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
    <template #empty>{{ emptyText || $t('common.noIssues') }}</template>
  </pv-data-table>
</template>

<style scoped>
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