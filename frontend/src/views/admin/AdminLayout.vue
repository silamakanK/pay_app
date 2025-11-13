<template>
  <section class="area">
    <header class="area__header">
      <div>
        <h2>Administration</h2>
        <p class="area__subtitle">Superviser les marchands et l'activité de la plateforme.</p>
      </div>
    </header>
    <div class="area__content">
      <RouterView />
    </div>
  </section>
</template>

<style scoped>
.area {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.area__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.area__subtitle {
  color: #5f6368;
}

.area__content {
  background: #fff;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 10px 20px rgba(15, 23, 42, 0.08);
}
</style>
