<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const showShell = computed(() => route.meta.layout !== 'public');

const navLinks = computed(() => {
  if (!authStore.user) return [];
  if (authStore.user.role === 'admin') {
    return [
      { to: { name: 'admin-dashboard' }, label: 'Tableau de bord' },
      { to: { name: 'admin-merchants' }, label: 'Marchands' },
    ];
  }
  if (authStore.user.role === 'merchant') {
    return [
      { to: { name: 'merchant-overview' }, label: 'Aperçu' },
      { to: { name: 'merchant-transactions' }, label: 'Transactions' },
      { to: { name: 'merchant-credentials' }, label: 'Identifiants API' },
    ];
  }
  return [];
});

const logout = () => {
  authStore.logout();
  router.push({ name: 'login' });
};
</script>

<template>
  <div class="app-shell">
    <header v-if="showShell" class="app-header">
      <div class="brand">Pay Platform</div>
      <nav class="nav-links">
        <RouterLink
          v-for="link in navLinks"
          :key="link.label"
          :to="link.to"
          class="nav-link"
        >
          {{ link.label }}
        </RouterLink>
      </nav>
      <div class="user-box" v-if="authStore.user">
        <span class="user-email">{{ authStore.user.email }}</span>
        <button class="logout-button" @click="logout">Déconnexion</button>
      </div>
    </header>

    <main :class="['app-content', { 'app-content--full': !showShell }]">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f7fb;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 2rem;
  background: #1a237e;
  color: #fff;
}

.brand {
  font-weight: 700;
  font-size: 1.25rem;
}

.nav-links {
  display: flex;
  gap: 1rem;
}

.nav-link {
  color: rgba(255, 255, 255, 0.85);
  text-decoration: none;
  font-weight: 500;
}

.nav-link.router-link-active {
  color: #fff;
  border-bottom: 2px solid #fff;
  padding-bottom: 0.25rem;
}

.user-box {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-email {
  font-size: 0.9rem;
}

.logout-button {
  background: #ff7043;
  color: #fff;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 9999px;
  cursor: pointer;
  font-weight: 600;
}

.app-content {
  flex: 1;
  padding: 2rem;
}

.app-content--full {
  padding: 0;
}
</style>
