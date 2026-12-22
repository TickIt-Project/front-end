<script lang="ts">
import { getNavItems } from "@/shared/navigation/role-navigation.js";

export default {
  name: "nav-header",
  props: {
    items: Array, //label, route; only used when no role is stored
  },
  data() {
    return { menuOpen: false };
  },
  computed: {
    // Tabs depend on the signed-in role, so every page (profile included) shows the same ones
    navItems() {
      const byRole = getNavItems(this.$t);
      return byRole.length ? byRole : (this.items ?? []);
    }
  },
  watch: {
    // Close the mobile menu after choosing a page
    '$route.path'() {
      this.menuOpen = false;
    }
  }
}
</script>

<template>
  <header class="site-header" :class="{ open: menuOpen }">
    <router-link to="/" class="brand" aria-label="TickIT">
      <span class="brand-mark"><img src="@/assets/TickIT_Logo.svg" alt="" width="22" height="22"></span>
      <span>TickIT</span>
    </router-link>

    <!-- Small screens: the tabs collapse into a menu -->
    <button v-if="navItems.length" type="button" class="menu-toggle"
            :aria-expanded="menuOpen" aria-controls="site-nav" :aria-label="$t('nav.menu')"
            @click="menuOpen = !menuOpen">
      <i :class="menuOpen ? 'pi pi-times' : 'pi pi-bars'" aria-hidden="true"></i>
    </button>

    <nav v-if="navItems.length" id="site-nav" :aria-label="$t('nav.menu')">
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
  --header-bg: #1F5F99;
  position: sticky;
  top: 0;
  z-index: 10;
  height: 56px;
  display: flex;
  align-items: center;
  gap: 2rem;
  padding: 0 clamp(1rem, 2.5vw, 2rem);
  background: var(--header-bg);
  /* Soft blue glow under the bar */
  box-shadow: 0 6px 24px -6px rgba(31, 95, 153, 0.55);
  /* The header is on every page: it stays still while the content cross-fades */
  view-transition-name: site-header;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex: none;
  text-decoration: none;
  color: #fff;
  font-family: "Unbounded", sans-serif;
  font-weight: 700;
  font-size: 1.15rem;
}
/* The logo is dark navy: a light tile keeps it visible on the blue bar */
.brand-mark {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  background: #fff;
}

nav {
  display: flex;
  height: 100%;
  gap: 0.25rem;
  min-width: 0;
}

.nav-link {
  display: flex;
  align-items: center;
  padding: 0 0.85rem;
  color: rgba(255, 255, 255, 0.78);
  text-decoration: none;
  font-size: 0.95rem;
  font-weight: 500;
  white-space: nowrap;
  border-bottom: 3px solid transparent;
  transition: color 0.15s, border-color 0.15s, background 0.15s;
}
.nav-link:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.08);
}
.nav-link.router-link-active {
  color: #fff;
  border-bottom-color: #fff;
}

.profile-link {
  margin-left: auto;
  flex: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
  text-decoration: none;
}
.profile-link:hover,
.profile-link.router-link-active {
  background: #fff;
  color: var(--header-bg);
}

.menu-toggle {
  display: none;
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #fff;
  cursor: pointer;
  font-size: 1.15rem;
}
.menu-toggle:hover {
  background: rgba(255, 255, 255, 0.12);
}

a:focus-visible,
.menu-toggle:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}

/* Tablets and phones: tabs move into a drop-down panel */
@media (max-width: 900px) {
  .site-header {
    gap: 0.5rem;
  }
  .menu-toggle {
    display: grid;
    place-items: center;
    order: 3;
  }
  .profile-link {
    order: 2;
  }
  nav {
    display: none;
    position: absolute;
    top: 56px;
    left: 0;
    right: 0;
    height: auto;
    flex-direction: column;
    gap: 0;
    padding: 0.5rem;
    background: var(--header-bg);
    box-shadow: 0 12px 24px -8px rgba(31, 95, 153, 0.55);
  }
  .site-header.open nav {
    display: flex;
  }
  .nav-link {
    padding: 0.85rem 1rem;
    border-bottom: none;
    border-left: 3px solid transparent;
    border-radius: 6px;
  }
  .nav-link.router-link-active {
    border-left-color: #fff;
    background: rgba(255, 255, 255, 0.12);
  }
}
</style>
