<script setup>
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';

const email = ref('');
const password = ref('');
const submitting = ref(false);
const message = ref('');

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const submit = async () => {
  submitting.value = true;
  message.value = '';
  try {
    await authStore.login(email.value, password.value);
    const redirect = route.query.redirect;
    if (redirect) {
      router.push(redirect);
      return;
    }
    if (authStore.user?.role === 'admin') {
      router.push({ name: 'admin-dashboard' });
    } else {
      router.push({ name: 'merchant-overview' });
    }
  } catch (error) {
    message.value = error.message;
  } finally {
    submitting.value = false;
  }
};
</script>

<template>
  <div class="login-page">
    <div class="login-card">
      <h1>Connexion</h1>
      <p class="subtitle">Plateforme de paiement</p>

      <form @submit.prevent="submit" class="login-form">
        <label>
          <span>Email</span>
          <input v-model="email" type="email" required autocomplete="email" />
        </label>

        <label>
          <span>Mot de passe</span>
          <input v-model="password" type="password" required autocomplete="current-password" />
        </label>

        <button type="submit" :disabled="submitting">
          <span v-if="submitting">Connexion...</span>
          <span v-else>Se connecter</span>
        </button>
        <p v-if="message" class="error">{{ message }}</p>
      </form>

      <div class="hint">
        <p>Admin: créer un compte via POST /auth/bootstrap (backend).</p>
        <p>Marchand: inscription via /public/merchants, attente validation admin.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1a237e, #3949ab);
  padding: 2rem;
}

.login-card {
  background: #fff;
  width: 100%;
  max-width: 400px;
  padding: 2.5rem;
  border-radius: 16px;
  box-shadow: 0 20px 45px rgba(0, 0, 0, 0.15);
}

.subtitle {
  color: #5c6bc0;
  margin-bottom: 2rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

label span {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #3949ab;
}

input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #c5cae9;
  border-radius: 8px;
  font-size: 1rem;
}

button {
  background: #1a237e;
  color: #fff;
  border: none;
  padding: 0.9rem;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  font-weight: 600;
}

button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.error {
  color: #d32f2f;
  margin-top: -0.5rem;
}

.hint {
  margin-top: 1.5rem;
  font-size: 0.85rem;
  color: #5f6368;
}
</style>
