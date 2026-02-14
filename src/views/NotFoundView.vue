<script setup>
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { computed } from 'vue';

const router = useRouter();
const authStore = useAuthStore();

const homeRoute = computed(() => {
  if (authStore.user?.userType === 'Student') return '/dashboard/student';
  if (authStore.user?.userType === 'Employer') return '/dashboard/employer';
  return '/';
});

const goBack = () => {
  router.back();
};
</script>

<template>
  <div class="hero min-h-screen bg-base-200">
    <div class="hero-content text-center">
      <div class="max-w-md">
        <div class="text-9xl font-extrabold text-primary mb-4 animate-bounce">
          404
        </div>
        <h1 class="text-4xl font-bold mb-4">Pagina non trovata</h1>
        <p class="py-6 text-gray-500 text-lg">
          Ops! Sembra che tu abbia preso una strada sbagliata. La pagina che stai cercando non esiste, è stata rimossa o è temporaneamente non disponibile.
        </p>
        
        <div class="flex flex-col sm:flex-row gap-4 justify-center mt-4">
          <button @click="goBack" class="btn btn-outline btn-primary">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Torna Indietro
          </button>
          
          <router-link :to="homeRoute" class="btn btn-primary">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
            Vai alla Home
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>