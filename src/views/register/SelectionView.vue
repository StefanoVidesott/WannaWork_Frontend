<template>
  <div class="hero min-h-screen bg-base-200">
    <div class="hero-content text-center flex-col">
      <h1 class="text-4xl font-bold mb-8">Benvenuto su WannaWork</h1>
      <p class="mb-8">Seleziona il tipo di profilo che vuoi creare</p>
      
      <div class="flex flex-col md:flex-row gap-6">
        <div class="card w-80 bg-base-100 shadow-xl hover:border-primary border-2 border-transparent transition-all">
          <figure class="px-10 pt-10 text-5xl">🎓</figure>
          <div class="card-body items-center text-center">
            <h2 class="card-title">Studente</h2>
            <p>Cerchi un lavoro part-time flessibile per i tuoi studi?</p>
            <div class="card-actions">
              <router-link to="/register/student" class="btn btn-primary">Sono uno Studente</router-link>
            </div>
          </div>
        </div>

        <div class="card w-80 bg-base-100 shadow-xl hover:border-secondary border-2 border-transparent transition-all">
          <figure class="px-10 pt-10 text-5xl">🏢</figure>
          <div class="card-body items-center text-center">
            <h2 class="card-title">Datore di Lavoro</h2>
            <p>Pubblica offerte e trova studenti motivati nella tua zona.</p>
            <div class="card-actions">
              <router-link to="/register/employer" class="btn btn-secondary">Sono un Datore</router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>