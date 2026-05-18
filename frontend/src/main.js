import { createApp } from 'vue'
import App from './App.vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import { routes } from './utils/routes'
import { setupTheme } from './utils/theme'
import { initWorker, configWorker } from "./utils/workerUtils.js";
import { user_id } from "./utils/getData.js";
import { watch } from "vue";


const router = createRouter({
    history: createWebHashHistory(),
    routes
})

const app = createApp(App)
app.use(router)
app.mount("#app")

setupTheme()

initWorker(); // démarre le worker immédiatement

watch(user_id, (id) => {
  if (id) configWorker(import.meta.env.VITE_API_URL, id); // envoie la config du worker quand l'utilisateur est connecté
}, { immediate: true });


// Bloque tous les drops par défaut (pour le drag & drop du déplacement de fichier)
window.addEventListener('dragover', (e) => {
  e.preventDefault()
})

window.addEventListener('drop', (e) => {
  e.preventDefault()
})