<template>
    <header v-if="!fullScreenActive">
  
      <Tooltip
        :style="{ visibility: showButton ? 'visible' : 'hidden' }" 
        id="button_file" class="icone_button"
        :srcImg="'/rss/file_icone.png'"
        :message="'Fichiers'"
        @click="actionSidebar"
      />

      <Tooltip
        :style="{ visibility: showButton ? 'visible' : 'hidden' }" 
        class="icone_button"
        :disabled="!isModifiedFileActive && idFileActive != null"
        @click="saveFile()"
        :srcImg="isModifiedFileActive || idFileActive === null ? '/rss/save_black_icone.png' : '/rss/save_gray_icone.png'"
        :message="'Sauvegarder'"
      />
     
      <nav class="nav_centre">
        <!-- Vue admin (enseignant = 2) -->
        <template v-if="currentUser?.enseignant === 2">
          <RouterLink to="/gestion-utilisateurs" class="routerLink">Gestion des utilisateurs</RouterLink>
        </template>

        <!-- Vue enseignant (enseignant = 1) -->
        <template v-else-if="currentUser?.enseignant === 1">
          <RouterLink to="/" class="routerLink">Editeur</RouterLink>
          <RouterLink to="/ensemble-contraintes" class="routerLink">Gestion des ensembles de contraintes</RouterLink>
          <RouterLink to="/gestion-groupe" class="routerLink">Gestion des groupes</RouterLink>
        </template>

        <!-- Vue étudiant (enseignant = 0) -->
        <template v-else>
          <RouterLink to="/" class="routerLink">Editeur</RouterLink>
          <RouterLink to="/inscription" class="routerLink">Inscription aux groupes</RouterLink>
        </template>
      </nav>
        
      <nav class="nav_droite">
          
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

        <button v-if="isAdmin" @click="cyclerVue" class="btn-toggle-role">
          {{ labelVueSuivante }}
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

        <button 
          @click="seDeconnecter" 
          :disabled="isLoggingOut"
          class="button_deconnexion"
          >
          Déconnexion
        </button>

        <div class="containerSettings"  ref="buttonSettings">
         <Tooltip
          :srcImg="'/rss/settings_icone.png'"
          :message="'Paramètres'"
          @click="menuSettingsOpen = !menuSettingsOpen"
        />

          <div 
            v-if="menuSettingsOpen" 
            ref="menuSettings"
            class="menu-settings"
          >
            <ul>
              <li>
                <Tooltip
                  :srcImg="isAutomaticSaveActive ? '/rss/toggle_on_icone.png' : '/rss/toggle_off_icone.png'"
                  :message="isAutomaticSaveActive ? 'Désactiver la sauvegarde automatique' : 'Activer la sauvegarde automatique'"
                  @click="toggleSaveAutomatic()"
                />
                Sauvegarde automatique
              </li>
            </ul>
          </div>
        </div>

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
import { currentUser, logout, isEnseignant, isAdmin, activeGroupId, setActiveGroup } from "../utils/auth"
import { fullScreenActive, saveFile, isAutomaticSaveActive, toggleSaveAutomatic } from "../utils/editorUtils";
import { listOpenFiles } from "../utils/listOpenFilesUtils";
import { idFileActive, getFileActive } from "../utils/listOpenFilesUtils";
import { mesGroupes, chargerMesGroupes } from "../utils/groupsStore";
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

const labelVueSuivante = computed(() => {
  const e = currentUser.value?.enseignant
  if (e === 2) return 'Vue enseignant'
  if (e === 1) return 'Vue élève'
  return 'Vue admin'
})

function cyclerVue() {
  if (!currentUser.value) return
  const e = currentUser.value.enseignant
  let next, destination
  if (e === 2) { next = 1; destination = '/' }
  else if (e === 1) { next = 0; destination = '/' }
  else { next = 2; destination = '/gestion-utilisateurs' }
  currentUser.value.enseignant = next
  localStorage.setItem("currentUser", JSON.stringify(currentUser.value))
  router.push(destination)
}

// Recharge si le rôle change (admin bascule vue élève/enseignant)
watch(isEnseignant, () => chargerMesGroupes())

const isLoggingOut = ref(false)
const menuFileOpen = ref(false)
const menuSettingsOpen = ref(false)
const menuSettings = ref(null)
const buttonSettings = ref(null)

const emit = defineEmits(['menu_sidebar'])

const actionSidebar = () => {
  menuFileOpen.value = !menuFileOpen.value
  emit('menu_sidebar', menuFileOpen.value)
}

async function seDeconnecter() {
    if (isLoggingOut.value) return
    isLoggingOut.value = true
    for (const file of listOpenFiles.value) {
        if (file.isModified) await saveFile(file.id)
    }
    closeSideBar()

    if (import.meta.env.VITE_USE_CAS === "true") {
        localStorage.removeItem("currentUser")
        localStorage.removeItem("activeGroupId")
        window.location.href = "https://cas-usmb.grenet.fr/logout"
        return
    }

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

// ferme le menu paramètre du header
const closeMenu = () => {
    menuSettingsOpen.value = false;
};


// Surveille si le fichier ouvert actif est modifié ou non
const isModifiedFileActive = computed(() => {
  const file = listOpenFiles.value.find(f => f.id === idFileActive.value)
  return file ? file.isModified : false
})

// surveille le click gauche de la souris
const handleClickOutside = (event) => {

  // Si l'utilisateur clique ailleurs que sur le menu paramètre du header , on ferme le menu
  if (menuSettings.value && !menuSettings.value.contains(event.target) && buttonSettings.value && !buttonSettings.value.contains(event.target)) {
    closeMenu()
  }
};

// surveille le click droit de la souris
const handleContextmenukOutside = (event) => {

  // Si l'utilisateur clique ailleurs que sur le menu paramètre du header , on ferme le menu
  if (menuSettings.value && !menuSettings.value.contains(event.target)) {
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
  background-color: var(--color-gray-background);
  height: 29px;
  border-bottom: 1px solid var(--color-border);
  overflow: visible;
  flex-wrap: nowrap;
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
  overflow: hidden;
  white-space: nowrap;
}

.nav_droite {
  display: flex;
  gap: 12px;
}

.routerLink:hover {
  background-color: var(--color-hover);
}

.routerLink {
  border-radius: 7px;
  padding: 7px;
}

.routerLink.router-link-exact-active {
  background-color: var(--color-hover);
  color: var(--color-blue-text);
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
  padding:1px;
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
  cursor: default;
  padding: 5px;
}

.button_deconnexion{
  color: var(--color-deconnexion-text);
  border: 1px solid var(--color-deconnexion-border);
  border-radius: 7px;
}

.button_deconnexion:hover{
  background-color: var(--color-deconnexion-background);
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

.containerSettings {
  position: relative;
  display: inline-block;
}

.menu-settings li {
  display: flex;
  align-items: center;
  gap: 10px;
}

.menu-settings {
  position: absolute;
  top: 100%;
  right: 0;

  background-color: white;
  border: solid 1px var(--color-border);
  border-radius: 4px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.2);
  z-index: 1000;
  width: 40vh;
  padding: 0;
}

</style>