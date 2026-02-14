<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';
import EmployerNavbar from '../../components/EmployerNavbar.vue';

const route = useRoute();
const router = useRouter();

const profile = ref(null);
const loading = ref(true);
const errorMsg = ref('');
const countdown = ref(0);

const fetchProfile = async () => {
  const profileId = route.params.id;
  try {
    const res = await axios.get(`/availabilityProfile/${profileId}`);
    profile.value = res.data.profile;
  } catch (err) {
    if (err.response?.status === 404) {
      handleNotFound();
    } else {
      errorMsg.value = "Errore durante il caricamento del profilo.";
    }
  } finally {
    loading.value = false;
  }
};

const handleNotFound = () => {
  errorMsg.value = "Profilo non più disponibile o rimosso dallo studente.";
  countdown.value = 3;
  
  const interval = setInterval(() => {
    countdown.value--;
    if (countdown.value <= 0) {
      clearInterval(interval);
      router.back();
    }
  }, 5000);
};

const saveCandidate = () => {
  alert('Funzionalità in arrivo: Salvataggio candidato tra i preferiti.');
};

const avatarUrl = computed(() => {
  if (!profile.value?.student) return '';
  const fullName = `${profile.value.student.name} ${profile.value.student.surname}`;
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=random&color=fff&bold=true&size=128`;
});

onMounted(fetchProfile);
</script>

<template>
  <div class="min-h-screen bg-base-200 pb-12">
    <EmployerNavbar />

    <div class="container mx-auto px-4 max-w-5xl mt-8">
      
      <div class="mb-6">
        <button @click="router.back()" class="btn btn-ghost btn-sm px-0">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Torna ai candidati
        </button>
      </div>

      <div v-if="loading" class="flex justify-center py-20">
        <span class="loading loading-ring loading-lg text-primary"></span>
      </div>

      <div v-else-if="errorMsg" class="alert alert-error shadow-xl flex flex-col items-center py-10 rounded-xl">
        <div class="text-5xl mb-4">⚠️</div>
        <h3 class="text-2xl font-bold">{{ errorMsg }}</h3>
        <p v-if="countdown > 0" class="mt-2 text-lg font-medium">Reindirizzamento in {{ countdown }} secondi...</p>
      </div>

      <div v-else-if="profile" class="card bg-base-100 shadow-xl border border-base-200 overflow-hidden">
        
        <div class="bg-gradient-to-r from-primary to-secondary p-8 text-primary-content flex flex-col md:flex-row items-center md:items-start gap-6 relative">
          
          <div class="avatar shadow-2xl rounded-full border-4 border-base-100">
            <div class="w-32 rounded-full bg-white">
              <img :src="avatarUrl" alt="Avatar Studente" />
            </div>
          </div>
          
          <div class="flex-1 text-center md:text-left mt-2">
            <h1 class="text-4xl font-extrabold mb-1">{{ profile.student.name }} {{ profile.student.surname }}</h1>
            <p class="text-primary-content/80 text-lg flex items-center justify-center md:justify-start gap-2 mb-1">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg>
              {{ profile.student.email }}
            </p>
            <p v-if="profile.phone" class="text-primary-content/80 text-lg flex items-center justify-center md:justify-start gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>
              {{ profile.phone }}
            </p>
          </div>

          <div class="absolute top-4 right-4 md:static">
            <button @click="saveCandidate" class="btn btn-base-100 text-primary hover:bg-base-200 border-none shadow-md gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
              Salva
            </button>
          </div>
        </div>

        <div class="card-body p-8">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-10">
            
            <div class="space-y-8">
              <section>
                <h2 class="text-2xl font-bold flex items-center gap-2 mb-4 text-base-content border-b pb-2">
                  💼 Esperienze Pregresse
                </h2>
                <ul v-if="profile.experience && profile.experience.length > 0 && profile.experience[0] !== ''" class="steps steps-vertical shadow bg-base-200/40 w-full p-4 rounded-xl border border-base-300">
                  <li v-for="(exp, index) in profile.experience" :key="index" class="step step-primary text-left">
                    <span class="font-medium text-lg">{{ exp }}</span>
                  </li>
                </ul>
                <div v-else class="text-gray-500 italic p-4 bg-base-200/30 rounded-xl">
                  Nessuna esperienza pregressa inserita.
                </div>
              </section>

              <section>
                <h2 class="text-xl font-bold mb-3 text-base-content">Competenze</h2>
                <div class="flex flex-wrap gap-2">
                  <span v-if="profile.skills?.length === 0" class="text-gray-400 italic">Nessuna competenza indicata.</span>
                  <span v-for="skill in profile.skills" :key="skill._id" class="badge badge-lg badge-outline badge-secondary font-medium p-3">
                    {{ skill.name }}
                  </span>
                </div>
              </section>
            </div>

            <div class="space-y-8">
              <section>
                <h2 class="text-2xl font-bold flex items-center gap-2 mb-4 text-base-content border-b pb-2">
                  ⏱️ Disponibilità
                </h2>
                
                <div class="stats shadow w-full border border-base-300 bg-primary/5 text-primary-content">
                  <div class="stat">
                    <div class="stat-figure text-primary">
                      <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <div class="stat-title text-base-content/70 font-semibold">Disponibilità Settimanale</div>
                    <div class="stat-value text-primary">{{ profile.workHours }} <span class="text-2xl">ore/sett</span></div>
                  </div>
                </div>
              </section>

              <section>
                <h2 class="text-xl font-bold mb-3 text-base-content">Periodo di Lavoro</h2>
                <div class="flex items-center gap-4 bg-base-200 p-5 rounded-xl border border-base-300">
                  <div class="flex flex-col items-center">
                    <span class="text-xs font-bold uppercase text-gray-500 mb-1">Dal</span>
                    <span class="badge badge-lg badge-primary">{{ new Date(profile.availability.dataInizio).toLocaleDateString('it-IT') }}</span>
                  </div>
                  <div class="text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                  </div>
                  <div class="flex flex-col items-center">
                    <span class="text-xs font-bold uppercase text-gray-500 mb-1">Al</span>
                    <span class="badge badge-lg badge-primary">{{ new Date(profile.availability.dataFine).toLocaleDateString('it-IT') }}</span>
                  </div>
                </div>
              </section>
            </div>

          </div>
        </div>
      </div>
      
    </div>
  </div>
</template>