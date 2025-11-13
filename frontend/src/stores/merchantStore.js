import { defineStore } from 'pinia';
import { apiRequest } from '@/api/client';

export const useMerchantStore = defineStore('merchant', {
  state: () => ({
    profile: null,
    transactions: [],
    pagination: null,
    lastCredentials: null,
    loading: false,
    error: null,
  }),
  actions: {
    async fetchProfile() {
      const response = await apiRequest('/merchant/me');
      this.profile = response.data.merchant;
    },
    async fetchTransactions() {
      this.loading = true;
      try {
        const response = await apiRequest('/merchant/transactions');
        this.transactions = response.data.transactions || [];
        this.pagination = response.data.pagination;
      } finally {
        this.loading = false;
      }
    },
    async rotateCredentials() {
      const response = await apiRequest('/merchant/credentials/rotate', {
        method: 'POST',
      });
      this.lastCredentials = response.data;
      await this.fetchProfile();
      return response.data;
    },
    async requestRefund(transactionId, amount) {
      await apiRequest(`/merchant/transactions/${transactionId}/refunds`, {
        method: 'POST',
        body: amount ? { amount } : {},
      });
      await this.fetchTransactions();
    },
    applyRealtimeUpdate(event) {
      const transaction = this.transactions.find((t) => t.publicId === event.transactionId);
      if (!transaction) return;
      transaction.status = event.status;
      if (transaction.operations) {
        const opIndex = transaction.operations.findIndex((op) => op.id === event.operation.id);
        if (opIndex >= 0) {
          transaction.operations[opIndex] = {
            ...transaction.operations[opIndex],
            ...event.operation,
          };
        } else {
          transaction.operations.push(event.operation);
        }
      }
    },
  },
});
