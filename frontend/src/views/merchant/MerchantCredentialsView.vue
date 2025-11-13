<script setup>
import { onMounted, ref } from 'vue';
import { useMerchantStore } from '@/stores/merchantStore';

const merchantStore = useMerchantStore();
const message = ref('');

onMounted(() => {
  if (!merchantStore.profile) {
    merchantStore.fetchProfile();
  }
});

const rotate = async () => {
  try {
    const creds = await merchantStore.rotateCredentials();
    message.value = `Nouveaux identifiants générés. Token: ${creds.clientToken}, Secret: ${creds.clientSecret}`;
  } catch (error) {
    message.value = error.message;
  }
};
</script>

<template>
  <div class="credentials" v-if="merchantStore.profile">
    <header class="credentials__header">
      <h3>Identifiants API</h3>
      <button @click="rotate">Rotations des credentials</button>
    </header>

    <p class="hint">Les identifiants sont fournis une seule fois. Conservez-les dans votre coffre-fort.</p>

    <p v-if="message" class="message">{{ message }}</p>

    <table class="credentials__table">
      <thead>
        <tr>
          <th>Token</th>
          <th>Actif</th>
          <th>Dernière rotation</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="credential in merchantStore.profile.credentials" :key="credential.id">
          <td>{{ credential.clientToken }}</td>
          <td>{{ credential.isActive ? 'Oui' : 'Non' }}</td>
          <td>{{ credential.lastRotatedAt ? new Date(credential.lastRotatedAt).toLocaleString() : '—' }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.credentials {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.credentials__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

button {
  background: #1a237e;
  color: #fff;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
}

.credentials__table {
  width: 100%;
  border-collapse: collapse;
}

.credentials__table th,
.credentials__table td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e0e0e0;
}

.hint {
  color: #616161;
}

.message {
  background: #e8f5e9;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  color: #2e7d32;
}
</style>
