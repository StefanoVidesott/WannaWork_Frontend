<script setup>
import { ref, onMounted, computed, onBeforeUnmount } from 'vue';
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router';
import axios from 'axios';
import EmployerNavbar from '../../components/EmployerNavbar.vue';

const route = useRoute();
const router = useRouter();
const loadingData = ref(true);
const saving = ref(false);
const showPreview = ref(false);
const skillsList = ref([]);

const form = ref({
  position: '',
  description: '',
  desiredSkills: [],
  workHours: '',
  salary: '',
  contractType: '',
  workLocation: '',
  contactMethod: '',
  contractDuration: ''
});

const originalData = ref('');

onMounted(async () => {
  try {
    const skillsRes = await axios.get('/skills');
    if (skillsRes.data.success) {
      skillsList.value = skillsRes.data.data;
    }

    const res = await axios.get(`/offers/${route.params.id}`);
    const offerData = res.data.data;

    form.value = {
      position: offerData.position,
      description: offerData.description,
      desiredSkills: offerData.desiredSkills.map(s => (typeof s === 'object' ? s._id : s)),
      workHours: offerData.workHours,
      salary: offerData.salary,
      contractType: offerData.contractType,
      workLocation: offerData.workLocation,
      contactMethod: offerData.contactMethod,
      contractDuration: offerData.contractDuration || ''
    };
    
    originalData.value = JSON.stringify(form.value);

  } catch (err) {
    console.error(err);
    alert("Impossibile caricare l'offerta");
    router.push('/dashboard/employer');
  } finally {
    loadingData.value = false;
  }
});

const isTitleValid = computed(() => form.value.position.length >= 10 && form.value.position.length <= 100);
const isDescriptionValid = computed(() => form.value.description.length >= 50 && form.value.description.length <= 2000);

const hasUnsavedChanges = computed(() => {
  return originalData.value !== JSON.stringify(form.value);
});

const isFormValid = computed(() => {
  return isTitleValid.value && 
         isDescriptionValid.value && 
         form.value.workHours && 
         form.value.workLocation &&
         form.value.contactMethod;
});

const selectedSkillNames = computed(() => {
  return skillsList.value
    .filter(skill => form.value.desiredSkills.includes(skill._id))
    .map(skill => skill.name);
});

// --- NAVIGAZIONE GUARD ---
onBeforeRouteLeave((to, from, next) => {
  if (hasUnsavedChanges.value) {
    if (confirm("Hai modifiche non salvate. Vuoi uscire?")) next();
    else next(false);
  } else next();
});

const handleBeforeUnload = (e) => {
  if (hasUnsavedChanges.value) {
    e.preventDefault();
    e.returnValue = '';
  }
};
onMounted(() => window.addEventListener('beforeunload', handleBeforeUnload));
onBeforeUnmount(() => window.removeEventListener('beforeunload', handleBeforeUnload));

const handleUpdate = async () => {
  if (!isFormValid.value || !hasUnsavedChanges.value) return;
  
  saving.value = true;
  try {
    await axios.put(`/offers/${route.params.id}`, form.value);
    
    originalData.value = JSON.stringify(form.value);
    
    alert("Modifiche salvate con successo!");
    router.push('/dashboard/employer');
  } catch (err) {
    const msg = err.response?.data?.message || "Errore durante il salvataggio.";
    alert(msg);
  } finally {
    saving.value = false;
  }
};
</script>

