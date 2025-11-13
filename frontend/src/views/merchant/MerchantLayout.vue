<template>
  <section class="merchant-area">
    <header>
      <h2>Espace marchand</h2>
      <p class="subtitle">Suivez vos ventes, remboursements et identifiants API.</p>
    </header>
    <div class="panel">
      <RouterView />
    </div>
  </section>
</template>

<style scoped>
.merchant-area {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.subtitle {
  color: #5f6368;
}

.panel {
  background: #fff;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 10px 20px rgba(15, 23, 42, 0.08);
}
</style>
