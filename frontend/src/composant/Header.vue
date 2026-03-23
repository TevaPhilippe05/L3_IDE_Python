<template>
    <header v-if="!fullScreenActive">
       
      <button  
        :style="{ visibility: showButton ? 'visible' : 'hidden' }" 
        id="button_file" class="icone_button"  
        @click="actionSidebar">
        <img src="/rss/file_icone.png"/>
      </button>

      <!-- <div  :style="{ visibility: showButton ? 'visible' : 'hidden' }" class="menu_wrapper">
      <button @click="menuOuvert = !menuOuvert" class="icone_button">
        <img src="/rss/menu_icone.png"/>
      </button>

      <div v-if="menuOuvert" class="menu">
        <ul>
          <li>Importer</li>
          <li>Exporter</li>
        </ul>
      </div>
    </div> -->

    <button 
      :style="{ visibility: showButton ? 'visible' : 'hidden' }" 
      class="icone_button" 
      :disabled="!isModifiedFileActive && idFileActive != null"
      @click="saveFile()">
       <img :src="isModifiedFileActive || idFileActive === null ? '/rss/save_black_icone.png' : '/rss/save_gray_icone.png'"/>
    </button>
     
      <nav class="nav_centre">
        <RouterLink to="/">Editeur</RouterLink>
        <RouterLink to="/documentation">Documentation</RouterLink>
        <RouterLink v-if="isEnseignant" to="/contraintes">Gestion des contraintes</RouterLink>
        <RouterLink v-if="isEnseignant" to="/gestion-groupe">Gestion des groupes</RouterLink>
        <RouterLink v-else to="/inscription">Inscription aux groupes</RouterLink>
      </nav>
        
      <nav class="nav_droite">
        <Tooltip
          :srcImg="isAutomaticSaveActive ? '/rss/toggle_on_icone.png' : '/rss/toggle_off_icone.png'"
          :message="isAutomaticSaveActive ? 'Désactiver la sauvegarde automatique' : 'Activer la sauvegarde automatique'"
          @click="toggleSaveAutomatic()"
          />
        <!-- <button>Thème</button> -->
        <span>{{ currentUser?.nom }}</span>
        <button @click="seDeconnecter">Déconnexion</button>
      </nav>

    </header>

    <Sidebar 
      v-if="!fullScreenActive"
      :menuFileOpen="menuFileOpen"
    />

</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useRoute, useRouter } from 'vue-router';
import { currentUser, logout, isEnseignant } from "../utils/auth"
import { fullScreenActive, saveFile, isAutomaticSaveActive, toggleSaveAutomatic  } from "../utils/editorUtils";
import { idFileActive, getFileActive } from "../utils/listOpenFilesUtils";
import Sidebar from "./layout/Sidebar_repertoire.vue"
import Tooltip from "./ui/Tooltip.vue";


const props = defineProps({
  menuFileOpen: Boolean
});

const menuOuvert = ref(false);
const menuFileOpen = ref(false);

const emit = defineEmits(['menu_sidebar'])

const actionSidebar = () => {
  menuFileOpen.value = !menuFileOpen.value
  emit('menu_sidebar', menuFileOpen.value)
}

function seDeconnecter() {
    closeSideBar()
    logout()
    router.push('/')
}


const route = useRoute();
const router = useRouter();
const showButton = computed(() => route.path === '/'); // Pour cacher ou non les boutons menu du code

// ferme automatiquement la sidebar en quittant editor
watch(
  () => route.path,
  (newPath, oldPath) => {
    if (oldPath === '/' && newPath !== '/') {
      closeSideBar()
    }
  }
)

// ferme la sidebar quand le mode "pleine écran est activé"
watch(
  fullScreenActive,
  (isFullScreen) => {
    if (isFullScreen) {
      closeSideBar()
    }
  }
)

// ferme la sidebar
const closeSideBar = () => {
  menuFileOpen.value = false
  emit('menu_sidebar', false)
}

// Surveille si le fichier ouvert actif est modifié ou non
const isModifiedFileActive = computed(() => {
  const file = getFileActive()
  return file ? file.isModified : false
})

</script>

<style>
header {
  display: flex;
  align-items: center;
  padding: 10px 20px;
  gap: 20px;
  background-color: rgb(240, 240, 240);  
  height: 29px;
  border-bottom: 1px solid black;
}

.icone_button {
  width: 32px;
  height: 32px;
  cursor: pointer;
  background: none;
  border: none;
  padding: 0;
}

.nav_centre {
  display: flex;
  gap: 20px;
  margin: 0 auto;
}

.nav_droite {
  display: flex;
  gap: 12px;
}

/* bouton menu importer/exporter */

.menu_wrapper {
  position: relative;
}

.menu {
  position: absolute;
  top : 0;
  left:100%;
  background: #eee;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
  border-radius: 6px;
  z-index: 1000;
}

ul {
  list-style : none;
  padding-left: 20px;
  padding-right: 20px;
  padding-top: 10px;
  padding-bottom: 10px;
  margin : auto;  
}

li {
  margin-bottom: 6px;
}




</style>