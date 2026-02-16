<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();
const institutions = ref([]);
const loadingInstitutions = ref(true);
const isLoadingSubmit = ref(false);

const errorMessage = ref('');
const successMessage = ref('');

const form = ref({
  name: '',
  surname: '',
  email: '',
  education: '',
  educationYear: 1,
  password: '',
  confirmPassword: '',
  privacy: false
});

const privacyError = ref(false);

const isLongEnough = computed(() => form.value.password.length >= 12);
const passwordsMatch = computed(() =>
  form.value.password === form.value.confirmPassword && form.value.password !== ''
);

const fetchInstitutions = async () => {
  try {
    loadingInstitutions.value = true;
    const response = await axios.get('/educations');
    if (response.data && response.data.success) {
      institutions.value = response.data.data;
    }
  } catch (err) {
    console.error("Errore nel caricamento degli istituti:", err);
    errorMessage.value = "Impossibile caricare gli istituti di istruzione.";
  } finally {
    loadingInstitutions.value = false;
  }
};

const submitRegister = async () => {
  if (!form.value.privacy) {
    privacyError.value = true;
    errorMessage.value = "Devi accettare l'informativa sulla privacy per continuare.";
    return;
  }

  privacyError.value = false;

  if (!isLongEnough.value || !passwordsMatch.value) {
    errorMessage.value = "Controlla di aver compilato correttamente tutti i campi.";
    return;
  }

  isLoadingSubmit.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  try {
    await axios.post('/students/registration', {
        ...form.value,
        privacy: form.value.privacy
    });

    successMessage.value = "Registrazione completata! Controlla la tua email per attivare l'account.";

    setTimeout(() => {
      router.push('/');
    }, 5000);

  } catch (err) {
    errorMessage.value = err.response?.data?.message || err.response?.data?.errors?.[0] || "Errore durante la registrazione studente";
  } finally {
    isLoadingSubmit.value = false;
  }
};

onMounted(() => {
  fetchInstitutions();
});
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
      <div class="card bg-base-100 shadow-2xl border-t-4 border-primary">
        <form @submit.prevent="submitRegister" class="card-body">
          <h2 class="card-title text-2xl mb-6 text-primary border-b pb-4">Registrazione Studente</h2>

          <div v-if="successMessage" class="alert alert-success shadow-sm mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <span>{{ successMessage }}</span>
          </div>

          <div v-if="errorMessage" class="alert alert-error shadow-sm mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <span>{{ errorMessage }}</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="form-control">
              <label class="label"><span class="label-text font-semibold">Nome*</span></label>
              <input v-model="form.name" type="text" placeholder="Mario" class="input input-bordered" required />
            </div>
            <div class="form-control">
              <label class="label"><span class="label-text font-semibold">Cognome*</span></label>
              <input v-model="form.surname" type="text" placeholder="Rossi" class="input input-bordered" required />
            </div>
          </div>

          <div class="form-control mt-2">
            <label class="label"><span class="label-text font-semibold m-3">Email Universitaria / Personale*</span></label>
            <input v-model="form.email" type="email" placeholder="mario.rossi@studenti.unitn.it" class="input input-bordered" required />
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
            <div class="form-control md:col-span-2">
              <label class="label">
                <span class="label-text font-semibold">Istituto / Facoltà*</span>
                <span v-if="loadingInstitutions" class="loading loading-spinner loading-xs"></span>
              </label>
              <select v-model="form.education" class="select select-bordered" :disabled="loadingInstitutions" required>
                <option disabled value="">{{ loadingInstitutions ? 'Caricamento...' : 'Seleziona istituto' }}</option>
                <option v-for="inst in institutions" :key="inst._id" :value="inst._id">
                  {{ inst.name }}
                </option>
              </select>
            </div>
            <div class="form-control">
              <label class="label"><span class="label-text font-semibold">Anno Corso*</span></label>
              <input v-model="form.educationYear" type="number" min="1" max="6" class="input input-bordered" required />
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div class="form-control">
              <label class="label"><span class="label-text font-bold">Password</span></label>
              <input v-model="form.password" type="password" placeholder="Min 12 caratteri" class="input input-bordered focus:ring-primary"
                     :class="{'input-success': isLongEnough, 'input-error': form.password && !isLongEnough}" required />
            </div>
            <div class="form-control">
              <label class="label"><span class="label-text font-bold">Conferma Password</span></label>
              <input v-model="form.confirmPassword" type="password" placeholder="Ripeti password" class="input input-bordered focus:ring-primary"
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
                class="checkbox checkbox-primary"
                :class="{'checkbox-error': privacyError}"
                @change="privacyError = false"
              />
              <span class="label-text" :class="{'text-error font-bold': privacyError}">
                Dichiaro di aver letto l'
                <router-link to="/privacy-policy" target="_blank" class="link link-primary font-bold hover:text-primary-focus">
                  Informativa Privacy
                </router-link>
              </span>
            </label>
            <span v-if="privacyError" class="text-error text-xs mt-1 ml-12">
              È obbligatorio accettare l'informativa per registrarsi.
            </span>
          </div>

          <button type="submit" class="btn btn-primary mt-8 w-full shadow-lg" :disabled="!isLongEnough || !passwordsMatch || isLoadingSubmit">
            <span v-if="isLoadingSubmit" class="loading loading-spinner"></span>
            {{ isLoadingSubmit ? 'Creazione in corso...' : 'Registra Studente' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>