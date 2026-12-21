<script lang="ts">
import { getNavItems } from "@/shared/navigation/role-navigation.js";

export default {
  name: "nav-header",
  props: {
    items: Array, //label, route; only used when no role is stored
  },
  computed: {
    // Tabs depend on the signed-in role, so every page (profile included) shows the same ones
    navItems() {
      const byRole = getNavItems(this.$t);
      return byRole.length ? byRole : (this.items ?? []);
    }
  }
}
</script>

<template>
  <header class="site-header">
    <router-link to="/" class="brand" aria-label="TickIT">
      <img src="@/assets/TickIT_Logo.svg" alt="" width="26" height="26">
      <span>TickIT</span>
    </router-link>

    <nav v-if="navItems.length" :aria-label="$t('nav.dashboard')">
      <router-link v-for="item in navItems" :key="item.route" :to="item.route" class="nav-link">
        {{ item.label }}
      </router-link>
    </nav>

    <router-link to="/profile" class="profile-link" :aria-label="$t('user.title')">
      <i class="pi pi-user" aria-hidden="true"></i>
    </router-link>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 10;
  height: 56px;
  display: flex;
  align-items: center;
  gap: 2rem;
  padding: 0 2rem;
  background: var(--surface);
  border-bottom: 1px solid var(--line);
  /* The header is on every page: it stays still while the content cross-fades */
  view-transition-name: site-header;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
  color: var(--ink);
  font-family: "Unbounded", sans-serif;
  font-weight: 700;
  font-size: 1.15rem;
}

nav {
  display: flex;
  height: 100%;
  gap: 0.25rem;
}

.nav-link {
  display: flex;
  align-items: center;
  padding: 0 0.85rem;
  color: var(--muted);
  text-decoration: none;
  font-size: 0.95rem;
  font-weight: 500;
  border-bottom: 2px solid transparent;
  transition: color 0.15s, border-color 0.15s;
}
.nav-link:hover {
  color: var(--ink);
}
.nav-link.router-link-active {
  color: var(--brand);
  border-bottom-color: var(--brand);
}

.profile-link {
  margin-left: auto;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #EEF4FA;
  color: var(--brand);
  text-decoration: none;
}
.profile-link:hover {
  background: #D6E4F2;
}

a:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: 2px;
}
</style>
