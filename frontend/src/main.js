import { createApp } from 'vue'
import App from './App.vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import { routes } from './utils/routes'
import { setupTheme } from './utils/theme'


const router = createRouter({
    history: createWebHashHistory(),
    routes
})

const app = createApp(App)
app.use(router)
app.mount("#app")

setupTheme()

// Bloque tous les drops par défaut (pour le drag & drop du déplacement de fichier)
window.addEventListener('dragover', (e) => {
  e.preventDefault()
})

window.addEventListener('drop', (e) => {
  e.preventDefault()
})