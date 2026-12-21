<script>
import NavHeader from "@/public/components/nav-header.component.vue";
import TitleSubtitle from "@/shared/components/title-subtitle.component.vue";
import TemplateTable from "@/statistics/components/template-table.component.vue";
import { FilterMatchMode, FilterOperator } from "@primevue/core/api";
import { UsersService } from "@/shared/services/users-api.service";
import { Roles } from "@/shared/navigation/role-navigation.js";
import { parseServerDate } from "@/shared/services/format-date.js";

const ROLE_SEVERITY = { [Roles.EMPLOYEE]: "secondary", [Roles.IT_MEMBER]: "info", [Roles.IT_HEAD]: "warn" };

export default {
  name: "company-members-page",
  components: { NavHeader, TitleSubtitle, TemplateTable },
  data() {
    return {
      info: { title: this.$t("userDirectory.title"), sub: this.$t("userDirectory.description") },
      filters: {
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        name: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.CONTAINS }] },
        email: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.CONTAINS }] },
        role: { value: [], matchMode: FilterMatchMode.IN },
        createdAt: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.DATE_IS }] },
      },
      fields: [
        { key: "name", title: this.$t("userDirectory.fields.name"), type: "text" },
        { key: "email", title: this.$t("userDirectory.fields.email"), type: "text" },
        {
          key: "role", title: this.$t("userDirectory.fields.role"), type: "tag",
          tagConfig: { translatePrefix: "roles.", severityMap: ROLE_SEVERITY },
          options: Object.values(Roles).map(r => ({ label: this.$t("roles." + r), value: r })),
        },
        { key: "createdAt", title: this.$t("userDirectory.fields.joined"), type: "date" },
      ],
      users: [],
      loading: true,
      loadFailed: false,
      usersService: new UsersService(),
    };
  },
  mounted() {
    this.usersService.getCompanyUsers()
      .then(res => {
        // Keep only what the table shows (the response also carries fields the UI must not hold)
        this.users = (res.data ?? [])
          .map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role, createdAt: parseServerDate(u.createdAt) }))
          .sort((a, b) => a.name.localeCompare(b.name));
      })
      .catch(e => { console.error("Error loading users", e); this.loadFailed = true; this.$toast.add({ severity: 'error', summary: this.$t('common.loadError'), detail: this.$t('common.loadErrorDetail'), life: 6000 }) })
      .finally(() => { this.loading = false; });
  },
};
</script>

<template>
  <nav-header />
  <title-subtitle :info="info" />
  <main class="app-canvas" style="max-width: 1200px; margin: 0 auto 3rem; padding: 0 2rem">
    <template-table
        :filters="filters"
        :fields="fields"
        :issues="users"
        :loading="loading"
        :show-detail="false"
        :empty-text="loadFailed ? $t('common.loadErrorDetail') : $t('userDirectory.empty')"
    />
  </main>
</template>
