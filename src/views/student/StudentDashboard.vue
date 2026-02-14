<script setup>
import { ref, onMounted, watch } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useRouter, useRoute } from 'vue-router';
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';
import StudentNavbar from '../../components/StudentNavbar.vue';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const offers = ref([]);
const loading = ref(true);
const errorMsg = ref('');
const pagination = ref({ page: 1, totalPages: 1, total: 0 });

const currentSort = ref(route.query.sort || 'recent');

const fetchOffers = async () => {
  loading.value = true;
  errorMsg.value = '';
  
  const page = parseInt(route.query.page) || 1;
  const sort = route.query.sort || 'recent';

  currentSort.value = sort;

  try {
    const res = await axios.get('/offers/list', {
      params: { page, limit: 12, sort }
    });

    offers.value = res.data.data;
    pagination.value = res.data.pagination;
    
  } catch (err) {
    console.error(err);
    errorMsg.value = "Impossibile caricare le offerte. Riprova più tardi.";
  } finally {
    loading.value = false;
  }
};

const handleSortChange = () => {
  router.push({ query: { ...route.query, sort: currentSort.value, page: 1 } });
};

const changePage = (newPage) => {
  if (newPage < 1 || newPage > pagination.value.totalPages) return;
  router.push({ query: { ...route.query, page: newPage } });
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const goToDetail = (id) => {
  router.push({ name: 'OfferDetail', params: { id } });
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  try {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true, locale: it });
  } catch (e) {
    return 'Data non valida';
  }
};

onMounted(fetchOffers);

watch(() => route.query, fetchOffers);
</script>

<template>
  <div class="min-h-screen bg-base-200 pb-12">
    
    <StudentNavbar />

    <div class="container mx-auto px-4 max-w-6xl py-6">
      
      <div class="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div>
          <h1 class="text-3xl font-bold text-base-content">Offerte di Lavoro</h1>
          <p class="text-gray-500 mt-1">Esplora le opportunità disponibili per te.</p>
        </div>
        
        <div class="flex items-center gap-2 w-full md:w-auto">
          <label class="label-text font-semibold mr-2">Ordina per:</label>
          <select v-model="currentSort" @change="handleSortChange" class="select select-bordered select-sm w-full md:w-48">
            <option value="recent">Più recenti</option>
            <option value="oldest">Meno recenti</option>
          </select>
        </div>
      </div>

      <div v-if="errorMsg" class="alert alert-error shadow-lg mb-6">
        <span>{{ errorMsg }}</span>
        <button class="btn btn-sm btn-outline" @click="fetchOffers">Riprova</button>
      </div>

      <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="n in 6" :key="n" class="card bg-base-100 shadow-xl h-64 animate-pulse">
          <div class="card-body">
            <div class="h-6 bg-gray-200 rounded w-3/4 mb-4"></div> 
            <div class="h-4 bg-gray-200 rounded w-1/2 mb-2"></div> 
            <div class="h-4 bg-gray-200 rounded w-1/3 mb-6"></div> 
            <div class="mt-auto flex gap-2">
               <div class="h-8 bg-gray-200 rounded w-16"></div>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="offers.length === 0" class="text-center py-16 bg-base-100 rounded-xl shadow">
        <div class="text-6xl mb-4">📭</div>
        <h2 class="text-2xl font-bold">Nessuna offerta trovata</h2>
        <p class="text-gray-500">Al momento non ci sono offerte disponibili.</p>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div 
          v-for="offer in offers" 
          :key="offer._id" 
          class="card bg-base-100 shadow-lg hover:shadow-2xl transition-all duration-300 border border-base-200 group cursor-pointer"
          @click="goToDetail(offer._id)"
        >
          <div class="card-body">
            <div class="flex justify-between items-start mb-2">
               <div class="badge badge-ghost text-xs">{{ formatDate(offer.createdAt) }}</div>
               <div v-if="offer.contractType" class="badge badge-primary badge-outline text-xs capitalize">{{ offer.contractType }}</div>
            </div>

            <h2 class="card-title text-lg font-bold group-hover:text-primary transition-colors line-clamp-2">
              {{ offer.position }}
            </h2>

            <p class="text-sm font-semibold text-gray-600 flex items-center gap-1">
              🏢 {{ offer.employer?.companyName || 'Azienda' }}
            </p>
            
            <div class="text-sm text-gray-500 mt-2 flex items-center gap-1">
              📍 {{ offer.workLocation || 'Remoto/Non specificato' }}
            </div>
            
            <div class="text-xs text-gray-400 mt-1">
              🕒 {{ offer.workHours }}
            </div>

            <div class="card-actions justify-end mt-4">
              <button class="btn btn-sm btn-primary w-full group-hover:btn-active">Vedi Dettagli</button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="!loading && offers.length > 0 && pagination.totalPages > 1" class="flex justify-center mt-10">
        <div class="join shadow-sm">
          <button class="join-item btn" :disabled="pagination.page <= 1" @click="changePage(pagination.page - 1)">«</button>
          <button class="join-item btn pointer-events-none">Pagina {{ pagination.page }} di {{ pagination.totalPages }}</button>
          <button class="join-item btn" :disabled="pagination.page >= pagination.totalPages" @click="changePage(pagination.page + 1)">»</button>
        </div>
      </div>

    </div>
  </div>
</template>