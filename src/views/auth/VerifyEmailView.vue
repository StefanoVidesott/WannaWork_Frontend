<script setup>
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';

const route = useRoute();
const router = useRouter();

const status = ref('loading'); // 'loading', 'success', 'error'
const message = ref('Verifica in corso...');

onMounted(async () => {
  const token = route.query.token;

  if (!token) {
    status.value = 'error';
    message.value = 'Token di verifica mancante.';
    return;
  }

  try {
    const response = await axios.get(`/auth/verify-email?token=${token}`);
    
    if (response.data.success) {
      status.value = 'success';
      message.value = 'Email verificata con successo! Verrai reindirizzato al login...';
      
      // Reindirizza al login dopo 3 secondi
      setTimeout(() => {
        router.push('/');
      }, 3000);
    }
  } catch (err) {
    status.value = 'error';
    message.value = err.response?.data?.message || 'Errore durante la verifica dell\'email. Il link potrebbe essere scaduto.';
  }
});
</script>

<template>
  <div class="hero min-h-screen bg-base-200">
    <div class="hero-content text-center">
      <div class="max-w-md card bg-base-100 shadow-xl p-8">
        
        <div v-if="status === 'loading'" class="flex flex-col items-center gap-4">
          <span class="loading loading-spinner loading-lg text-primary"></span>
          <p class="text-xl font-medium">{{ message }}</p>
        </div>

        <div v-if="status === 'success'" class="flex flex-col items-center gap-4">
          <div class="bg-success text-success-content p-4 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 class="text-2xl font-bold">Ottimo lavoro!</h2>
          <p>{{ message }}</p>
          <router-link to="/" class="btn btn-primary mt-4">Vai al Login</router-link>
        </div>

        <div v-if="status === 'error'" class="flex flex-col items-center gap-4">
          <div class="bg-error text-error-content p-4 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 class="text-2xl font-bold">Ops!</h2>
          <p class="text-error font-medium">{{ message }}</p>
          <router-link to="/" class="btn btn-outline mt-4">Torna alla Home</router-link>
        </div>

      </div>
    </div>
  </div>
</template>