<script setup>
import { onMounted, ref } from 'vue';
import { useAdminStore } from '@/stores/adminStore';

const adminStore = useAdminStore();
const feedback = ref('');

onMounted(() => {
  adminStore.fetchMerchants();
});

const updateStatus = async (merchant, status) => {
  try {
    const credentials = await adminStore.updateStatus(merchant.id, status);
    if (credentials) {
      feedback.value = `Nouveaux credentials générés: token=${credentials.clientToken}, secret=${credentials.clientSecret}`;
    } else {
      feedback.value = `Statut du marchand mis à jour (${status}).`;
    }
  } catch (error) {
    feedback.value = error.message;
  }
};

const displayStatus = (status) => {
  switch (status) {
    case 'approved':
      return 'Approuvé';
    case 'pending':
      return 'En attente';
    case 'rejected':
      return 'Rejeté';
    default:
      return status;
  }
};
</script>

<template>
  <div class="merchants">
    <header class="merchants__header">
      <h3>Marchands</h3>
      <button @click="adminStore.fetchMerchants" :disabled="adminStore.loading">
        Rafraîchir
      </button>
    </header>

    <p v-if="feedback" class="merchants__feedback">{{ feedback }}</p>

    <table class="merchants__table">
      <thead>
        <tr>
          <th>Entreprise</th>
          <th>Email</th>
          <th>Statut</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="merchant in adminStore.merchants" :key="merchant.id">
          <td>{{ merchant.companyName }}</td>
          <td>{{ merchant.contactEmail }}</td>
          <td><span class="badge" :data-status="merchant.status">{{ displayStatus(merchant.status) }}</span></td>
          <td class="actions">
            <button @click="updateStatus(merchant, 'approved')" :disabled="merchant.status === 'approved'">
              Approuver
            </button>
            <button class="danger" @click="updateStatus(merchant, 'rejected')">
              Rejeter
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <p v-if="!adminStore.loading && adminStore.merchants.length === 0" class="empty">
      Aucun marchand pour le moment.
    </p>
  </div>
</template>

<style scoped>
.merchants {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.merchants__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.merchants__table {
  width: 100%;
  border-collapse: collapse;
}

.merchants__table th,
.merchants__table td {
  padding: 0.75rem 1rem;
  text-align: left;
  border-bottom: 1px solid #e0e0e0;
}

.badge {
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  font-size: 0.85rem;
  text-transform: capitalize;
  background: #e8eaf6;
  color: #1a237e;
}

.badge[data-status='approved'] {
  background: #e8f5e9;
  color: #2e7d32;
}

.badge[data-status='rejected'] {
  background: #ffebee;
  color: #c62828;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

button {
  border: none;
  background: #1a237e;
  color: #fff;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

button.danger {
  background: #d32f2f;
}

.merchants__feedback {
  padding: 0.75rem 1rem;
  background: #e3f2fd;
  border-radius: 8px;
  color: #1565c0;
  font-size: 0.9rem;
}

.empty {
  text-align: center;
  color: #757575;
}
</style>
