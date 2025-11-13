<script setup>
import { onMounted, ref, computed } from 'vue';
import { useMerchantStore } from '@/stores/merchantStore';

const merchantStore = useMerchantStore();
const message = ref('');

onMounted(() => {
  if (merchantStore.transactions.length === 0) {
    merchantStore.fetchTransactions();
  }
});

const transactions = computed(() => merchantStore.transactions);

const initiateRefund = async (transaction) => {
  const amount = window.prompt('Montant à rembourser (laisser vide pour total)');
  try {
    await merchantStore.requestRefund(transaction.publicId, amount ? Number(amount) : undefined);
    message.value = 'Remboursement déclenché (décision PSP en attente).';
  } catch (error) {
    message.value = error.message;
  }
};
</script>

<template>
  <div class="transactions">
    <header class="transactions__header">
      <h3>Transactions</h3>
      <button @click="merchantStore.fetchTransactions" :disabled="merchantStore.loading">
        Rafraîchir
      </button>
    </header>

    <p v-if="message" class="info">{{ message }}</p>

    <table class="transactions__table">
      <thead>
        <tr>
          <th>Référence</th>
          <th>Montant</th>
          <th>Statut</th>
          <th>Opérations</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="transaction in transactions" :key="transaction.publicId">
          <td>{{ transaction.reference || '—' }}</td>
          <td>{{ transaction.amount }} {{ transaction.currency }}</td>
          <td><span class="badge" :data-status="transaction.status">{{ transaction.status }}</span></td>
          <td>
            <ul class="operations" v-if="transaction.operations">
              <li v-for="operation in transaction.operations" :key="operation.id">
                {{ operation.type }} → {{ operation.status }}
              </li>
            </ul>
          </td>
          <td>
            <button
              v-if="transaction.status === 'succeeded' || transaction.status === 'refunded'"
              @click="initiateRefund(transaction)"
            >
              Rembourser
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <p v-if="!merchantStore.loading && transactions.length === 0" class="empty">
      Aucune transaction encore.
    </p>
  </div>
</template>

<style scoped>
.transactions {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.transactions__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.transactions__table {
  width: 100%;
  border-collapse: collapse;
}

.transactions__table th,
.transactions__table td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e0e0e0;
  vertical-align: top;
}

.badge {
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  font-size: 0.85rem;
}

.badge[data-status='succeeded'] {
  background: #e8f5e9;
  color: #2e7d32;
}

.badge[data-status='awaiting_psp'] {
  background: #fff8e1;
  color: #f9a825;
}

.badge[data-status='failed'] {
  background: #ffebee;
  color: #c62828;
}

.operations {
  margin: 0;
  padding-left: 1rem;
  color: #616161;
}

button {
  background: #1a237e;
  color: #fff;
  border: none;
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  cursor: pointer;
}

.info {
  background: #e3f2fd;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  color: #1565c0;
}

.empty {
  text-align: center;
  color: #757575;
}
</style>
