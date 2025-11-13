import { defineStore } from 'pinia';
import { apiRequest } from '@/api/client';

export const useAdminStore = defineStore('admin', {
  state: () => ({
    merchants: [],
    loading: false,
    error: null,
  }),
  actions: {
    async fetchMerchants() {
      this.loading = true;
      this.error = null;
      try {
        const response = await apiRequest('/admin/merchants');
        this.merchants = response.data.data || response.data;
      } catch (error) {
        this.error = error.message;
        throw error;
      } finally {
        this.loading = false;
      }
    },
    async updateStatus(id, status) {
      const response = await apiRequest(`/admin/merchants/${id}/status`, {
        method: 'PATCH',
        body: { status },
      });
      await this.fetchMerchants();
      return response.data?.credentials || null;
    },
  },
});
