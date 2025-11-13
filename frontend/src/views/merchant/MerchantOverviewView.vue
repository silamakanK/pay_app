<script setup>
import { onMounted, computed } from 'vue';
import { useMerchantStore } from '@/stores/merchantStore';

const merchantStore = useMerchantStore();

onMounted(() => {
  if (!merchantStore.profile) {
    merchantStore.fetchProfile();
  }
});

const profile = computed(() => merchantStore.profile);
</script>

<template>
  <div v-if="profile" class="overview">
    <section class="card">
      <h3>{{ profile.companyName }}</h3>
      <p class="muted">{{ profile.contactEmail }} · {{ profile.contactPhone || '—' }}</p>
      <div class="grid">
        <div>
          <span class="label">Statut</span>
          <span class="value status" :data-status="profile.status">{{ profile.status }}</span>
        </div>
        <div>
          <span class="label">Devise par défaut</span>
          <span class="value">{{ profile.defaultCurrency }}</span>
        </div>
        <div>
          <span class="label">URL succès</span>
          <span class="value">{{ profile.redirectUrlSuccess || '—' }}</span>
        </div>
        <div>
          <span class="label">URL annulation</span>
          <span class="value">{{ profile.redirectUrlCancel || '—' }}</span>
        </div>
      </div>
    </section>

    <section class="card">
      <h4>Webhook</h4>
      <p class="value">{{ profile.webhookUrl || 'Aucune URL renseignée' }}</p>
      <p class="muted">Secret: {{ profile.webhookSecret || 'non généré' }}</p>
    </section>
  </div>
  <p v-else>Chargement du profil marchand...</p>
</template>

<style scoped>
.overview {
  display: grid;
  gap: 1.5rem;
}

.card {
  background: #fff;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e0e0e0;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.label {
  display: block;
  font-size: 0.75rem;
  text-transform: uppercase;
  color: #9e9e9e;
  letter-spacing: 0.05em;
}

.value {
  font-weight: 600;
  font-size: 1.1rem;
}

.status[data-status='approved'] {
  color: #2e7d32;
}

.status[data-status='pending'] {
  color: #f9a825;
}

.status[data-status='rejected'] {
  color: #c62828;
}

.muted {
  color: #616161;
}
</style>
