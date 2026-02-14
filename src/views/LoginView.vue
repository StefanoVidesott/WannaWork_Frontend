<script setup>
import { ref } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';

const auth = useAuthStore();
const router = useRouter();

const email = ref('');
const password = ref('');
const errorMsg = ref('');
const loading = ref(false);

const handleLogin = async () => {
  loading.value = true;
  errorMsg.value = '';
  
  try {
    const res = await auth.login(email.value, password.value);

    console.log(res)
    
    if (res.userType === 'Student') {
      router.push('/dashboard/student');
    } else {
      router.push('/dashboard/employer');
    }
    
  } catch (err) {
    errorMsg.value = err;
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="hero min-h-screen bg-base-200">
    <div class="hero-content flex-col lg:flex-row-gap-8">
      <div class="text-center lg:text-left px-8">
        <h1 class="text-5xl font-bold">WannaWork</h1>
        <p class="py-6">Accedi per gestire il tuo futuro professionale o trovare nuovi talenti.</p>
      </div>
      
      <div class="card bg-base-100 w-full max-w-sm shrink-0 shadow-2xl">
        <form @submit.prevent="handleLogin" class="card-body">
          <div v-if="errorMsg" class="alert alert-error mb-4">
            <span>{{ errorMsg }}</span>
          </div>

          <div class="form-control">
            <label class="label"><span class="label-text">Email</span></label>
            <input v-model="email" type="email" placeholder="email@esempio.it" class="input input-bordered" required />
          </div>

          <div class="form-control">
            <label class="label"><span class="label-text">Password</span></label>
            <input v-model="password" type="password" placeholder="••••••••••••" class="input input-bordered" required />
            <label class="label">
              <a href="#" class="label-text-alt link link-hover text-primary">Password dimenticata?</a>
            </label>
          </div>

          <div class="form-control mt-6 gap-2">
            <button class="btn btn-primary" :disabled="loading">
              <span v-if="loading" class="loading loading-spinner"></span>
              Login
            </button>
            <div class="divider">oppure</div>
            <div class="card-actions">
              <router-link to="/register" class="btn btn-secondary">Iscriviti Ora</router-link>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>