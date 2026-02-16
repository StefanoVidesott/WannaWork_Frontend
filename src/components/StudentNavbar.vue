<script setup>
import { computed } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';

const auth = useAuthStore();
const router = useRouter();

const avatarUrl = computed(() => {
  const name = auth.user?.name || 'Utente';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff&bold=true`;
});

const handleLogout = () => {
  auth.logout();
  router.push('/');
};
</script>

<template>
  <div class="navbar bg-base-100 shadow-md px-4 md:px-8 mb-8 sticky top-0 z-50">

    <div class="flex-1">
      <router-link to="/dashboard/student" class="text-xl font-bold text-primary no-underline flex items-center gap-2">
        WannaWork
        <span class="badge badge-ghost badge-sm font-normal">Student</span>
      </router-link>
    </div>

    <div class="flex-none hidden md:block">
      <ul class="menu menu-horizontal px-1 gap-1">
        <li><router-link to="/dashboard/student" active-class="active font-bold">Offerte</router-link></li>

        <li>
          <a class="disabled text-base-content/50 cursor-not-allowed" title="Funzionalità non ancora implementata">Ricerca offerte</a>
        </li>

        <li><router-link to="/dashboard/student/applications" active-class="active font-bold">Le mie Candidature</router-link></li>

        <li>
          <a class="disabled text-base-content/50 cursor-not-allowed" title="Funzionalità non ancora implementata">Offerte preferite</a>
        </li>

        <li><router-link to="/dashboard/student/profile" active-class="active font-bold">Profilo Disponibilità</router-link></li>
      </ul>
    </div>

    <div class="flex-none ml-4">
      <div class="dropdown dropdown-end">

        <label tabindex="0" class="btn btn-ghost btn-circle avatar transition-transform hover:scale-105">
          <div class="w-10 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2">
            <img :src="avatarUrl" alt="Avatar Utente" />
          </div>
        </label>

        <ul tabindex="0" class="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow-lg bg-base-100 rounded-box w-56 border border-base-200">

          <li class="menu-title px-4 py-2 text-gray-500 font-bold">
            {{ auth.user?.name || 'Studente' }}
          </li>

          <li class="md:hidden"><router-link to="/dashboard/student">Offerte</router-link></li>
          <li class="md:hidden">
            <a class="disabled text-base-content/50">Ricerca offerte (WIP)</a>
          </li>
          <li class="md:hidden"><router-link to="/dashboard/student/applications">Le mie Candidature</router-link></li>
          <li class="md:hidden">
            <a class="disabled text-base-content/50">Offerte preferite (WIP)</a>
          </li>
          <li class="md:hidden"><router-link to="/dashboard/student/profile">Profilo Disponibilità</router-link></li>

          <div class="divider my-1"></div>

          <li>
            <button @click="handleLogout" class="text-error font-medium hover:bg-error hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
              Esci
            </button>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>