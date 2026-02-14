<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import EmployerNavbar from '../../components/EmployerNavbar.vue';

const router = useRouter();
const loading = ref(false);
const showPreview = ref(false);
const skillsList = ref([]);

const form = ref({
  position: '',
  description: '',
  desiredSkills: [],
  workHours: '',
  salary: '',
  contractType: 'determinato',
  contractDuration: '',
  workLocation: '',
  contactMethod: ''
});

const loadSkills = async () => {
  try {
    const res = await axios.get('/skills');
    if (res.data.success) {
      skillsList.value = res.data.data;
    }
  } catch (err) {
    console.error("Errore caricamento skills", err);
  }
};

onMounted(() => {
  loadSkills();
});

const isTitleValid = computed(() => form.value.position.length >= 10 && form.value.position.length <= 100);
const isDescriptionValid = computed(() => form.value.description.length >= 50 && form.value.description.length <= 2000);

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

const handlePublish = async () => {
  if (!isFormValid.value) return;
  
  loading.value = true;
  try {
    const res = await axios.post('/offers/create', form.value);
    
    alert("Offerta pubblicata con successo!");
    router.push('/dashboard/employer');
  } catch (err) {
    alert(err.response?.data?.message || err.response?.data?.errors?.join('\n') || "Errore nella pubblicazione");
  } finally {
    loading.value = false;
  }
};
</script>

<template>

  <EmployerNavbar />

  <div class="p-6 max-w-5xl mx-auto min-h-screen">
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-3xl font-bold">Pubblica Nuova Offerta</h1>
      <router-link to="/dashboard/employer" class="btn btn-ghost btn-sm">Annulla</router-link>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      <div class="lg:col-span-2 space-y-6">
        
        <div class="card bg-base-100 shadow-md border border-base-200">
          <div class="card-body">
            <h2 class="card-title text-secondary">1. Informazioni Base</h2>
            
            <div class="form-control w-full">
              <label class="label font-bold">Titolo Posizione <span class="text-error">*</span></label>
              <input v-model="form.position" type="text" placeholder="Es. Cameriere per weekend" class="input input-bordered" 
                     :class="{'input-error': form.position && !isTitleValid}" />
              <label class="label-text-alt text-right">{{ form.position.length }}/100</label>
            </div>

            <div class="form-control w-full">
              <label class="label font-bold">Descrizione Ruolo <span class="text-error">*</span></label>
              <textarea v-model="form.description" class="textarea textarea-bordered h-32" 
                        placeholder="Descrivi i compiti e l'ambiente di lavoro..."
                        :class="{'textarea-error': form.description && !isDescriptionValid}"></textarea>
              <label class="label-text-alt text-right">{{ form.description.length }}/2000</label>
            </div>

             <div class="form-control mt-2">
              <label class="label font-bold">Luogo di Lavoro <span class="text-error">*</span></label>
              <input v-model="form.workLocation" type="text" placeholder="Es. Trento Centro, Via Roma 1" class="input input-bordered" />
            </div>
          </div>
        </div>

        <div class="card bg-base-100 shadow-md border border-base-200">
          <div class="card-body">
            <h2 class="card-title text-secondary">2. Competenze Richieste</h2>
            <p class="text-sm text-gray-500 mb-2">Seleziona le competenze che il candidato ideale dovrebbe possedere.</p>
            
            <div class="form-control">
              <label class="label font-bold">Skills</label>
              <select v-model="form.desiredSkills" multiple class="select select-bordered h-40 focus:ring-2">
                <option v-for="skill in skillsList" :key="skill._id" :value="skill._id">
                  {{ skill.name }}
                </option>
              </select>
              <label class="label"><span class="label-text-alt">Tieni premuto Ctrl (Windows) o Cmd (Mac) per selezionare più opzioni.</span></label>
            </div>
          </div>
        </div>

        <div class="card bg-base-100 shadow-md border border-base-200">
          <div class="card-body">
            <h2 class="card-title text-secondary">3. Condizioni e Contatti</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <div class="form-control">
                <label class="label font-bold">Orario <span class="text-error">*</span></label>
                <input v-model="form.workHours" type="text" placeholder="Es. 15-20 ore/sett" class="input input-bordered" />
              </div>
              
              <div class="form-control">
                <label class="label font-bold">Retribuzione</label>
                <input v-model="form.salary" type="text" placeholder="Es. 10€/ora o 800€ mensili" class="input input-bordered" />
              </div>
              
              <div class="form-control">
                <label class="label font-bold">Tipo Contratto</label>
                <select v-model="form.contractType" class="select select-bordered">
                  <option value="determinato">Determinato</option>
                  <option value="indeterminato">Indeterminato</option>
                  <option value="stage">Stage</option>
                  <option value="altro">Altro</option>
                </select>
              </div>

               <div class="form-control">
                <label class="label font-bold">Durata (Opzionale)</label>
                <input v-model="form.contractDuration" type="text" placeholder="Es. 3 mesi" class="input input-bordered" />
              </div>
              
              <div class="form-control md:col-span-2">
                <label class="label font-bold">Modalità Contatto <span class="text-error">*</span></label>
                <input v-model="form.contactMethod" type="text" placeholder="Email o Telefono per ricevere candidature" class="input input-bordered" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="space-y-4">
        <div class="card bg-secondary text-secondary-content shadow-lg p-6 sticky top-6">
          <h3 class="font-bold text-lg mb-4">Pronto per pubblicare?</h3>
          <ul class="text-sm space-y-2 mb-6">
            <li :class="isTitleValid ? 'text-success-content font-bold' : 'opacity-60'">
              {{ isTitleValid ? '✓' : '○' }} Titolo (min 10 car.)
            </li>
            <li :class="isDescriptionValid ? 'text-success-content font-bold' : 'opacity-60'">
               {{ isDescriptionValid ? '✓' : '○' }} Descrizione (min 50 car.)
            </li>
            <li :class="form.workLocation ? 'text-success-content font-bold' : 'opacity-60'">
               {{ form.workLocation ? '✓' : '○' }} Luogo indicato
            </li>
             <li :class="form.workHours ? 'text-success-content font-bold' : 'opacity-60'">
               {{ form.workHours ? '✓' : '○' }} Orario indicato
            </li>
          </ul>
          
          <div class="flex flex-col gap-2">
            <button @click="showPreview = true" class="btn btn-outline btn-white w-full">Anteprima</button>
            <button @click="handlePublish" class="btn btn-primary w-full shadow-lg" :disabled="!isFormValid || loading">
              <span v-if="loading" class="loading loading-spinner"></span>
              {{ loading ? 'Pubblicazione...' : 'Pubblica Ora' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <dialog :class="{'modal modal-open': showPreview}" class="modal">
      <div class="modal-box max-w-3xl">
        <h3 class="font-bold text-2xl mb-4 border-b pb-2">Anteprima Offerta</h3>
        
        <div class="py-4">
          <div class="badge badge-outline mb-2">Nuova Offerta</div>
          <h1 class="text-3xl font-extrabold text-primary break-words">{{ form.position || 'Titolo non inserito' }}</h1>
          <p class="text-gray-500 mt-1 flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            {{ form.workLocation }}
          </p>
          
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
          <button @click="handlePublish" class="btn btn-primary px-8" :disabled="!isFormValid || loading">
             <span v-if="loading" class="loading loading-spinner"></span>
             Conferma e Pubblica
          </button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop"><button @click="showPreview = false">close</button></form>
    </dialog>
  </div>
</template>
