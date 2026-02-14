<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import EmployerNavbar from '../../components/EmployerNavbar.vue';

const offers = ref([]);
const loading = ref(true);

const isDeleteModalOpen = ref(false);
const offerToDelete = ref(null);
const deleteReason = ref('');
const otherReason = ref('');
const isDeleting = ref(false);

const fetchMyOffers = async () => {
  try {
    const res = await axios.get('/offers/my-offers');
    offers.value = res.data.data;
  } catch (err) {
    console.error("Errore caricamento offerte", err);
  } finally {
    loading.value = false;
  }
};

const getStatusBadge = (status) => {
  if (status === 'published') return 'badge-success';
  if (status === 'expired') return 'badge-ghost';
  return 'badge-warning';
};

const openDeleteModal = (offer) => {
  offerToDelete.value = offer;
  deleteReason.value = '';
  otherReason.value = '';
  isDeleteModalOpen.value = true;
};

const confirmDelete = async () => {
  if (!deleteReason.value) return;
  
  isDeleting.value = true;
  try {
    await axios.delete(`/offers/${offerToDelete.value._id}`, {
      data: { 
        reason: deleteReason.value,
        otherReason: deleteReason.value === 'Altro' ? otherReason.value : null
      }
    });
    
    offers.value = offers.value.filter(o => o._id !== offerToDelete.value._id);
    isDeleteModalOpen.value = false;
  } catch (err) {
    alert("Errore durante l'eliminazione: " + (err.response?.data?.message || err.message));
  } finally {
    isDeleting.value = false;
  }
};

onMounted(fetchMyOffers);
</script>

<template>
  <div class="min-h-screen bg-base-200 pb-12">
    
    <EmployerNavbar />

    <div class="container mx-auto px-4 max-w-6xl mt-8">
      
      <div class="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 class="text-3xl font-bold text-base-content">Dashboard Aziendale</h1>
          <p class="text-gray-500 mt-1">Gestisci le tue offerte e visualizza le candidature.</p>
        </div>
        <router-link to="/dashboard/employer/offers/create" class="btn btn-secondary shadow-lg">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
          Nuova Offerta
        </router-link>
      </div>

      <div v-if="loading" class="flex justify-center py-12">
        <span class="loading loading-spinner loading-lg text-secondary"></span>
      </div>

      <div v-else-if="offers.length === 0" class="alert bg-base-100 shadow-xl py-8 flex flex-col items-center text-center border border-base-300">
        <div class="text-6xl mb-4">🚀</div>
        <h3 class="font-bold text-lg">Nessuna offerta attiva</h3>
        <p class="text-sm text-gray-500 mb-4 max-w-md">Non hai ancora pubblicato annunci. Crea la tua prima offerta per iniziare a ricevere candidature dai migliori talenti.</p>
        <router-link to="/dashboard/employer/offers/create" class="btn btn-primary btn-sm">Crea Offerta Ora</router-link>
      </div>

      <div v-else class="overflow-x-auto bg-base-100 rounded-xl shadow-xl border border-base-200">
        <table class="table w-full">
          <thead class="bg-base-200">
            <tr>
              <th class="rounded-tl-xl">Posizione</th>
              <th>Data</th>
              <th>Status</th>
              <th>Candidature</th> 
              <th class="text-right rounded-tr-xl">Azioni</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="offer in offers" :key="offer._id" class="hover group transition-colors">
              
              <td>
                <div class="font-bold text-lg">{{ offer.position }}</div>
                <div class="text-xs text-gray-500">{{ offer.contractType }} • {{ offer.workLocation }}</div>
              </td>
              
              <td class="text-sm font-mono">
                {{ new Date(offer.createdAt).toLocaleDateString() }}
              </td>
              
              <td>
                <div class="badge badge-sm gap-1" :class="getStatusBadge(offer.status)">
                   {{ offer.status }}
                </div>
              </td>

              <td>
                <router-link 
                  :to="`/dashboard/employer/offers/${offer._id}/candidates`"
                  class="badge badge-primary badge-outline gap-2 p-3 hover:bg-primary hover:text-white transition-all cursor-pointer"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                  <span class="font-bold">{{ offer.applicationCount || 0 }}</span> Ricevute
                </router-link>
              </td>
              
              <td class="text-right">
                <div class="join">
                  <router-link 
                    :to="`/dashboard/employer/offers/${offer._id}/edit`" 
                    class="btn btn-sm btn-ghost join-item tooltip" 
                    data-tip="Modifica"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </router-link>
                  
                  <button 
                    @click="openDeleteModal(offer)" 
                    class="btn btn-sm btn-ghost text-error join-item tooltip"
                    data-tip="Elimina"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </td>

            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <dialog class="modal" :class="{'modal-open': isDeleteModalOpen}">
      <div class="modal-box border-t-4 border-error">
          <h3 class="font-bold text-lg text-error">Elimina Offerta</h3>
          <p class="py-4">
            Stai per eliminare definitivamente <strong>{{ offerToDelete?.position }}</strong>.
            <br><span class="text-xs text-gray-500">Le candidature associate verranno archiviate come "Offerta rimossa".</span>
          </p>

          <div class="form-control w-full">
            <label class="label"><span class="label-text font-bold">Motivo (Obbligatorio)</span></label>
            <select v-model="deleteReason" class="select select-bordered w-full">
                <option disabled value="">Seleziona...</option>
                <option>Posizione coperta</option>
                <option>Offerta scaduta/non attuale</option>
                <option>Errore nella pubblicazione</option>
                <option>Altro</option>
            </select>
          </div>

          <div v-if="deleteReason === 'Altro'" class="form-control mt-4">
            <textarea v-model="otherReason" class="textarea textarea-bordered h-20" placeholder="Specifica il motivo..."></textarea>
          </div>

          <div class="modal-action">
            <button @click="isDeleteModalOpen = false" class="btn btn-ghost" :disabled="isDeleting">Annulla</button>
            <button @click="confirmDelete" 
                    class="btn btn-error" 
                    :disabled="!deleteReason || (deleteReason === 'Altro' && !otherReason) || isDeleting">
                {{ isDeleting ? 'Eliminazione...' : 'Elimina Definitivamente' }}
            </button>
          </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button @click="isDeleteModalOpen = false">close</button>
      </form>
    </dialog>
    
  </div>
</template>