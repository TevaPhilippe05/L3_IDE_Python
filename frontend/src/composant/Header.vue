<template>
    <header v-if="!fullScreenActive">
       
      <button  
        :style="{ visibility: showButton ? 'visible' : 'hidden' }" 
        id="button_file" class="icone_button"  
        @click="actionSidebar">
        <img src="/rss/file_icone.png"/>
      </button>

      <div  
        :style="{ visibility: showButton ? 'visible' : 'hidden' }" 
        class="menu_wrapper"
        >
        <button 
          @click="menuHeaderOpen = !menuHeaderOpen" 
          class="icone_button"
          ref="buttonMenuHeader"
        >
          <img src="/rss/menu_icone.png"/>
        </button>
      <div 
        v-if="menuHeaderOpen"  
        class="menuRepertoire menuHeader"
        ref="menuHeader"
        >
        <ul>
          <li @click.stop="downloadFolderRoot()">
            Exporter le dossier racine
          </li>
          <li @click.stop="importFile()">
            Importer un fichier
          </li>
        </ul>
      </div>
    </div>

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
        <button v-if="isSuperuser" @click="toggleRole" class="btn-toggle-role">
          {{ isEnseignant ? 'Vue élève' : 'Vue enseignant' }}
        </button>
        <span>{{ currentUser?.nom }}</span>
        <button @click="seDeconnecter" :disabled="isLoggingOut">Déconnexion</button>
      </nav>

    </header>

    <Sidebar 
      v-if="!fullScreenActive"
      :menuFileOpen="menuFileOpen"
    />
    <ImportPopUp/>

</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from 'vue-router';
import { currentUser, logout, isEnseignant, isSuperuser, toggleRole } from "../utils/auth"
import { fullScreenActive, saveFile, isAutomaticSaveActive, toggleSaveAutomatic, closeAllFileOpen  } from "../utils/editorUtils";
import { idFileActive, getFileActive } from "../utils/listOpenFilesUtils";
import { downloadFolder } from "../utils/getData";
import { racine } from "../utils/treeUtils";
import { openPopupImportFile } from "../utils/popupUtils";
import Sidebar from "./layout/Sidebar_repertoire.vue"
import Tooltip from "./ui/Tooltip.vue";
import ImportPopUp from "./popup/ImportPopUp.vue";


const props = defineProps({
  menuFileOpen: Boolean
});

const menuHeaderOpen = ref(false)
const isLoggingOut = ref(false)
const menuFileOpen = ref(false)
const menuHeader = ref(null)
const buttonMenuHeader = ref(null)

const emit = defineEmits(['menu_sidebar'])

const actionSidebar = () => {
  menuFileOpen.value = !menuFileOpen.value
  emit('menu_sidebar', menuFileOpen.value)
}

async function seDeconnecter() {
    if (isLoggingOut.value) return
    isLoggingOut.value = true
    await closeAllFileOpen()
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

// ferme le menu file du header
const closeMenu = () => {
    menuHeaderOpen.value = false;
};

// Pour télécharger le dossier racine dans l'ordinateur de l'utilisateur
const downloadFolderRoot = () => {
  const rootId = racine.id
  closeMenu()
  downloadFolder(rootId,currentUser.value.nom)
}

// Pour importer un fichier sur le serveur depuis l'ordinateur de l'utilisateur
const importFile = () => {
  closeMenu()
  openPopupImportFile()
}

// Surveille si le fichier ouvert actif est modifié ou non
const isModifiedFileActive = computed(() => {
  const file = getFileActive()
  return file ? file.isModified : false
})

// surveille le click gauche de la souris
const handleClickOutside = (event) => {

  // Si l'utilisateur clique ailleurs que sur le menu file du header , on ferme le menu
  if (menuHeader.value && !menuHeader.value.contains(event.target) && buttonMenuHeader.value && !buttonMenuHeader.value.contains(event.target)) {
    closeMenu()
  }
};

// surveille le click droit de la souris
const handleContextmenukOutside = (event) => {

  // Si l'utilisateur clique ailleurs que sur le menu file du header , on ferme le menu
  if (menuHeader.value && !menuHeader.value.contains(event.target)) {
    closeMenu()
  }
};

onMounted(() => {
    document.addEventListener('click', handleClickOutside); 
    document.addEventListener('contextmenu', handleContextmenukOutside);
});

onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside);
    document.removeEventListener('contextmenu', handleContextmenukOutside);
});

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

.menuHeader {
  width: 190px;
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

.btn-toggle-role {
  padding: 4px 10px;
  font-size: 0.8rem;
  border: 1px solid #999;
  border-radius: 4px;
  background: white;
  cursor: pointer;
}

</style>