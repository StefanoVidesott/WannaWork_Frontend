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

const privacyError = ref(false);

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
  if (!form.value.privacy) {
    privacyError.value = true;
    errorMessage.value = "Devi accettare l'informativa sulla privacy per continuare.";
    return;
  }

  privacyError.value = false;

  if (!isLongEnough.value || !passwordsMatch.value || !isHeadquartersValid.value || !isUrlValid.value) {
    errorMessage.value = "Controlla di aver compilato correttamente tutti i campi.";
    return;
  }

  isLoadingSubmit.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  try {
    await axios.post('/employers/registration', {
        ...form.value,
        privacy: form.value.privacy
    });

    successMessage.value = "Registrazione completata! Controlla l'email aziendale per attivare l'account.";

    setTimeout(() => {
      router.push('/');
    }, 5000);

  } catch (err) {
    errorMessage.value = err.response?.data?.message || err.response?.data?.errors?.[0] || "Errore durante la registrazione aziendale";
  } finally {
    isLoadingSubmit.value = false;
  }
};
</script>

<template>
  <div class="min-h-screen bg-base-200 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">

    <div class="sm:mx-auto sm:w-full sm:max-w-2xl mb-4">
      <router-link to="/register" class="btn btn-ghost btn-sm px-0 text-gray-500 hover:text-base-content">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
        Torna alla selezione
      </router-link>
    </div>

    <div class="sm:mx-auto w-full max-w-2xl">
      <div class="card bg-base-100 shadow-2xl border-t-4 border-secondary">
        <form @submit.prevent="submitRegister" class="card-body">
          <h2 class="card-title text-2xl mb-6 text-secondary border-b pb-4">Registrazione Azienda</h2>

          <div v-if="successMessage" class="alert alert-success shadow-sm mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <span>{{ successMessage }}</span>
          </div>

          <div v-if="errorMessage" class="alert alert-error shadow-sm mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <span>{{ errorMessage }}</span>
          </div>

          <div class="form-control">
            <label class="label"><span class="label-text font-semibold m-3">Nome Azienda / Attività*</span></label>
            <input v-model="form.companyName" type="text" placeholder="Es. Pizzeria da Mario" class="input input-bordered" required />
          </div>

          <div class="form-control mt-2">
            <label class="label"><span class="label-text font-semibold m-3">Email Aziendale*</span></label>
            <input v-model="form.email" type="email" placeholder="info@azienda.it" class="input input-bordered" required />
          </div>

          <div class="form-control mt-2">
            <label class="label"><span class="label-text font-semibold m-3">Sede Principale* (Indirizzo completo)</span></label>
            <input v-model="form.headquarters" type="text" placeholder="Via Belenzani 1, 38122 Trento"
                   class="input input-bordered" :class="{'input-error': form.headquarters && !isHeadquartersValid}" required />
            <label class="label" v-if="form.headquarters && !isHeadquartersValid">
              <span class="label-text-alt text-error font-medium">Inserisci almeno 10 caratteri per la sede</span>
            </label>
          </div>

          <div class="form-control mt-2">
            <label class="label"><span class="label-text font-semibold m-3">Sito Web (Opzionale)</span></label>
            <input v-model="form.website" type="url" placeholder="https://www.azienda.it"
                   class="input input-bordered" :class="{'input-error': form.website && !isUrlValid}" />
            <label class="label" v-if="form.website && !isUrlValid">
              <span class="label-text-alt text-error font-medium">URL non valido. Includi http:// o https://</span>
            </label>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div class="form-control">
              <label class="label"><span class="label-text font-bold">Password</span></label>
              <input v-model="form.password" type="password" placeholder="Min 12 caratteri" class="input input-bordered focus:ring-secondary"
                     :class="{'input-success': isLongEnough, 'input-error': form.password && !isLongEnough}" required />
            </div>
            <div class="form-control">
              <label class="label"><span class="label-text font-bold">Conferma Password</span></label>
              <input v-model="form.confirmPassword" type="password" placeholder="Ripeti password" class="input input-bordered focus:ring-secondary"
                     :class="{'input-success': passwordsMatch, 'input-error': form.confirmPassword && !passwordsMatch}" required />
            </div>
          </div>

          <div class="text-xs mt-2 space-y-1 bg-base-200 p-3 rounded-lg">
            <p :class="isLongEnough ? 'text-success font-medium' : 'text-error'">{{ isLongEnough ? '✓' : '✗' }} Almeno 12 caratteri</p>
            <p :class="passwordsMatch ? 'text-success font-medium' : 'text-error'">{{ passwordsMatch ? '✓' : '✗' }} Le password coincidono</p>
          </div>

          <div class="form-control mt-6">
            <label class="cursor-pointer label justify-start gap-4 p-3 rounded-lg transition-colors hover:bg-base-200" :class="{'bg-error/10 border border-error': privacyError}">
              <input
                v-model="form.privacy"
                type="checkbox"
                class="checkbox checkbox-secondary"
                :class="{'checkbox-error': privacyError}"
                @change="privacyError = false"
              />
              <span class="label-text" :class="{'text-error font-bold': privacyError}">
                Dichiaro di aver letto l'
                <router-link to="/privacy-policy" target="_blank" class="link link-secondary font-bold hover:text-secondary-focus">
                  Informativa Privacy
                </router-link>
              </span>
            </label>
            <span v-if="privacyError" class="text-error text-xs mt-1 ml-12">
              È obbligatorio accettare l'informativa per registrarsi.
            </span>
          </div>

          <button type="submit" class="btn btn-secondary mt-8 w-full shadow-lg"
                  :disabled="isLoadingSubmit || !isLongEnough || !passwordsMatch || !isHeadquartersValid || !isUrlValid">
            <span v-if="isLoadingSubmit" class="loading loading-spinner"></span>
            {{ isLoadingSubmit ? 'Creazione in corso...' : 'Registra Azienda' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>