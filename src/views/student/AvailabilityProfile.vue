<script setup>
import { ref, onMounted, computed, onBeforeUnmount } from 'vue';
import axios from 'axios';
import { useAuthStore } from '../../stores/auth';
import { onBeforeRouteLeave } from 'vue-router';
import StudentNavbar from '../../components/StudentNavbar.vue';

const auth = useAuthStore();
const profile = ref(null);
const skillsList = ref([]);
const loading = ref(true);
const isCreating = ref(false);
const isEditing = ref(false);

const isDeleteModalOpen = ref(false);
const confirmPassword = ref('');
const confirmCheckbox = ref(false);
const isDeleting = ref(false);

const openDeleteModal = () => {
  confirmPassword.value = '';
  confirmCheckbox.value = false;
  isDeleteModalOpen.value = true;
};

const form = ref({
  phone: '',
  skills: [],
  experience: [''],
  workHours: 0,
  availability: {
    dataInizio: '',
    dataFine: ''
  }
});

const originalData = ref('');

const isPhoneValid = computed(() => /^(\+39|0039)?3[0-9]{9}$/.test(form.value.phone.replace(/[\s-]/g, '')));

const areDatesValid = computed(() => {
  if (!form.value.availability.dataInizio || !form.value.availability.dataFine) return false;
  return new Date(form.value.availability.dataInizio) < new Date(form.value.availability.dataFine);
});

const hasUnsavedChanges = computed(() => {
  return (isCreating.value || isEditing.value) && originalData.value !== JSON.stringify(form.value);
});

const loadData = async () => {
  try {
    loading.value = true;
    
    const skillsRes = await axios.get('/skills');
    if (skillsRes.data.success) skillsList.value = skillsRes.data.data;

    const profileRes = await axios.get('/availabilityProfile/me');
    if (profileRes.data.success) {
      profile.value = profileRes.data.profile;
    }
  } catch (err) {
    if (err.response?.status === 404) {
      profile.value = null;
    }
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadData();
  window.addEventListener('beforeunload', handleBeforeUnload);
});

onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload);
});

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

const startCreating = () => {
  isCreating.value = true;
  form.value = { phone: '', skills: [], experience: [''], workHours: 0, availability: { dataInizio: '', dataFine: '' }};
  originalData.value = JSON.stringify(form.value);
};

const startEditing = () => {
  form.value = {
    phone: profile.value.phone,
    workHours: profile.value.workHours,
    skills: profile.value.skills.map(s => s._id),
    experience: [...profile.value.experience],
    availability: {
      dataInizio: new Date(profile.value.availability.dataInizio).toISOString().split('T')[0],
      dataFine: new Date(profile.value.availability.dataFine).toISOString().split('T')[0]
    }
  };
  originalData.value = JSON.stringify(form.value);
  isEditing.value = true;
};

const addExperience = () => form.value.experience.push('');
const removeExperience = (index) => form.value.experience.splice(index, 1);

const handleSave = async () => {
  try {
    const url = isEditing.value ? `/availabilityProfile/${profile.value._id}` : '/availabilityProfile/create';
    const method = isEditing.value ? 'put' : 'post';
    
    const res = await axios[method](url, form.value);
    profile.value = res.data.profile;
    isCreating.value = false;
    isEditing.value = false;
    originalData.value = JSON.stringify(form.value);
    alert(isEditing.value ? "Modifiche salvate!" : "Profilo creato!");
    loadData();
  } catch (err) {
    alert(err.response?.data?.errors?.join('\n') || err.response?.data?.message || "Errore nel salvataggio");
  }
};

const handleDeleteProfile = async () => {
  if (!confirmPassword.value || !confirmCheckbox.value) return;

  try {
    isDeleting.value = true;
    
    const res = await axios.delete(`/availabilityProfile/${profile.value._id}`, {
      data: { password: confirmPassword.value }
    });

    if (res.data.success) {
      alert("Profilo eliminato con successo.");
      profile.value = null;
      isDeleteModalOpen.value = false;
    }
  } catch (err) {
    alert(err.response?.data?.message || "Errore durante l'eliminazione. Verifica la password.");
  } finally {
    isDeleting.value = false;
  }
};
</script>

