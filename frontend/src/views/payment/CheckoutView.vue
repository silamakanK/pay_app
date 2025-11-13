<script setup>
import { reactive, ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { apiRequest } from '@/api/client';

const route = useRoute();
const slug = route.params.slug;
const transaction = ref(null);
const loading = ref(true);
const submitting = ref(false);
const message = ref('');

const card = reactive({
  holder: '',
  number: '',
  expMonth: '',
  expYear: '',
  cvc: '',
});

onMounted(async () => {
  try {
    const response = await apiRequest(`/payments/${slug}`, { token: null });
    transaction.value = response.data;
  } catch (error) {
    message.value = error.message;
  } finally {
    loading.value = false;
  }
});

const submit = async () => {
  submitting.value = true;
  message.value = '';
  try {
    await apiRequest(`/payments/${slug}/submit`, {
      method: 'POST',
      body: { card },
      token: null,
    });
    message.value = "Paiement envoyé. Vous serez redirigé dès confirmation du PSP.";
  } catch (error) {
    message.value = error.message;
  } finally {
    submitting.value = false;
  }
};
</script>

<template>
  <div class="checkout">
    <div class="checkout-card">
      <h2>Paiement sécurisé</h2>

      <p v-if="loading">Chargement de la transaction...</p>
      <p v-else-if="!transaction">Transaction introuvable.</p>

      <div v-else class="content">
        <section class="recap">
          <h3>Commande</h3>
          <p class="amount">{{ transaction.amount }} {{ transaction.currency }}</p>
          <p class="ref">Référence: {{ transaction.reference || '—' }}</p>
        </section>

        <form class="form" @submit.prevent="submit">
          <label>
            <span>Nom du titulaire</span>
            <input v-model="card.holder" required />
          </label>

          <label>
            <span>Numéro de carte</span>
            <input v-model="card.number" required placeholder="4242 4242 4242 4242" />
          </label>

          <div class="grid">
            <label>
              <span>Mois</span>
              <input v-model="card.expMonth" required placeholder="MM" />
            </label>
            <label>
              <span>Année</span>
              <input v-model="card.expYear" required placeholder="YY" />
            </label>
            <label>
              <span>CVC</span>
              <input v-model="card.cvc" required placeholder="123" />
            </label>
          </div>

          <button type="submit" :disabled="submitting">
            <span v-if="submitting">Paiement en cours...</span>
            <span v-else>Payer {{ transaction.amount }} {{ transaction.currency }}</span>
          </button>
        </form>
      </div>

      <p v-if="message" class="message">{{ message }}</p>
    </div>
  </div>
</template>

<style scoped>
.checkout {
  min-height: 100vh;
  background: #f5f7fb;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.checkout-card {
  background: #fff;
  border-radius: 16px;
  padding: 2rem;
  width: 100%;
  max-width: 520px;
  box-shadow: 0 25px 40px rgba(15, 23, 42, 0.15);
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.recap {
  background: #f1f5ff;
  padding: 1rem;
  border-radius: 12px;
}

.amount {
  font-size: 2rem;
  font-weight: 700;
  color: #1a237e;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

label span {
  display: block;
  font-size: 0.85rem;
  color: #5f6368;
  margin-bottom: 0.35rem;
}

input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
}

.grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

button {
  margin-top: 1rem;
  background: #1a237e;
  color: #fff;
  padding: 0.9rem;
  border-radius: 10px;
  border: none;
  font-size: 1rem;
  cursor: pointer;
}

button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.message {
  background: #e3f2fd;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  color: #1565c0;
}
</style>
