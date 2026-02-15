<template>
  <div class="min-h-screen bg-base-200 py-10 px-4">
    <div class="max-w-4xl mx-auto bg-base-100 p-8 md:p-12 shadow-xl rounded-2xl">
      <div class="alert alert-warning shadow-lg mb-8">
        <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
        <div>
          <h3 class="font-bold">AVVISO IMPORTANTE: PROGETTO DIDATTICO</h3>
          <div class="text-sm">
            WannaWork è un prototipo software sviluppato unicamente a scopo didattico per il corso di <strong>Ingegneria del Software dell'Università degli Studi di Trento</strong>. 
            Si invitano gli utenti a <strong>NON inserire dati personali reali, password utilizzate per altri servizi o informazioni sensibili</strong>. 
            Il team di sviluppo declina ogni responsabilità per l'uso improprio di dati reali inseriti in questo sistema di simulazione.
          </div>
        </div>
      </div>

      <h1 class="text-4xl font-bold mb-2 text-primary">Informativa sulla Privacy</h1>
      <p class="text-sm text-gray-500 mb-8">Versione: v1.0 | Ultimo aggiornamento: {{ new Date().toLocaleDateString() }}</p>

      <div class="space-y-6 text-base-content/80">
        <section>
          <h2 class="text-2xl font-semibold text-base-content mb-2">1. Titolare del Trattamento</h2>
          <p>Ai soli fini simulati del progetto accademico, il "titolare" del trattamento dei dati è il team di studenti sviluppatori del progetto WannaWork presso l'Università degli Studi di Trento.</p>
        </section>

        <section>
          <h2 class="text-2xl font-semibold text-base-content mb-2">2. Finalità del Trattamento</h2>
          <p>I dati raccolti servono esclusivamente per dimostrare e testare le funzionalità dell'applicazione d'esame (es. creazione del profilo utente, simulazione dell'incrocio tra domanda e offerta di lavoro, gestione fittizia delle candidature). Nessun uso commerciale o esterno è previsto.</p>
        </section>

        <section>
          <h2 class="text-2xl font-semibold text-base-content mb-2">3. Base Giuridica</h2>
          <p>Il trattamento (simulato) si basa sul consenso esplicito dell'utente-tester (Art. 6, par. 1, lett. a del GDPR), richiesto in fase di registrazione sulla piattaforma.</p>
        </section>

        <section>
          <h2 class="text-2xl font-semibold text-base-content mb-2">4. Tipi di Dati Trattati</h2>
          <p>Raccogliamo dati inseriti volontariamente nel form (nome, cognome, email, istituto, dati aziendali fittizi) e log minimi di sistema (timestamp di accettazione). <strong>Si raccomanda caldamente l'utilizzo di dati inventati</strong> (es. mario.rossi@test.com). Qualora venissero inseriti dati reali, essi verranno trattati alla stregua di quelli fittizi.</p>
        </section>

        <section>
          <h2 class="text-2xl font-semibold text-base-content mb-2">5. Destinatari dei Dati</h2>
          <p>I dati non verranno comunicati a terze parti esterne. Saranno visibili esclusivamente ai membri del team di sviluppo e ai docenti valutatori del corso per la verifica del corretto funzionamento del sistema.</p>
        </section>

        <section>
          <h2 class="text-2xl font-semibold text-base-content mb-2">6. Conservazione dei Dati</h2>
          <p>Tutti i dati salvati nel database del prototipo verranno integralmente cancellati e distrutti al termine del ciclo di valutazione accademica dell'anno accademico in corso, senza possibilità di recupero.</p>
        </section>

        <section>
          <h2 class="text-2xl font-semibold text-base-content mb-2">7. Diritti dell'interessato</h2>
          <p>Nonostante la natura fittizia della piattaforma, in ottemperanza ai principi del GDPR, il tester ha il diritto di accedere ai dati inseriti, modificarli tramite le dashboard della piattaforma o richiederne la cancellazione eliminando il proprio profilo.</p>
        </section>

        <section>
          <h2 class="text-2xl font-semibold text-base-content mb-2">8. Contatti</h2>
          <p>Per eventuali segnalazioni inerenti al funzionamento di questo prototipo didattico, è possibile contattare i referenti al seguente indirizzo (fittizio) di progetto: <em>privacy@wannawork.local</em>.</p>
        </section>
      </div>

      <div class="mt-10 pt-6 border-t border-base-300 flex justify-center">
        <button @click="closeWindow" class="btn btn-primary w-full md:w-auto px-8">Ho capito, chiudi questa scheda</button>
      </div>
    </div>
  </div>
</template>

<script setup>
const closeWindow = () => {
  window.close();
  setTimeout(() => {
    window.history.back();
  }, 100);
}
</script>