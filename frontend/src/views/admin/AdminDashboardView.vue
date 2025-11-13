<script setup>
</script>

<template>
  <div class="dashboard">
    <h3>Vue d'ensemble</h3>
    <p>
      Cette section pourra afficher des indicateurs (volume de transactions, taux de conversion,
      remboursements). Les API exposées par le backend permettent déjà de récupérer les données
      nécessaires via les routes `/admin` et `/merchant`. Ajoutez des graphiques (Chart.js,
      ECharts…) selon vos besoins.
    </p>
  </div>
</template>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
</style>
