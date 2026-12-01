<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { auth_state, login_user_for_browser, register_user_for_browser } from '../auth'
import NotebookCover from '../components/NotebookCover.vue'
import { can_animate_notebook_for_browser, notebook_opening_state } from '../notebook-opening'

const FORM_FADE_MS = 220
const notebook = ref<HTMLElement | null>(null)
const email = ref('')
const password = ref('')
const password_confirm = ref('')
const route = useRoute()
const router = useRouter()
const is_register = computed(() => route.query.modo === 'criar')

watch(is_register, () => {
  auth_state.error = null
  auth_state.error_field = null
  password.value = ''
  password_confirm.value = ''
})

async function send_account_for_browser(): Promise<void> {
  const succeeded = is_register.value
    ? await register_user_for_browser(email.value, password.value, password_confirm.value)
    : await login_user_for_browser(email.value, password.value)
  if (!succeeded) return
  if (notebook.value && can_animate_notebook_for_browser()) await fade_out_form_for_opening(notebook.value)
  await router.replace('/quadro')
}

/** Leaves only the bare cover on screen, so the book can take it over without a visible swap. */
async function fade_out_form_for_opening(notebook_element: HTMLElement): Promise<void> {
  const fading_parts = notebook_element.querySelectorAll('.cover-form, .page-block')
  await Promise.all([...fading_parts].map((part) => part.animate(
    [{ opacity: 1 }, { opacity: 0 }],
    { duration: FORM_FADE_MS, easing: 'ease-in', fill: 'forwards' },
  ).finished))
  notebook_opening_state.is_opening = true
}
</script>

<template>
  <main class="desk scene">
    <div ref="notebook" class="book book-closed">
      <div class="spiral-top spiral-h" aria-hidden="true"></div>
      <div class="book-cover-slot">
        <div class="page-block" aria-hidden="true"></div>
        <NotebookCover>
          <form class="cover-form" :aria-busy="auth_state.is_loading" @submit.prevent="send_account_for_browser">
            <nav class="mode-links" aria-label="Modo da conta">
              <RouterLink to="/entrar?modo=entrar" :aria-current="!is_register ? 'page' : undefined">Entrar</RouterLink>
              <RouterLink to="/entrar?modo=criar" :aria-current="is_register ? 'page' : undefined">Criar conta</RouterLink>
            </nav>

            <fieldset class="form-fields" :disabled="auth_state.is_loading">
              <legend class="sr-only">{{ is_register ? 'Criar conta' : 'Entrar' }}</legend>
              <div class="form-field">
                <label for="email">E-mail</label>
                <input id="email" v-model="email" name="email" type="email" autocomplete="email" required
                  :aria-invalid="auth_state.error_field === 'email' ? 'true' : undefined"
                  :aria-describedby="auth_state.error_field === 'email' ? 'email-error' : undefined">
                <p v-if="auth_state.error_field === 'email'" id="email-error" class="field-error" role="alert">{{ auth_state.error }}</p>
              </div>

              <div class="form-field">
                <label for="password">Senha</label>
                <input id="password" v-model="password" name="password" type="password"
                  :autocomplete="is_register ? 'new-password' : 'current-password'" required
                  :aria-invalid="auth_state.error_field === 'password' ? 'true' : undefined"
                  :aria-describedby="auth_state.error_field === 'password' ? 'password-error' : undefined">
                <p v-if="auth_state.error_field === 'password'" id="password-error" class="field-error" role="alert">{{ auth_state.error }}</p>
              </div>

              <div v-if="is_register" class="form-field">
                <label for="password_confirm">Repetir senha</label>
                <input id="password_confirm" v-model="password_confirm" name="password_confirm"
                  type="password" autocomplete="new-password" required
                  :aria-invalid="auth_state.error_field === 'password_confirm' ? 'true' : undefined"
                  :aria-describedby="auth_state.error_field === 'password_confirm' ? 'password-confirm-error' : undefined">
                <p v-if="auth_state.error_field === 'password_confirm'" id="password-confirm-error" class="field-error" role="alert">{{ auth_state.error }}</p>
              </div>
              <p v-if="auth_state.error && !auth_state.error_field" class="form-error" role="alert">{{ auth_state.error }}</p>
            </fieldset>

            <div class="form-actions">
              <button class="stamp" type="submit" :aria-busy="auth_state.is_loading" :disabled="auth_state.is_loading">
                {{ auth_state.is_loading ? (is_register ? 'Criando…' : 'Entrando…') : (is_register ? 'Criar conta' : 'Entrar') }}
              </button>
              <RouterLink :to="is_register ? '/entrar?modo=entrar' : '/entrar?modo=criar'" class="switch-link">
                {{ is_register ? 'Já tenho conta' : 'Criar conta' }}
              </RouterLink>
            </div>
          </form>
        </NotebookCover>
      </div>
      <div class="spiral-center spiral-v" aria-hidden="true"></div>
    </div>
  </main>
