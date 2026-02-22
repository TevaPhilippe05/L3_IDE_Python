import { createApp } from 'vue'
import App from './App.vue'
import { createRouter, createWebHistory } from 'vue-router'
import { routes } from './utils/routes'

// import { getFolders, getTree } from './utils/getData'

// addFolder("MonDeuxièmeNouveauDossier", 1);

// getFolders()
//   .then(folders => {
//     console.log(folders)
//   });

// getTree(1)
//   .then(tree => {
//     console.log(tree);
//   })
//   .catch(err => {
//     console.error(err);
//   });


const router = createRouter({
    history: createWebHistory(),
    routes
})

const app = createApp(App)
app.use(router)
app.mount("#app")

// Bloque tous les drops par défaut (pour le drag & drop du déplacement de fichier)
window.addEventListener('dragover', (e) => {
  e.preventDefault()
})

window.addEventListener('drop', (e) => {
  e.preventDefault()
})