<template>

  <StudentNavbar />

  <div class="p-6 max-w-4xl mx-auto min-h-screen">
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-3xl font-bold">Gestione Profilo Disponibilità</h1>
      <router-link to="/dashboard/student" class="btn btn-ghost btn-sm">← Torna Dashboard</router-link>
    </div>

    <div v-if="loading" class="flex flex-col items-center py-20">
      <span class="loading loading-ring loading-lg text-primary"></span>
      <p class="mt-4 text-gray-500">Recupero informazioni profilo...</p>
    </div>

    <div v-else-if="!profile && !isCreating" class="hero bg-base-200 rounded-box p-10">
      <div class="hero-content text-center">
        <div class="max-w-md">
          <h2 class="text-2xl font-bold">Inizia a farti notare!</h2>
          <p class="py-6 text-gray-600">Non hai ancora un profilo di disponibilità. Crealo ora per permettere ai datori di lavoro di trovarti.</p>
          <button @click="startCreating" class="btn btn-primary">Crea Profilo di Disponibilità</button>
        </div>
      </div>
    </div>

    <div v-else-if="isCreating || isEditing" class="card bg-base-100 shadow-xl border border-base-300">
      <div class="card-body">
        <div class="flex justify-between items-center">
          <h2 class="card-title text-xl">
            {{ isEditing ? 'Modifica Profilo' : 'Nuovo Profilo' }}
          </h2>
          <div v-if="hasUnsavedChanges" class="badge badge-warning gap-2">Modifiche non salvate</div>
        </div>
        
        <div class="divider"></div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="form-control">
            <label class="label"><span class="label-text font-semibold">Telefono (Formato Italiano) <span class="text-error">*</span></span></label>
            <input v-model="form.phone" type="text" placeholder="+39 340 1234567" class="input input-bordered w-full" :class="{'input-error': form.phone && !isPhoneValid}" />
          </div>
          <div class="form-control">
            <label class="label"><span class="label-text font-semibold">Ore settimanali preferite</span></label>
            <input v-model="form.workHours" type="number" min="0" max="40" class="input input-bordered w-full" />
          </div>
        </div>

        <div class="form-control mt-4">
          <label class="label"><span class="label-text font-semibold">Le tue Skill <span class="text-error">*</span></span></label>
          <select v-model="form.skills" multiple class="select select-bordered h-40 focus:ring-2">
            <option v-for="skill in skillsList" :key="skill._id" :value="skill._id">{{ skill.name }}</option>
          </select>
          <label class="label"><span class="label-text-alt text-gray-500">Tieni premuto Ctrl (o Cmd) per selezionare più competenze.</span></label>
        </div>

        <div class="form-control mt-4">
          <label class="label"><span class="label-text font-semibold">Esperienze Precedenti</span></label>
          <div v-for="(exp, index) in form.experience" :key="index" class="flex gap-2 mb-2">
            <input v-model="form.experience[index]" type="text" class="input input-bordered flex-1" placeholder="Es: Cameriere stagionale, Tutor..." />
            <button @click="removeExperience(index)" class="btn btn-square btn-outline btn-error btn-sm">✕</button>
          </div>
          <button @click="addExperience" type="button" class="btn btn-ghost btn-xs w-fit text-primary">+ Aggiungi campo esperienza</button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          <div class="form-control">
            <label class="label"><span class="label-text font-semibold">Disponibile dal <span class="text-error">*</span></span></label>
            <input v-model="form.availability.dataInizio" type="date" class="input input-bordered" />
          </div>
          <div class="form-control">
            <label class="label"><span class="label-text font-semibold">Disponibile fino al <span class="text-error">*</span></span></label>
            <input v-model="form.availability.dataFine" type="date" class="input input-bordered" :class="{'input-error': form.availability.dataFine && !areDatesValid}" />
          </div>
        </div>

        <div class="card-actions justify-end mt-10 gap-2">
          <button @click="isCreating = false; isEditing = false" class="btn btn-ghost">Annulla</button>
          <button @click="handleSave" class="btn btn-primary px-10" :disabled="!isPhoneValid || !areDatesValid || form.skills.length === 0">
            {{ isEditing ? 'Aggiorna Profilo' : 'Pubblica Profilo' }}
          </button>
        </div>
      </div>
    </div>

    <div v-else class="card bg-base-100 border-2 border-primary/20 shadow-xl overflow-hidden">
      <div class="bg-primary p-4 flex justify-between items-center text-primary-content">
        <h2 class="text-xl font-bold flex items-center gap-2">
          <!-- <span class="text-2xl">✨</span> --> Il tuo Profilo Pubblico
        </h2>
        <div class="badge badge-secondary font-bold px-4 py-3">ATTIVO</div>
      </div>
      
      <div class="card-body">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="stats stats-vertical shadow bg-base-200/50">
            <div class="stat">
              <div class="stat-title">Telefono</div>
              <div class="stat-value text-lg">{{ profile.phone }}</div>
            </div>
            <div class="stat">
              <div class="stat-title">Ore/Settimana</div>
              <div class="stat-value text-lg">{{ profile.workHours }}h</div>
            </div>
          </div>

          <div class="md:col-span-2 space-y-4">
            <div>
              <h3 class="font-bold text-gray-500 uppercase text-xs tracking-widest">Periodo Disponibilità</h3>
              <p class="text-lg font-semibold">
                {{ new Date(profile.availability.dataInizio).toLocaleDateString('it-IT') }} 
                <span class="text-primary mx-2">→</span> 
                {{ new Date(profile.availability.dataFine).toLocaleDateString('it-IT') }}
              </p>
            </div>

            <div>
              <h3 class="font-bold text-gray-500 uppercase text-xs tracking-widest mb-2">Competenze</h3>
              <div class="flex flex-wrap gap-2">
                <span v-for="skill in profile.skills" :key="skill._id" class="badge badge-primary badge-outline font-medium">
                  {{ skill.name }}
                </span>
              </div>
            </div>

            <div v-if="profile.experience?.length && profile.experience[0]">
              <h3 class="font-bold text-gray-500 uppercase text-xs tracking-widest mb-2">Esperienze</h3>
              <ul class="list-disc list-inside space-y-1">
                <li v-for="exp in profile.experience" :key="exp" class="text-gray-700">{{ exp }}</li>
              </ul>
            </div>
          </div>
        </div>

        <div class="card-actions justify-end mt-10 border-t pt-6 gap-2">
          <button @click="openDeleteModal" class="btn btn-outline btn-error btn-sm">Elimina Profilo</button>
          <button @click="startEditing" class="btn btn-primary btn-sm px-6">Modifica Profilo</button>
        </div>
      </div>
    </div>
  </div>

  <dialog :class="{'modal modal-open': isDeleteModalOpen}" class="modal">
    <div class="modal-box border-2 border-error">
      <h3 class="font-bold text-lg text-error flex items-center gap-2">
        ⚠️ Attenzione: Azione Irreversibile
      </h3>
      <p class="py-4">
        Sei sicuro di voler eliminare il tuo profilo? I datori di lavoro non potranno più trovarti e tutti i dati relativi alla tua disponibilità verranno rimossi.
      </p>

      <div class="form-control w-full">
        <label class="label">
          <span class="label-text">Inserisci la tua password per confermare</span>
        </label>
        <input v-model="confirmPassword" type="password" placeholder="Password corrente" class="input input-bordered w-full" />
      </div>

      <div class="form-control mt-4">
        <label class="label cursor-pointer justify-start gap-3">
          <input v-model="confirmCheckbox" type="checkbox" class="checkbox checkbox-error" />
          <span class="label-text">Confermo di voler eliminare definitivamente il profilo</span>
        </label>
      </div>

      <div class="modal-action">
        <button @click="isDeleteModalOpen = false" class="btn btn-ghost" :disabled="isDeleting">Annulla</button>
        <button @click="handleDeleteProfile" 
                class="btn btn-error" 
                :disabled="!confirmPassword || !confirmCheckbox || isDeleting">
          <span v-if="isDeleting" class="loading loading-spinner"></span>
          Elimina Definitivamente
        </button>
      </div>
    </div>
    <form method="dialog" class="modal-backdrop">
      <button @click="isDeleteModalOpen = false">close</button>
    </form>
  </dialog>
</template>