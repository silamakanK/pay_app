import { defineStore } from 'pinia';
import { apiRequest, setAccessToken, clearAccessToken } from '@/api/client';
import { connectRealtime, disconnectRealtime } from '@/utils/realtime';
import { useMerchantStore } from './merchantStore';
import { useAdminStore } from './adminStore';

const TOKEN_KEY = 'payapp_token';
const USER_KEY = 'payapp_user';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem(TOKEN_KEY) || null,
    user: localStorage.getItem(USER_KEY)
      ? JSON.parse(localStorage.getItem(USER_KEY))
      : null,
    loading: false,
    error: null,
  }),
  actions: {
    initialize() {
      if (this.token) {
        setAccessToken(this.token);
        this.startRealtime();
        if (this.user?.role === 'merchant') {
          const merchantStore = useMerchantStore();
          merchantStore.fetchProfile();
          merchantStore.fetchTransactions();
        }
        if (this.user?.role === 'admin') {
          const adminStore = useAdminStore();
          adminStore.fetchMerchants();
        }
      }
    },
    async login(email, password) {
      this.loading = true;
      this.error = null;
      try {
        const response = await apiRequest('/auth/login', {
          method: 'POST',
          body: { email, password },
        });

        this.token = response.data.token;
        this.user = response.data.user;

        localStorage.setItem(TOKEN_KEY, this.token);
        localStorage.setItem(USER_KEY, JSON.stringify(this.user));

        setAccessToken(this.token);
        this.startRealtime();

        if (this.user.role === 'merchant') {
          const merchantStore = useMerchantStore();
          await merchantStore.fetchProfile();
          await merchantStore.fetchTransactions();
        } else if (this.user.role === 'admin') {
          const adminStore = useAdminStore();
          await adminStore.fetchMerchants();
        }
      } catch (error) {
        this.error = error.message;
        throw error;
      } finally {
        this.loading = false;
      }
    },
    logout() {
      this.token = null;
      this.user = null;
      this.error = null;
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      clearAccessToken();
      disconnectRealtime();
    },
    startRealtime() {
      if (!this.token) return;
      connectRealtime(this.token, {
        onTransactionUpdate: (event) => {
          if (this.user?.role === 'merchant') {
            const merchantStore = useMerchantStore();
            merchantStore.applyRealtimeUpdate(event);
          }
        },
      });
    },
  },
});
