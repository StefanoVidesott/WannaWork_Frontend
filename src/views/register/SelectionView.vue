<template>
  <div class="min-h-screen bg-base-200 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">

    <div class="sm:mx-auto sm:w-full sm:max-w-2xl text-center mb-10">
      <h1 class="text-4xl font-extrabold text-base-content tracking-tight">Benvenuto su WannaWork</h1>
      <p class="mt-4 text-lg text-gray-500">Seleziona il tipo di profilo che vuoi creare per iniziare.</p>
    </div>

    <div class="sm:mx-auto sm:w-full sm:max-w-4xl flex flex-col md:flex-row justify-center gap-6">

      <div class="card w-full md:w-80 bg-base-100 shadow-xl hover:shadow-2xl border-t-4 border-transparent hover:border-primary transition-all duration-300">
        <figure class="px-10 pt-10 text-6xl">🎓</figure>
        <div class="card-body items-center text-center">
          <h2 class="card-title text-2xl">Studente</h2>
          <p class="text-gray-500 text-sm mt-2 mb-4">Cerchi un lavoro part-time flessibile per i tuoi studi?</p>
          <div class="card-actions w-full">
            <router-link to="/register/student" class="btn btn-primary w-full">Sono uno Studente</router-link>
          </div>
        </div>
      </div>

      <div class="card w-full md:w-80 bg-base-100 shadow-xl hover:shadow-2xl border-t-4 border-transparent hover:border-secondary transition-all duration-300">
        <figure class="px-10 pt-10 text-6xl">🏢</figure>
        <div class="card-body items-center text-center">
          <h2 class="card-title text-2xl">Datore di Lavoro</h2>
          <p class="text-gray-500 text-sm mt-2 mb-4">Pubblica offerte e trova studenti motivati nella tua zona.</p>
          <div class="card-actions w-full">
            <router-link to="/register/employer" class="btn btn-secondary w-full">Sono un Datore</router-link>
          </div>
        </div>
      </div>

    </div>

    <div class="text-center mt-10">
      <router-link to="/" class="btn btn-ghost text-gray-500 hover:text-base-content">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        Torna al Login
      </router-link>
    </div>

  </div>
</template>