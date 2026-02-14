<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';
import EmployerNavbar from '../../components/EmployerNavbar.vue';

const route = useRoute();
const router = useRouter();

const candidates = ref([]);
const offerDetails = ref(null);
const loading = ref(true);
const errorMsg = ref('');

const fetchCandidates = async () => {
  const offerId = route.params.id;
  try {
    const response = await axios.get(`/offers/${offerId}/candidates`);
    candidates.value = response.data.data;
    offerDetails.value = response.data.offer; 
  } catch (err) {
    console.error("Errore recupero candidati:", err);
    errorMsg.value = err.response?.data?.message || "Impossibile caricare la lista dei candidati.";
  } finally {
    loading.value = false;
  }
};

const getAvatarUrl = (name, surname) => {
  const fullName = `${name} ${surname}`;
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=random&color=fff&bold=true`;
};

onMounted(fetchCandidates);
</script>

<template>
  <div class="min-h-screen bg-base-200 pb-12">
    <EmployerNavbar />

    <div class="container mx-auto px-4 max-w-5xl mt-8">
      
      <div class="mb-8">
        <button @click="router.push('/dashboard/employer')" class="btn btn-ghost btn-sm mb-4 px-0">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Torna alle offerte
        </button>
        <h1 class="text-3xl font-bold text-base-content">
          Candidati per: <span class="text-primary">{{ offerDetails?.position || 'Caricamento...' }}</span>
        </h1>
        <p class="text-gray-500 mt-2">Visualizza e valuta i profili degli studenti che si sono candidati.</p>
      </div>

      <div v-if="errorMsg" class="alert alert-error shadow-lg mb-6">
        <span>{{ errorMsg }}</span>
      </div>

      <div v-if="loading" class="flex justify-center py-12">
        <span class="loading loading-spinner loading-lg text-primary"></span>
      </div>

      <div v-else-if="candidates.length === 0" class="alert bg-base-100 shadow-xl py-12 flex flex-col items-center text-center border border-base-300 rounded-xl">
        <div class="text-6xl mb-4">🔍</div>
        <h3 class="font-bold text-xl mb-2">Nessun candidato trovato</h3>
        <p class="text-base text-gray-500 max-w-md">Non ci sono candidati per questa offerta al momento. Torna a controllare più tardi.</p>
      </div>

      <div v-else class="bg-base-100 rounded-xl shadow-xl overflow-hidden border border-base-200">
        <div class="overflow-x-auto">
          <table class="table w-full">
            <thead class="bg-base-200 text-base-content">
              <tr>
                <th>Studente</th>
                <th>Data Candidatura</th>
                <th>Competenze Principali</th>
                <th class="text-right">Azioni</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="candidate in candidates" :key="candidate._id" class="hover transition-colors">
                
                <td>
                  <div class="flex items-center gap-4">
                    
                    <div class="avatar transition-transform hover:scale-105 cursor-pointer" @click="router.push(`/dashboard/employer/profile/${candidate.profileId}`)">
                      <div class="w-10 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2">
                        <img :src="getAvatarUrl(candidate.studentName, candidate.studentSurname)" :alt="`Avatar di ${candidate.studentName}`" />
                      </div>
                    </div>

                    <div>
                      <div class="font-bold">{{ candidate.studentName }} {{ candidate.studentSurname }}</div>
                    </div>
                  </div>
                </td>

                <td>
                  <div class="font-mono text-sm">
                    {{ new Date(candidate.applicationDate).toLocaleDateString('it-IT', { day: '2-digit', month: 'short', year: 'numeric' }) }}
                  </div>
                </td>

                <td>
                  <div class="flex flex-wrap gap-1">
                    <span v-if="candidate.skills.length === 0" class="text-gray-400 text-xs italic">Nessuna indicata</span>
                    <span 
                      v-for="(skill, index) in candidate.skills.slice(0, 3)" 
                      :key="index" 
                      class="badge badge-sm badge-outline badge-secondary"
                    >
                      {{ skill.name }}
                    </span>
                    <span v-if="candidate.skills.length > 3" class="badge badge-sm badge-ghost">
                      +{{ candidate.skills.length - 3 }}
                    </span>
                  </div>
                </td>

                <td class="text-right">
                  <router-link 
                    :to="`/dashboard/candidate/${candidate.profileId}`" 
                    class="btn btn-sm btn-primary"
                  >
                    Vedi Profilo
                  </router-link>
                </td>

              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  </div>
</template>