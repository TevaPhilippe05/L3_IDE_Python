<template>
  <div id="app">
    <div v-if="validationCAS" class="login_wrapper"><p>Connexion en cours...</p></div>
    <Login v-else-if="!isLoggedIn"/>
    
    <template v-else>

      <Header 
        :menuFileOpen="menuFileOpen" 
        @menu_sidebar="menuFileOpen = $event" >
        </Header>


      <div 
        :class="['main_content', { shifted: menuFileOpen }]" 
        :style="layoutStyle"  
      >
      <RouterView/>
      </div>
    </template>
  </div>
</template>

<script setup>
import Header from "./composant/Header.vue"
import Login from "./composant/Login.vue"
import { ref, computed, onMounted } from "vue"
import { useRouter } from "vue-router"
import { isLoggedIn, login } from "./utils/auth"
import { sidebarWidth, majElementCopy } from "./utils/folderUtils"
import { refreshRacine } from "./utils/treeUtils"
import { resetEditor, resetModelDefault } from "./utils/editorUtils"

const AUTH_URL = import.meta.env.VITE_AUTH_URL
const router = useRouter()

const menuFileOpen  = ref(false)

// Initialisation synchrone : si un ticket est dans l'URL, on bloque le rendu de Login
// immédiatement pour éviter qu'il redirige vers CAS avant la validation
const ticketInitial = new URLSearchParams(window.location.search).get("ticket")
const validationCAS = ref(!!(ticketInitial && !isLoggedIn.value))

// calcule la largeur de l'éditeur
const layoutStyle = computed(() => ({
  "--sidebar-width": sidebarWidth.value + 10 + "px"
}))

// Validation du ticket
onMounted(async () => {
  const params = new URLSearchParams(window.location.search)
  const ticket = params.get("ticket")
  if (!ticket || isLoggedIn.value) return

  window.history.replaceState({}, document.title, window.location.pathname)

  validationCAS.value = true
  try {
    const res  = await fetch(`${AUTH_URL}/cas.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticket })
    })
    const data = await res.json()
    if (data.success && data.data) {
      login(data.data)
      await resetEditor()
      await resetModelDefault()
      majElementCopy()
      await refreshRacine()
      router.push(data.data.enseignant === 2 ? "/gestion-utilisateurs" : "/")
    }
  } catch (e) {
    console.error("Erreur validation CAS :", e)
  }
  validationCAS.value = false
})
</script>

<style>

.main_content {
  flex : 1;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
   padding-bottom: 5px;
}

.main_content.shifted {
  margin-left: var(--sidebar-width);
  width: calc(100vw - var(--sidebar-width));
}


</style>