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
  <div class="min-h-screen bg-base-200 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">

    <div class="sm:mx-auto sm:w-full sm:max-w-md text-center mb-8 flex flex-col items-center">

      <img src="/logo.svg" alt="WannaWork Logo" class="h-24 w-24 mb-6 drop-shadow-md hover:scale-105 transition-transform duration-300" />

      <h1 class="text-5xl font-extrabold text-primary tracking-tight">WannaWork</h1>
      <p class="mt-4 text-lg text-gray-500 px-4">Accedi per gestire il tuo futuro professionale o trovare nuovi talenti.</p>
    </div>

    <div class="sm:mx-auto sm:w-full sm:max-w-md">
      <div class="card bg-base-100 shadow-2xl border border-base-300">

        <form @submit.prevent="handleLogin" class="card-body p-8 space-y-4">

          <div v-if="errorMsg" class="alert alert-error mb-2">
            <span>{{ errorMsg }}</span>
          </div>

          <div class="form-control">
            <label class="label pb-2 justify-center">
              <span class="label-text font-semibold text-base">Email</span>
            </label>
            <input v-model="email" type="email" placeholder="email@esempio.it" class="input input-bordered w-full" required />
          </div>

          <div class="form-control">
            <label class="label pb-2 justify-center">
              <span class="label-text font-semibold text-base">Password</span>
            </label>
            <input v-model="password" type="password" placeholder="••••••••••••" class="input input-bordered w-full" required />

            <label class="label mt-2 justify-center">
              <a href="#" class="label-text-alt link link-hover text-primary font-medium">Password dimenticata?</a>
            </label>
          </div>

          <div class="form-control mt-4 gap-3">
            <button class="btn btn-primary w-full shadow-md" :disabled="loading">
              <span v-if="loading" class="loading loading-spinner"></span>
              Login
            </button>
            <div class="divider text-gray-400 text-sm m-4">oppure</div>
            <router-link to="/register" class="btn btn-outline w-full">Iscriviti Ora</router-link>
          </div>

        </form>
      </div>
    </div>

  </div>
</template>