<script>
import NavHeader from "@/public/components/nav-header.component.vue";
import TitleSubtitle from "@/shared/components/title-subtitle.component.vue";
import { Skeleton } from "primevue";
import { UsersService } from "@/shared/services/users-api.service";

export default {
  name: "manage-company-page",
  components: { NavHeader, TitleSubtitle, PvSkeleton: Skeleton },
  data() {
    return {
      company: null,
      companyName: "",
      usersCount: null,
      loading: true,
      loadError: false,
      usersService: new UsersService(),
    };
  },
  computed: {
    info() {
      return { title: this.companyName || this.$t("nav.manageCompany"), sub: this.$t("manageCompany.description") };
    },
    integrations() {
      // Connecting them is not built yet, so both show "coming soon"
      return [
        { key: "jira", name: "Jira", icon: "pi pi-th-large", desc: this.$t("manageCompany.jiraDesc") },
        { key: "slack", name: "Slack", icon: "pi pi-slack", desc: this.$t("manageCompany.slackDesc") },
      ];
    },
  },
  async mounted() {
    try {
      const [company, me, users] = await Promise.all([
        this.usersService.getCompany(),
        this.usersService.getCurrentUser(),
        this.usersService.getCompanyUsers(),
      ]);
      this.company = company.data;
      this.companyName = company.data?.companyName ?? me.data?.companyName ?? "";
      this.usersCount = (users.data ?? []).length;
    } catch (e) {
      console.error("Error loading company", e);
      this.$toast.add({ severity: 'error', summary: this.$t('common.loadError'), detail: this.$t('common.loadErrorDetail'), life: 6000 });
      this.loadError = true;
    } finally {
      this.loading = false;
    }
  },
  methods: {
    async copyCode() {
      try {
        await navigator.clipboard.writeText(this.company.code);
        this.$toast.add({ severity: "success", summary: this.$t("manageCompany.copied"), detail: this.company.code, life: 2500 });
      } catch {
        this.$toast.add({ severity: "warn", summary: this.$t("manageCompany.copyError"), life: 4000 });
      }
    },
  },
};
</script>

<template>
  <nav-header />
  <title-subtitle :info="info" />

  <main class="app-canvas company">
    <p v-if="loadError" class="error" role="alert">{{ $t("manageCompany.loadError") }}</p>

    <!-- Company code -->
    <section class="panel code-panel" aria-labelledby="code-title">
      <div>
        <h2 id="code-title" class="panel-title">{{ $t("manageCompany.companyCode") }}</h2>
        <p class="muted">{{ $t("manageCompany.companyCodeDescription") }}</p>
      </div>
      <div class="code-box">
        <pv-skeleton v-if="loading" width="8rem" height="2rem" />
        <code v-else class="code tabular">{{ company?.code ?? "—" }}</code>
        <button type="button" class="btn" :disabled="!company?.code" @click="copyCode">
          <i class="pi pi-copy" aria-hidden="true"></i>
          {{ $t("manageCompany.copyCompanyCode") }}
        </button>
      </div>
    </section>

    <!-- Integrations -->
    <section aria-labelledby="int-title">
      <h2 id="int-title" class="section-title">{{ $t("manageCompany.integrations") }}</h2>
      <ul class="cards">
        <li v-for="i in integrations" :key="i.key" class="panel card disabled" aria-disabled="true">
          <span class="icon" aria-hidden="true"><i :class="i.icon"></i></span>
          <div class="card-body">
            <h3 class="card-title">{{ i.name }}</h3>
            <p class="muted">{{ i.desc }}</p>
          </div>
          <span class="pill off">{{ $t("manageCompany.soon") }}</span>
        </li>
      </ul>
    </section>

    <!-- Organization -->
    <section aria-labelledby="org-title">
      <h2 id="org-title" class="section-title">{{ $t("manageCompany.organizationManagement") }}</h2>
      <ul class="cards">
        <li>
          <router-link to="/company/users" class="panel card link">
            <span class="icon" aria-hidden="true"><i class="pi pi-users"></i></span>
            <div class="card-body">
              <h3 class="card-title">{{ $t("manageCompany.companyUsers") }}</h3>
              <p class="muted">{{ $t("manageCompany.companyUsersDesc") }}</p>
            </div>
            <span v-if="usersCount !== null" class="count tabular">{{ $t("manageCompany.usersCount", { n: usersCount }) }}</span>
            <i class="pi pi-arrow-right arrow" aria-hidden="true"></i>
          </router-link>
        </li>
        <li class="panel card disabled" aria-disabled="true">
          <span class="icon" aria-hidden="true"><i class="pi pi-tags"></i></span>
          <div class="card-body">
            <h3 class="card-title">{{ $t("manageCompany.issueCategories") }}</h3>
            <p class="muted">{{ $t("manageCompany.issueCategoriesDesc") }}</p>
          </div>
          <span class="pill off">{{ $t("manageCompany.soon") }}</span>
        </li>
      </ul>
    </section>
  </main>