</template>

<style scoped>
.page-block {
  position: absolute;
  z-index: -1;
  right: 8px;
  bottom: -14px;
  left: 8px;
  height: 14px;
  border: 1px solid rgba(43, 36, 32, .22);
  border-top: 0;
  border-radius: 0 0 3px 3px;
  background: repeating-linear-gradient(to right, var(--sheet) 0 1px, var(--neutral-100) 1px 2px, var(--paper) 2px 3px, var(--neutral-300) 3px 4px);
}
.cover-form {
  box-sizing: border-box;
  position: relative;
  flex: 1;
  width: 100%;
  max-width: 28rem;
  min-width: 0;
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  padding: 0 .75rem;
}
.mode-links { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 1rem; }
.mode-links a {
  min-height: calc(var(--notebook-line) * 2);
  display: inline-flex;
  align-items: center;
  color: var(--neutral-700);
  font: 700 1.375rem/var(--notebook-line) var(--font-handwriting);
  text-decoration: none;
  border-bottom: 2px solid transparent;
}
.mode-links a[aria-current] { color: var(--primary-700); border-bottom-color: var(--primary-700); }
.form-fields { min-width: 0; margin: var(--notebook-line) 0 0; padding: 0; border: 0; }
.form-fields:disabled { opacity: .45; }
.form-field { margin-bottom: var(--notebook-line); }
.form-field label { display: block; font: 700 1.375rem/var(--notebook-line) var(--font-handwriting); color: var(--pen-ink); }
.form-field input {
  box-sizing: border-box;
  position: relative;
  display: block;
  width: 100%;
  min-width: 0;
  height: 3rem;
  margin-top: -1rem;
  padding: 1rem .25rem 0;
  border: 0;
  border-radius: 0;
  background: linear-gradient(var(--neutral-500), var(--neutral-500)) no-repeat 0 calc(100% - .3125rem)/100% 1.5px;
  color: var(--ink);
  font: 400 1rem/var(--notebook-line) var(--font-ui);
}
.form-field input:focus {
  outline: none;
  box-shadow: none;
  background: linear-gradient(var(--focus), var(--focus)) no-repeat 0 calc(100% - .25rem)/100% 3px,
    linear-gradient(var(--highlight-50), var(--highlight-50)) no-repeat 0 calc(100% - .3125rem)/100% 1.6875rem;
}
.form-field input[aria-invalid] { background: linear-gradient(var(--primary-800), var(--primary-800)) no-repeat 0 calc(100% - .25rem)/100% 2.5px; }
.form-field input[aria-invalid]:focus {
  background: linear-gradient(var(--primary-800), var(--primary-800)) no-repeat 0 calc(100% - .25rem)/100% 3px,
    linear-gradient(var(--highlight-50), var(--highlight-50)) no-repeat 0 calc(100% - .3125rem)/100% 1.6875rem;
}
.field-error, .form-error { margin: 0; color: var(--primary-800); font: 400 .875rem/var(--notebook-line) var(--font-ui); overflow-wrap: anywhere; }
.form-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; margin-top: 1rem; }
.form-actions button { min-height: 3rem; max-width: 100%; height: auto; padding: .5rem 1.375rem; font-size: 1.625rem; line-height: var(--notebook-line); }
.form-actions button:disabled { opacity: .6; cursor: wait; }
.switch-link {
  min-height: 2.75rem;
  display: inline-flex;
  align-items: center;
  color: var(--neutral-700);
  font: 700 1.375rem/var(--notebook-line) var(--font-handwriting);
  text-underline-offset: 3px;
}
@media (min-width: 1280px) {
  .page-block {
    top: 8px;
    right: -14px;
    bottom: 8px;
    left: auto;
    width: 14px;
    height: auto;
    border: 1px solid rgba(43, 36, 32, .22);
    border-left: 0;
    border-radius: 0 3px 3px 0;
    background: repeating-linear-gradient(to bottom, var(--sheet) 0 1px, var(--neutral-100) 1px 2px, var(--paper) 2px 3px, var(--neutral-300) 3px 4px);
  }
}
</style>
