<script setup lang="ts">
import { useRoute } from 'vue-router'
import { auth_state } from './auth'
import NotebookOpening from './components/NotebookOpening.vue'
import SheetHeader from './components/SheetHeader.vue'
import { notebook_opening_state } from './notebook-opening'

const route = useRoute()
</script>

<template>
  <RouterView v-if="route.name === 'login'" />
  <main v-else class="desk scene">
    <div class="book" :class="{ 'profile-open': route.name === 'friend-detail', 'board-open': route.name === 'board' }">
      <div class="spiral-top spiral-h" aria-hidden="true"></div>

      <section class="page page-left margin-line">
        <div class="page-content paper-lined">
          <SheetHeader />
          <p v-if="auth_state.error" class="session-error" role="alert">{{ auth_state.error }}</p>
          <RouterView />
        </div>
      </section>

      <div class="spiral-center spiral-v" aria-hidden="true"></div>

      <section v-if="route.name !== 'board'" class="page page-right margin-line" :aria-hidden="route.name === 'register-contact' ? true : undefined" :aria-label="route.name === 'new-friend' ? 'Rascunho do novo amigo' : route.name === 'import-friends' ? 'Prévia da importação' : route.name === 'register-contact' ? undefined : 'Perfil'">
        <div class="page-content paper-lined">
          <SheetHeader />
          <RouterView name="detail" v-slot="{ Component }">
            <component :is="Component" v-if="Component" />
          </RouterView>
        </div>
      </section>

      <nav class="tabs" aria-label="Seções">
        <RouterLink
          to="/quadro"
          class="tab tab-board"
          :aria-current="route.name === 'board' ? 'page' : undefined"
        >quadro</RouterLink>
        <RouterLink
          to="/amigos"
          class="tab tab-friends"
          :aria-current="['friends', 'friend-detail', 'new-friend', 'import-friends'].includes(String(route.name)) ? 'page' : undefined"
        >amigos</RouterLink>
        <RouterLink
          to="/registrar"
          class="tab tab-register"
          :aria-current="route.name === 'register-contact' ? 'page' : undefined"
        >registrar</RouterLink>
        <RouterLink
          to="/config"
          class="tab tab-config"
          :aria-current="route.name === 'config' ? 'page' : undefined"
        >config</RouterLink>
      </nav>

      <NotebookOpening v-if="notebook_opening_state.is_opening" @opened="notebook_opening_state.is_opening = false" />
    </div>
  </main>
</template>

<style scoped>
.session-error { color: var(--error); }
/* A viewport-sized gradient becomes a huge raster over 5,000 virtual rows. Repeat one ruling tile instead. */
.page-content:has(.agenda-import-page) { background-size: 100% var(--notebook-line); }
@media (max-width: 1023px) {
  .page-content:has(.register-contact-view) { padding-bottom: 0; }
}
</style>