</template>

<style scoped>
.company {
  max-width: 1200px;
  margin: 0 auto 3rem;
  padding: 0 2rem;
  /* Same 1200px content column as the title and the other screens */
  box-sizing: content-box;
  display: grid;
  gap: 2rem;
}
.panel {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 1.25rem 1.5rem;
}
.panel-title, .section-title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--ink);
  margin: 0 0 .25rem;
}
.section-title { margin-bottom: .75rem; }
.code-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  flex-wrap: wrap;
}
.code-box { display: flex; align-items: center; gap: .75rem; }
.code {
  font-family: "Inter", sans-serif;
  font-variant-numeric: tabular-nums;
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: .12em;
  color: var(--ink);
  background: var(--bg);
  border: 1px dashed var(--line);
  border-radius: 8px;
  padding: .35rem .85rem;
}
.btn {
  display: inline-flex;
  align-items: center;
  gap: .4rem;
  border: 1px solid var(--brand);
  background: var(--brand);
  color: #fff;
  border-radius: 8px;
  padding: .55rem .9rem;
  font: inherit;
  font-weight: 500;
  cursor: pointer;
}
.btn:hover:not(:disabled) { filter: brightness(1.08); }
.btn:disabled { opacity: .5; cursor: not-allowed; }
.btn:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }
.muted { color: var(--muted); margin: 0; font-size: .9rem; }
.link:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }
.cards {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
  gap: 1rem;
}
.card { display: flex; align-items: center; gap: 1rem; height: 100%; box-sizing: border-box; }
.card-body { flex: 1; min-width: 0; }
.card-title { font-size: .95rem; font-weight: 600; color: var(--ink); margin: 0 0 .15rem; }
.icon {
  flex: none;
  width: 2.5rem;
  height: 2.5rem;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: color-mix(in srgb, var(--brand) 10%, transparent);
  color: var(--brand);
}
.link { text-decoration: none; color: inherit; transition: border-color .15s, box-shadow .15s; }
.link:hover { border-color: var(--brand); box-shadow: 0 2px 10px rgb(23 33 43 / .06); }
.arrow { color: var(--muted); }
.link:hover .arrow { color: var(--brand); }
.count { color: var(--muted); font-size: .85rem; white-space: nowrap; }
.disabled { opacity: .7; }
.disabled .icon { background: var(--bg); color: var(--muted); }
.pill {
  display: inline-flex;
  align-items: center;
  gap: .35rem;
  border-radius: 999px;
  padding: .2rem .65rem;
  font-size: .8rem;
  font-weight: 500;
  white-space: nowrap;
  border: 1px solid;
}
.pill.off { color: var(--muted); background: var(--bg); border-color: var(--line); }
.error { color: var(--alert); margin: 0; }
@media (max-width: 640px) {
  .company { padding: 0 1rem; }
}
</style>
