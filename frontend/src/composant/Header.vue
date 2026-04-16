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
        <!-- Sélecteur de groupe (étudiant seulement) -->
        <div v-if="!isEnseignant && mesGroupes.length > 0" class="group-selector-wrapper" ref="groupSelectorWrapper">
          <button class="btn-group-selector" @click="groupSelectorOpen = !groupSelectorOpen">
            {{ groupeActif ? groupeActif.group_nom : 'Aucun groupe' }}
            <span class="caret">▾</span>
          </button>
          <div v-if="groupSelectorOpen" class="group-dropdown">
            <div
              v-for="g in mesGroupes"
              :key="g.id_group"
              class="group-dropdown-item"
              :class="{ active: activeGroupId === g.id_group }"
              @click="choisirGroupe(g.id_group)"
            >
              {{ g.group_nom }}
            </div>
          </div>
        </div>
        <!-- <button>Thème</button> -->
        <button v-if="isSuperuser" @click="toggleRole" class="btn-toggle-role">
          {{ isEnseignant ? 'Vue élève' : 'Vue enseignant' }}
        </button>
        <span
          class="username-wrapper"
          @mouseenter="casTooltipVisible = true"
          @mouseleave="casTooltipVisible = false"
        >
          {{ currentUser?.nom }}
          <div v-if="casTooltipVisible && casAttrs" class="cas-tooltip">
            <div v-for="(val, key) in casAttrs" :key="key" class="cas-tooltip-row">
              <span class="cas-key">{{ key }}</span>
              <span class="cas-val">{{ val }}</span>
            </div>
          </div>
        </span>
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
import { currentUser, logout, isEnseignant, isSuperuser, toggleRole, activeGroupId, setActiveGroup } from "../utils/auth"
import { fullScreenActive, saveFile, isAutomaticSaveActive, toggleSaveAutomatic, closeAllFileOpen  } from "../utils/editorUtils";
import { idFileActive, getFileActive } from "../utils/listOpenFilesUtils";
import { downloadFolder } from "../utils/getData";
import { mesGroupes, chargerMesGroupes } from "../utils/groupsStore";
import { racine } from "../utils/treeUtils";
import { openPopupImportFile } from "../utils/popupUtils";
import Sidebar from "./layout/Sidebar_repertoire.vue"
import Tooltip from "./ui/Tooltip.vue";
import ImportPopUp from "./popup/ImportPopUp.vue";


const props = defineProps({
  menuFileOpen: Boolean
});

// --- Tooltip CAS (debug, prod seulement) ---
const casTooltipVisible = ref(false)
const casAttrs = computed(() => {
  if (import.meta.env.VITE_USE_CAS !== "true") return null
  return currentUser.value?.cas_attrs ?? null
})

// --- Sélecteur de groupe ---
const groupSelectorOpen = ref(false)
const groupSelectorWrapper = ref(null)

const groupeActif = computed(() =>
  mesGroupes.value.find(g => g.id_group === activeGroupId.value) ?? mesGroupes.value[0] ?? null
)

function choisirGroupe(id) {
  setActiveGroup(id)
  groupSelectorOpen.value = false
}

const closeGroupSelector = (event) => {
  if (groupSelectorWrapper.value && !groupSelectorWrapper.value.contains(event.target)) {
    groupSelectorOpen.value = false
  }
}

// Recharge si le rôle change (superuser bascule vue élève/enseignant)
watch(isEnseignant, () => chargerMesGroupes())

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
    // Recharge les groupes quand on revient de /inscription
    if (oldPath === '/inscription') chargerMesGroupes()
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
    document.addEventListener('click', closeGroupSelector);
    document.addEventListener('contextmenu', handleContextmenukOutside);
    chargerMesGroupes();
});

onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside);
    document.removeEventListener('click', closeGroupSelector);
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

.group-selector-wrapper {
  position: relative;
}

.btn-group-selector {
  padding: 4px 10px;
  font-size: 0.8rem;
  border: 1px solid #999;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
}

.caret {
  font-size: 0.7rem;
  color: #555;
}

.group-dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  background: white;
  border: 1px solid #ccc;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.12);
  min-width: 160px;
  z-index: 200;
  overflow: hidden;
}

.group-dropdown-item {
  padding: 8px 14px;
  font-size: 0.85rem;
  cursor: pointer;
  user-select: none;
}

.group-dropdown-item:hover {
  background: #f0f0f0;
}

.group-dropdown-item.active {
  font-weight: 700;
  background: #e8f4e8;
}

.username-wrapper {
  position: relative;
  cursor: default;
}

.cas-tooltip {
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  background: rgb(30, 30, 30);
  color: white;
  border-radius: 6px;
  padding: 10px 14px;
  font-size: 0.78rem;
  z-index: 300;
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(0,0,0,0.25);
  display: flex;
  flex-direction: column;
  gap: 4px;
  pointer-events: none;
}

.cas-tooltip-row {
  display: flex;
  gap: 10px;
}

.cas-key {
  color: #aaa;
  min-width: 160px;
}

.cas-val {
  font-weight: 600;
}

</style>