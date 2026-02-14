<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';
import StudentNavbar from '../../components/StudentNavbar.vue';

const applications = ref([]);
const loading = ref(true);
const errorMsg = ref('');

const withdrawModal = ref(null);
const selectedApp = ref(null);
const processingWithdraw = ref(false);

const fetchApplications = async () => {
  loading.value = true;
  try {
    const res = await axios.get('/applications/student');
    applications.value = res.data.data;
  } catch (err) {
    errorMsg.value = "Impossibile caricare le candidature.";
  } finally {
    loading.value = false;
  }
};

const openWithdrawModal = (app) => {
    selectedApp.value = app;
    withdrawModal.value.showModal();
};

const confirmWithdraw = async () => {
    if (!selectedApp.value) return;
    
    processingWithdraw.value = true;
    try {
        await axios.patch(`/applications/offer/${selectedApp.value.offer._id}/withdraw`, {});

        const appIndex = applications.value.findIndex(a => a._id === selectedApp.value._id);
        if (appIndex !== -1) {
            applications.value[appIndex].status = 'withdrawn';
        }

        withdrawModal.value.close();
    } catch (err) {
        alert(err.response?.data?.message || "Errore nel ritiro della candidatura");
    } finally {
        processingWithdraw.value = false;
        selectedApp.value = null;
    }
};
const formatDate = (d) => format(new Date(d), 'dd MMM yyyy HH:mm', { locale: it });

const getStatusBadge = (status) => {
  switch(status) {
    case 'pending': return 'badge-warning';
    case 'reviewed': return 'badge-info';
    case 'accepted': return 'badge-success';
    case 'rejected': return 'badge-error';
    case 'withdrawn': return 'badge-ghost';
    default: return 'badge-neutral';
  }
};

const getStatusLabel = (status) => {
    const map = {
        'pending': 'In Attesa',
        'reviewed': 'Visualizzata',
        'accepted': 'Accettata',
        'rejected': 'Rifiutata',
        'withdrawn': 'Ritirata'
    };
    return map[status] || status;
};

onMounted(fetchApplications);
</script>

<template>
  <div class="min-h-screen bg-base-200 pb-12">
    <StudentNavbar />
    
    <div class="container mx-auto px-4 max-w-5xl">
      <h1 class="text-3xl font-bold mb-6 mt-6">Le mie Candidature</h1>

      <div v-if="loading" class="flex justify-center py-10">
        <span class="loading loading-spinner loading-lg text-primary"></span>
      </div>

      <div v-else-if="applications.length === 0" class="alert alert-info shadow-sm">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="stroke-current shrink-0 w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        <span>Non hai ancora inviato candidature. <router-link to="/dashboard/student" class="link font-bold">Esplora le offerte</router-link>.</span>
      </div>

      <div v-else class="space-y-4">
        <div v-for="app in applications" :key="app._id" class="card bg-base-100 shadow-md border border-base-200 transition-all hover:shadow-lg">
          <div class="card-body flex-row justify-between items-center flex-wrap gap-4 p-5">
            
            <div class="flex-1 min-w-[200px]">
              <div class="flex items-center gap-3 mb-1">
                <h2 class="card-title text-lg font-bold text-gray-800">
                    {{ app.offer?.position || 'Offerta non più disponibile' }}
                </h2>
                <div class="badge font-semibold" :class="getStatusBadge(app.status)">
                    {{ getStatusLabel(app.status) }}
                </div>
              </div>
              
              <p class="text-gray-600 text-sm font-medium flex items-center gap-1">
                🏢 {{ app.offer?.employer?.companyName || 'Azienda sconosciuta' }}
              </p>
              
              <p class="text-xs text-gray-400 mt-2">
                Inviata il: {{ formatDate(app.createdAt) }}
              </p>
            </div>

            <div class="flex items-center gap-2">
              <router-link 
                v-if="app.offer"
                :to="{ name: 'OfferDetail', params: { id: app.offer._id }}"
                class="btn btn-sm btn-ghost"
              >
                Vedi Offerta
              </router-link>
              
              <button 
                v-if="['pending', 'reviewed'].includes(app.status)" 
                @click="openWithdrawModal(app)" 
                class="btn btn-sm btn-outline btn-error hover:btn-error"
              >
                Ritira
              </button>

              <span v-if="app.status === 'withdrawn'" class="text-xs text-gray-400 italic px-2">
                  Archiviata
              </span>
            </div>

          </div>
        </div>
      </div>
    </div>

    <dialog ref="withdrawModal" class="modal modal-bottom sm:modal-middle">
      <div class="modal-box border-t-4 border-error">
        <h3 class="font-bold text-lg text-error flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            Conferma Ritiro
        </h3>
        
        <p class="py-4">
            Sei sicuro di voler ritirare la tua candidatura per 
            <span class="font-bold">{{ selectedApp?.offer?.position }}</span> 
            presso 
            <span class="font-bold">{{ selectedApp?.offer?.employer?.companyName }}</span>?
        </p>
        
        <p class="text-sm text-gray-500 mb-4 bg-base-200 p-3 rounded-lg">
            ⚠ Questa azione è irreversibile. Il datore di lavoro riceverà una notifica del ritiro.
        </p>
        
        <div class="modal-action">
          <form method="dialog">
            <button class="btn btn-ghost" :disabled="processingWithdraw">Annulla</button>
            
            <button 
                @click.prevent="confirmWithdraw" 
                class="btn btn-error text-white ml-2" 
                :disabled="processingWithdraw"
            >
                <span v-if="processingWithdraw" class="loading loading-spinner"></span>
                {{ processingWithdraw ? 'Elaborazione...' : 'Ritira Definitivamente' }}
            </button>
          </form>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop"><button>close</button></form>
    </dialog>

  </div>
</template>