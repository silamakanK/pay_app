import { createRouter, createWebHistory } from 'vue-router';
import LoginView from '@/views/auth/LoginView.vue';
import CheckoutView from '@/views/payment/CheckoutView.vue';
import AdminLayout from '@/views/admin/AdminLayout.vue';
import AdminMerchantsView from '@/views/admin/AdminMerchantsView.vue';
import AdminDashboardView from '@/views/admin/AdminDashboardView.vue';
import MerchantLayout from '@/views/merchant/MerchantLayout.vue';
import MerchantOverviewView from '@/views/merchant/MerchantOverviewView.vue';
import MerchantTransactionsView from '@/views/merchant/MerchantTransactionsView.vue';
import MerchantCredentialsView from '@/views/merchant/MerchantCredentialsView.vue';
import { useAuthStore } from '@/stores/authStore';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login',
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { layout: 'public' },
    },
    {
      path: '/checkout/:slug',
      name: 'checkout',
      component: CheckoutView,
      meta: { layout: 'public' },
    },
    {
      path: '/admin',
      component: AdminLayout,
      meta: { requiresAuth: true, roles: ['admin'] },
      children: [
        {
          path: '',
          name: 'admin-dashboard',
          component: AdminDashboardView,
        },
        {
          path: 'merchants',
          name: 'admin-merchants',
          component: AdminMerchantsView,
        },
      ],
    },
    {
      path: '/merchant',
      component: MerchantLayout,
      meta: { requiresAuth: true, roles: ['merchant'] },
      children: [
        {
          path: '',
          name: 'merchant-overview',
          component: MerchantOverviewView,
        },
        {
          path: 'transactions',
          name: 'merchant-transactions',
          component: MerchantTransactionsView,
        },
        {
          path: 'credentials',
          name: 'merchant-credentials',
          component: MerchantCredentialsView,
        },
      ],
    },
  ],
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.token) {
    return next({ name: 'login', query: { redirect: to.fullPath } });
  }

  if (to.meta.roles && authStore.user && !to.meta.roles.includes(authStore.user.role)) {
    if (authStore.user.role === 'admin') {
      return next({ name: 'admin-dashboard' });
    }
    if (authStore.user.role === 'merchant') {
      return next({ name: 'merchant-overview' });
    }
  }

  if (to.name === 'login' && authStore.user) {
    if (authStore.user.role === 'admin') {
      return next({ name: 'admin-dashboard' });
    }
    if (authStore.user.role === 'merchant') {
      return next({ name: 'merchant-overview' });
    }
  }

  next();
});

export default router;