<template>
  <EmployerNavbar />

  <div class="p-6 max-w-5xl mx-auto min-h-screen">
    <div v-if="loadingData" class="flex flex-col items-center py-20">
      <span class="loading loading-ring loading-lg text-primary"></span>
      <p class="mt-4 text-gray-500">Caricamento offerta...</p>
    </div>
    
    <div v-else>
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center gap-4">
          <h1 class="text-3xl font-bold text-secondary">Modifica Offerta</h1>
          <div v-if="hasUnsavedChanges" class="badge badge-warning animate-pulse">Modifiche non salvate</div>
        </div>
        <router-link to="/dashboard/employer" class="btn btn-ghost btn-sm">Indietro</router-link>
      </div>

      <div class="alert alert-info shadow-sm mb-8">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="stroke-current shrink-0 w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        <span>Stai modificando: <strong>{{ form.position }}</strong></span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2 space-y-6">
          <div class="card bg-base-100 shadow-xl border border-base-200">
            <div class="card-body gap-6">
              
              <div class="form-control w-full">
                <label class="label font-bold text-gray-700">Titolo Posizione <span class="text-error">*</span></label>
                <input v-model="form.position" type="text" class="input input-bordered" :class="{'input-error': !isTitleValid}" />
              </div>

              <div class="form-control w-full">
                <label class="label font-bold text-gray-700">Descrizione Ruolo <span class="text-error">*</span></label>
                <textarea v-model="form.description" class="textarea textarea-bordered h-48" :class="{'textarea-error': !isDescriptionValid}"></textarea>
              </div>

               <div class="form-control mt-2">
                <label class="label font-bold">Luogo di Lavoro <span class="text-error">*</span></label>
                <input v-model="form.workLocation" type="text" class="input input-bordered" />
              </div>

              <div class="divider">Competenze</div>

              <div class="form-control">
                <label class="label font-bold text-gray-700">Competenze Richieste</label>
                <select v-model="form.desiredSkills" multiple class="select select-bordered h-40 focus:ring-2">
                  <option v-for="skill in skillsList" :key="skill._id" :value="skill._id">
                    {{ skill.name }}
                  </option>
                </select>
                <label class="label"><span class="label-text-alt">Ctrl/Cmd + Click per selezione multipla</span></label>
              </div>

              <div class="divider">Condizioni</div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="form-control">
                  <label class="label font-bold text-gray-700">Orario <span class="text-error">*</span></label>
                  <input v-model="form.workHours" type="text" class="input input-bordered" />
                </div>
                <div class="form-control">
                  <label class="label font-bold text-gray-700">Retribuzione</label>
                  <input v-model="form.salary" type="text" class="input input-bordered" />
                </div>
                <div class="form-control">
                  <label class="label font-bold text-gray-700">Tipo Contratto</label>
                  <select v-model="form.contractType" class="select select-bordered">
                    <option value="determinato">Determinato</option>
                    <option value="indeterminato">Indeterminato</option>
                    <option value="stage">Stage</option>
                    <option value="altro">Altro</option>
                  </select>
                </div>
                 <div class="form-control">
                  <label class="label font-bold text-gray-700">Durata</label>
                  <input v-model="form.contractDuration" type="text" class="input input-bordered" />
                </div>
                <div class="form-control md:col-span-2">
                  <label class="label font-bold text-gray-700">Contatto <span class="text-error">*</span></label>
                  <input v-model="form.contactMethod" type="text" class="input input-bordered" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="space-y-4">
          <div class="card bg-base-100 shadow-lg p-6 sticky top-6 border border-base-200">
            <h3 class="font-bold text-lg mb-4">Azioni</h3>
            <div class="flex flex-col gap-3">
              <button @click="showPreview = true" class="btn btn-outline w-full">Anteprima Modifiche</button>
              
              <button @click="handleUpdate" class="btn btn-primary w-full" :disabled="!hasUnsavedChanges || !isFormValid || saving">
                <span v-if="saving" class="loading loading-spinner"></span>
                Salva Modifiche
              </button>
              
              <router-link to="/dashboard/employer" class="btn btn-ghost w-full">Annulla</router-link>
            </div>
             <div class="mt-4 text-xs text-gray-500 text-center" v-if="hasUnsavedChanges">
              Hai modifiche non salvate.
            </div>
          </div>
        </div>
      </div>
    </div>

    <dialog :class="{'modal modal-open': showPreview}" class="modal">
      <div class="modal-box max-w-3xl">
        <h3 class="font-bold text-2xl mb-4 border-b pb-2">Anteprima Modifiche</h3>
        
        <div class="py-4">
          <div class="badge badge-warning mb-2">In Modifica</div>
          <h1 class="text-3xl font-extrabold text-primary break-words">{{ form.position || 'Titolo non inserito' }}</h1>
          <p class="text-gray-500 mt-1 flex items-center gap-1">📍 {{ form.workLocation }}</p>
          
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 my-6 bg-base-200 p-4 rounded-lg">
            <div><p class="text-xs uppercase opacity-60 font-bold">Orario</p><p class="font-semibold">{{ form.workHours }}</p></div>
            <div><p class="text-xs uppercase opacity-60 font-bold">Paga</p><p class="font-semibold">{{ form.salary || 'N/D' }}</p></div>
            <div><p class="text-xs uppercase opacity-60 font-bold">Contratto</p><p class="font-semibold capitalize">{{ form.contractType }}</p></div>
            <div><p class="text-xs uppercase opacity-60 font-bold">Contatto</p><p class="font-semibold truncate">{{ form.contactMethod }}</p></div>
          </div>

          <div class="prose max-w-none">
            <h4 class="text-lg font-bold mb-1 text-secondary">Descrizione</h4>
            <p class="whitespace-pre-line text-gray-700 leading-relaxed">{{ form.description }}</p>
          </div>

          <div class="mt-6" v-if="selectedSkillNames.length > 0">
            <h4 class="text-lg font-bold mb-2 text-secondary">Competenze Richieste:</h4>
            <div class="flex flex-wrap gap-2">
              <span v-for="skillName in selectedSkillNames" :key="skillName" class="badge badge-primary badge-lg">
                {{ skillName }}
              </span>
            </div>
          </div>
        </div>

        <div class="modal-action border-t pt-4">
          <button @click="showPreview = false" class="btn">Torna alla modifica</button>
          
          <button @click="handleUpdate" class="btn btn-primary px-8" :disabled="!isFormValid || saving || !hasUnsavedChanges">
             <span v-if="saving" class="loading loading-spinner"></span>
             Salva Modifiche
          </button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop"><button @click="showPreview = false">close</button></form>
    </dialog>

  </div>
</template>