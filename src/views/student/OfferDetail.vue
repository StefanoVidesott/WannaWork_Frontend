<script setup>
import { ref, onMounted } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';
import { format, formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';
import StudentNavbar from '../../components/StudentNavbar.vue';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const applyModal = ref(null);
const withdrawModal = ref(null);

const offer = ref(null);
const loading = ref(true);
const errorMsg = ref('');

const checkingStatus = ref(true);
const hasApplied = ref(false); 
const applicationStatus = ref(null);
const appliedDate = ref(null);

const canApply = ref(false);
const applyBlockReason = ref('');

const processing = ref(false);

const initData = async () => {
  loading.value = true;
  checkingStatus.value = true;
  try {
    const { id } = route.params;
    

    const resOffer = await axios.get(`/offers/${id}`);
    offer.value = resOffer.data.data;
    

    await Promise.all([
        checkApplicationStatus(),
        checkCanApply()
    ]);

  } catch (err) {
    if (err.response?.status === 404) errorMsg.value = "Offerta non trovata.";
    else errorMsg.value = "Errore caricamento offerta.";
  } finally {
    loading.value = false;
    checkingStatus.value = false;
  }
};

const checkApplicationStatus = async () => {
    try {
        const { id } = route.params;
        const res = await axios.get(`/applications/check/${id}`);
        hasApplied.value = res.data.hasApplied;
        applicationStatus.value = res.data.status;
        appliedDate.value = res.data.applicationDate;
    } catch (e) { console.error(e); }
};

const checkCanApply = async () => {
    try {
        const { id } = route.params;
        const res = await axios.get(`/students/can-apply/${id}`);
        canApply.value = res.data.canApply;
        applyBlockReason.value = res.data.reason;
    } catch (e) {
        console.error("Errore check can-apply", e);
        canApply.value = false;
    }
};

const getCompanyLogo = (name) => {
    if (!name) return '';
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0D8ABC&color=fff&bold=true&size=128`;
};

const openApplyModal = () => { 
    applyModal.value.showModal(); 
};

const openWithdrawModal = () => { 
    withdrawModal.value.showModal(); 
};

const goToProfile = () => {
    router.push('/dashboard/student/profile');
};

const submitApplication = async () => {
  processing.value = true;
  try {
    await axios.post('/applications/apply', {
      offerId: offer.value._id
    });
    
    await checkApplicationStatus();
    await checkCanApply();
    
    applyModal.value.close();
  } catch (err) {
    alert(err.response?.data?.message || "Errore invio.");
  } finally {
    processing.value = false;
  }
};

const withdrawApplication = async () => {
  processing.value = true;
  try {
    await axios.patch(`/applications/offer/${offer.value._id}/withdraw`, {});
    
    await checkApplicationStatus();
    await checkCanApply(); 
    withdrawModal.value.close();
  } catch (err) {
    alert(err.response?.data?.message || "Errore ritiro.");
  } finally {
    processing.value = false;
  }
};

const goBack = () => router.back();
const formatDate = (d) => d ? format(new Date(d), 'dd MMM yyyy', { locale: it }) : 'N/A';
const relativeTime = (d) => d ? formatDistanceToNow(new Date(d), { addSuffix: true, locale: it }) : '';

onMounted(initData);
</script>

<template>
  <div class="min-h-screen bg-base-200 pb-12">
    <StudentNavbar />

    <div class="container mx-auto px-4 max-w-6xl">
      
      <button @click="goBack" class="btn btn-ghost btn-sm gap-2 mb-4 pl-0 hover:bg-transparent hover:text-primary">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        Torna alle offerte
      </button>

      <div v-if="errorMsg" class="alert alert-error shadow-lg mb-6">
        <span>{{ errorMsg }}</span>
        <button class="btn btn-sm" @click="goBack">Esci</button>
      </div>

      <div v-if="loading" class="flex flex-col gap-4">
        <div class="skeleton h-32 w-full rounded-xl"></div>
        <div class="grid grid-cols-3 gap-4">
            <div class="skeleton h-96 col-span-2 rounded-xl"></div>
            <div class="skeleton h-96 col-span-1 rounded-xl"></div>
        </div>
      </div>

      <div v-else-if="offer" class="animate-fade-in-up">
        
        <div class="card bg-base-100 shadow-xl mb-6 border-l-8 border-primary relative overflow-hidden">
          <div class="card-body p-6 md:p-8">
            <div class="flex flex-col md:flex-row justify-between items-start gap-6 relative z-10">
              
              <div class="flex-1">
                <div class="flex items-center gap-3 mb-3">
                    <span class="badge badge-primary badge-outline font-bold uppercase text-xs tracking-wide">{{ offer.contractType }}</span>
                    <span class="text-xs text-gray-500 flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        Pubblicata {{ relativeTime(offer.createdAt) }}
                    </span>
                </div>
                
                <div class="flex items-center gap-4 mb-4">
                    <div class="avatar">
                        <div class="w-16 h-16 rounded-xl shadow-md ring ring-primary ring-offset-base-100 ring-offset-2">
                            <img :src="getCompanyLogo(offer.employer?.companyName)" alt="Logo Azienda" />
                        </div>
                    </div>
                    <div>
                        <h1 class="text-3xl md:text-4xl font-extrabold text-gray-200 leading-tight">{{ offer.position }}</h1>
                        <h2 class="text-lg text-gray-600 font-medium">{{ offer.employer?.companyName }}</h2>
                    </div>
                </div>
                
                <div class="text-sm text-gray-500 flex items-center gap-4">
                   <span class="flex items-center gap-1">
                       <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                       {{ offer.workLocation }}
                   </span>
                </div>
              </div>

              <div class="card bg-base-200 p-5 w-full md:w-auto min-w-[280px] shadow-inner text-center">
                <div v-if="checkingStatus" class="loading loading-spinner text-primary"></div>
                
                <div v-else class="flex flex-col gap-3">
                    
                    <div v-if="hasApplied" class="w-full">
                        <div class="alert alert-success py-2 text-sm font-bold flex justify-center mb-3 shadow-sm">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
                            Candidatura Inviata
                        </div>
                        
                        <button 
                            v-if="applicationStatus === 'pending'"
                            @click="openWithdrawModal"
                            class="btn btn-outline btn-error btn-xs w-full hover:bg-error hover:text-white"
                        >
                            Ritira Candidatura
                        </button>
                        
                        <div v-else class="badge badge-neutral w-full py-3">
                            Stato: {{ applicationStatus?.toUpperCase() }}
                        </div>
                        <p class="text-[10px] text-gray-500 mt-2">Inviata il {{ formatDate(appliedDate) }}</p>
                    </div>

                    <button 
                        v-else-if="canApply"
                        @click="openApplyModal" 
                        class="btn btn-primary btn-lg w-full shadow-lg hover:scale-105 transition-transform"
                    >
                        Candidati Ora
                    </button>

                    <div v-else class="w-full">
                        <div v-if="applyBlockReason === 'no profile'">
                            <p class="text-xs text-warning mb-2 font-bold">Profilo non pubblicato</p>
                            <button @click="goToProfile" class="btn btn-warning btn-outline w-full btn-sm">
                                Completa Profilo
                            </button>
                        </div>
                        <div v-else>
                            <button class="btn btn-disabled w-full">Non disponibile</button>
                            <p class="text-[10px] text-gray-500 mt-1">L'offerta potrebbe essere scaduta</p>
                        </div>
                    </div>

                    <div class="divider my-1"></div>
                    <div class="text-xs text-gray-500">
                        Scadenza: <span class="font-semibold">{{ formatDate(offer.deadline) || 'N/A' }}</span>
                    </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            <div class="lg:col-span-2 flex flex-col gap-6">
                
                <div class="card bg-base-100 shadow-lg">
                    <div class="card-body">
                        <h2 class="card-title text-xl border-b pb-4 mb-4 flex items-center gap-2 text-gray-700">
                            Descrizione del Ruolo
                        </h2>
                        <div class="prose max-w-none text-gray-600 whitespace-pre-line leading-relaxed text-justify">
                            {{ offer.description }}
                        </div>
                    </div>
                </div>

                <div v-if="offer.desiredSkills && offer.desiredSkills.length" class="card bg-base-100 shadow-lg">
                    <div class="card-body">
                        <h2 class="card-title text-xl border-b pb-4 mb-4 flex items-center gap-2 text-gray-700">
                            Competenze Richieste
                        </h2>
                        <div class="flex flex-wrap gap-3">
                            <div v-for="skill in offer.desiredSkills" :key="skill._id" class="badge badge-lg badge-outline border-primary text-primary gap-2 p-4">
                                <span class="font-semibold">{{ skill.name }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="lg:col-span-1 flex flex-col gap-6">
                <div class="card bg-base-100 shadow-lg border-t-4 border-secondary sticky top-24">
                    <div class="card-body p-6">
                        <h3 class="font-bold text-gray-400 text-xs uppercase mb-6 tracking-wider border-b pb-2">Dettagli Offerta</h3>
                        <div class="space-y-6">
                            <div class="flex items-center gap-4">
                                <div class="w-10 h-10 rounded-full bg-base-200 flex items-center justify-center text-primary font-bold">€</div>
                                <div><p class="text-xs text-gray-500">Retribuzione</p><p class="font-bold">{{ offer.salary }}</p></div>
                            </div>
                            <div class="flex items-center gap-4">
                                <div class="w-10 h-10 rounded-full bg-base-200 flex items-center justify-center text-primary font-bold">🕒</div>
                                <div><p class="text-xs text-gray-500">Orario</p><p class="font-bold">{{ offer.workHours }}</p></div>
                            </div>
                            <div class="flex items-center gap-4">
                                <div class="w-10 h-10 rounded-full bg-base-200 flex items-center justify-center text-primary font-bold">📄</div>
                                <div><p class="text-xs text-gray-500">Contratto</p><p class="font-bold capitalize">{{ offer.contractType }}</p></div>
                            </div>
                             <div class="flex items-center gap-4">
                                <div class="w-10 h-10 rounded-full bg-base-200 flex items-center justify-center text-primary font-bold">📞</div>
                                <div><p class="text-xs text-gray-500">Contatto</p><p class="font-bold text-sm">{{ offer.contactMethod }}</p></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="card bg-base-100 shadow-lg" v-if="offer.employer">
                    <div class="card-body">
                         <h3 class="font-bold text-gray-400 text-xs uppercase mb-4 tracking-wider border-b pb-2">Info Azienda</h3>
                         <div class="flex items-center gap-4 mb-4">
                            <div class="avatar">
                                <div class="w-12 h-12 rounded-lg ring ring-primary ring-offset-base-100 ring-offset-1">
                                    <img :src="getCompanyLogo(offer.employer.companyName)" />
                                </div>
                            </div>
                            <div>
                                <h4 class="font-bold text-base leading-tight">{{ offer.employer.companyName }}</h4>
                                <a :href="offer.employer.website" target="_blank" class="text-xs link link-primary" v-if="offer.employer.website">Visita Sito Web</a>
                            </div>
                         </div>
                         <div v-if="offer.employer.description" class="text-sm text-gray-600 italic mb-4">
                             "{{ offer.employer.description }}"
                         </div>
                         <div class="text-sm space-y-2">
                             <div class="flex items-center gap-2 text-gray-600" v-if="offer.employer.email">
                                 ✉️ {{ offer.employer.email }}
                             </div>
                         </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>

    <dialog ref="applyModal" class="modal modal-bottom sm:modal-middle">
      <div class="modal-box">
        <h3 class="font-bold text-lg text-primary">Conferma Candidatura</h3>
        <p class="py-4">
            Stai per inviare il tuo profilo a <b>{{ offer?.employer?.companyName }}</b> per la posizione di <b>{{ offer?.position }}</b>.
        </p>
        <p class="text-sm text-gray-500">
            Il datore di lavoro riceverà una notifica immediata e potrà visualizzare il tuo profilo di disponibilità completo.
        </p>
        
        <div class="modal-action">
          <form method="dialog">
            <button class="btn btn-ghost" :disabled="processing">Annulla</button>
            <button @click.prevent="submitApplication" class="btn btn-primary ml-2" :disabled="processing">
                {{ processing ? 'Invio in corso...' : 'Conferma Candidatura' }}
            </button>
          </form>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop"><button>close</button></form>
    </dialog>

    <dialog ref="withdrawModal" class="modal modal-bottom sm:modal-middle">
      <div class="modal-box border-t-4 border-error">
        <h3 class="font-bold text-lg text-error">⚠ Attenzione</h3>
        <p class="py-4 font-bold">Vuoi ritirare la tua candidatura per {{ offer?.position }}?</p>
        <p class="text-sm text-gray-500 mb-4">L'azione è irreversibile e il datore verrà notificato.</p>
        
        <div class="modal-action">
          <form method="dialog">
            <button class="btn btn-ghost" :disabled="processing">Annulla</button>
            <button @click.prevent="withdrawApplication" class="btn btn-error text-white ml-2" :disabled="processing">
                {{ processing ? 'Elaborazione...' : 'Ritira Definitivamente' }}
            </button>
          </form>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop"><button>close</button></form>
    </dialog>

  </div>
</template>

<style scoped>
.animate-fade-in-up {
  animation: fadeInUp 0.5s ease-out;
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>