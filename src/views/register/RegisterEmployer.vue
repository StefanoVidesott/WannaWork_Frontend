<script setup>
import { ref, computed } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();
const isLoadingSubmit = ref(false);

const errorMessage = ref('');
const successMessage = ref('');

const form = ref({
  companyName: '',
  email: '',
  headquarters: '',
  website: '',
  password: '',
  confirmPassword: '',
  privacy: false
});

const isLongEnough = computed(() => form.value.password.length >= 12);
const passwordsMatch = computed(() => 
  form.value.password === form.value.confirmPassword && form.value.password !== ''
);
const isHeadquartersValid = computed(() => form.value.headquarters.length >= 10);

const isUrlValid = computed(() => {
  if (!form.value.website) return true;
  try {
    const url = new URL(form.value.website);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (_) {
    return false;
  }
});

const submitRegister = async () => {
  if (!isLongEnough.value || !passwordsMatch.value || !form.value.privacy || !isHeadquartersValid.value || !isUrlValid.value) {
    return;
  }
  
  isLoadingSubmit.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  try {
    await axios.post('/employers/registration', form.value);

    successMessage.value = "Registrazione completata! Controlla l'email aziendale per attivare l'account.";
    
    setTimeout(() => {
      router.push('/');
    }, 10000);
    
  } catch (err) {
    errorMessage.value = err.response?.data?.message || "Errore durante la registrazione aziendale";
  } finally {
    isLoadingSubmit.value = false;
  }
};
</script>

<template>
  <div class="min-h-screen bg-base-200 py-10 px-4">
    <div class="max-w-2xl mx-auto card bg-base-100 shadow-xl">
      <form @submit.prevent="submitRegister" class="card-body">
        <h2 class="card-title text-2xl mb-4 text-secondary">Registrazione Azienda</h2>
        
        <div v-if="successMessage" class="alert alert-success shadow-lg mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          <span>{{ successMessage }}</span>
        </div>
        
        <div v-if="errorMessage" class="alert alert-error shadow-lg mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          <span>{{ errorMessage }}</span>
        </div>

        <div class="form-control">
          <label class="label"><span class="label-text">Nome Azienda / Attività*</span></label>
          <input v-model="form.companyName" type="text" placeholder="Es. Pizzeria da Mario" class="input input-bordered" required />
        </div>

        <div class="form-control">
          <label class="label"><span class="label-text">Email Aziendale*</span></label>
          <input v-model="form.email" type="email" placeholder="info@azienda.it" class="input input-bordered" required />
        </div>

        <div class="form-control">
          <label class="label"><span class="label-text">Sede Principale* (Indirizzo completo)</span></label>
          <input v-model="form.headquarters" type="text" placeholder="Via Belenzani 1, 38122 Trento" 
                 class="input input-bordered" :class="{'input-error': form.headquarters && !isHeadquartersValid}" required />
          <label class="label" v-if="form.headquarters && !isHeadquartersValid">
            <span class="label-text-alt text-error">Inserisci almeno 10 caratteri per la sede</span>
          </label>
        </div>

        <div class="form-control">
          <label class="label"><span class="label-text">Sito Web (Opzionale)</span></label>
          <input v-model="form.website" type="url" placeholder="https://www.azienda.it" 
                 class="input input-bordered" :class="{'input-error': form.website && !isUrlValid}" />
          <label class="label" v-if="form.website && !isUrlValid">
            <span class="label-text-alt text-error">URL non valido. Includi http:// o https://</span>
          </label>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div class="form-control">
            <label class="label"><span class="label-text font-bold">Password</span></label>
            <input v-model="form.password" type="password" placeholder="Min 12 caratteri" class="input input-bordered" 
                   :class="{'input-success': isLongEnough, 'input-error': form.password && !isLongEnough}" required />
          </div>
          <div class="form-control">
            <label class="label"><span class="label-text">Conferma Password</span></label>
            <input v-model="form.confirmPassword" type="password" placeholder="Ripeti password" class="input input-bordered" 
                   :class="{'input-success': passwordsMatch, 'input-error': form.confirmPassword && !passwordsMatch}" required />
          </div>
        </div>
        
        <div class="text-xs mt-2 space-y-1">
          <p :class="isLongEnough ? 'text-success' : 'text-error'">{{ isLongEnough ? '✓' : '✗' }} Almeno 12 caratteri</p>
          <p :class="passwordsMatch ? 'text-success' : 'text-error'">{{ passwordsMatch ? '✓' : '✗' }} Le password coincidono</p>
        </div>

        <div class="form-control mt-6">
          <label class="label cursor-pointer justify-start gap-3">
            <input v-model="form.privacy" type="checkbox" class="checkbox checkbox-secondary" required />
            <span class="label-text">Dichiaro di aver letto l' <a href="#" class="link link-secondary">Informativa Privacy</a></span>
          </label>
        </div>

        <button type="submit" class="btn btn-secondary mt-6 w-full" 
                :disabled="isLoadingSubmit || !isLongEnough || !passwordsMatch || !form.privacy || !isHeadquartersValid || !isUrlValid">
          <span v-if="isLoadingSubmit" class="loading loading-spinner"></span>
          {{ isLoadingSubmit ? 'Creazione in corso...' : 'Registra Azienda' }}
        </button>
      </form>
    </div>
  </div>
</template>