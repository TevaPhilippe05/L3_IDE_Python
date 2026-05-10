<template>

<div class="sidebar">
  <div 
    :class="['sidebar_content', { open: menuFileOpen }]"
    :style="sidebarStyle"
    @dragover.prevent="handleDragOver"
    @drop="onDropRoot"
  >

    <div class="create_file_folder">
      <Tooltip
        :srcImg="'/rss/new_file_icone.png'"
        :message="'Créer un fichier'"
        ref="buttonNewFileRef"
        @click="createNewFileRoot"
      />
      <Tooltip
        :srcImg="'/rss/new_folder_icone.png'"
        :message="'Créer un dossier'"
        ref ="buttonNewFolderRef"
        @click="createNewFolderRoot"
      />
    </div>

    <ul>
      <!-- Affichage des sous répertoires de la racine-->
      <Repertoire
        v-if="racine.id" 
        :key="'folder-'+racine.id" 
        :repertoire="racine"
        :repertoireParent=null
        :isRacine="true"
        :idParent="null"
        />

        <!-- Champ pour entrer le nom du nouveau fichier-->
      <div  v-if="inputNewFileVisible" class="input-new-name-container">
        <input
          v-model="nameFileValue"
          ref="inputNewFile"
          type="text"
          name="newFileRacine"
          class="inputNewFile"
          required
          minlength="1"
          autocomplete="off"
        />
         <div v-if="isNotNameFileValide" class="message-alerte-new-file-root">
            Ce nom n'est pas valide.
          </div>
      </div>

      <!-- Champ pour entrer le nom du nouveau dossier-->
        <div
          v-if="inputNewFolderVisible"
          class="div_newFolder"
          ref="divNewFolder"
        >
          <img :src="'/rss/chevron_droite.png'" />
          <div  class="input-new-name-container">
          <input
            v-model="nameFolderValue"
            ref="inputNewFolder"
            type="text"
            name="newFolderRacine"
            required
            minlength="1"
            autocomplete="off"
          />
           <div v-if="isNotNameFolderValide" class="message-alerte-new-folder-root">
          Ce nom n'est pas valide.
        </div>
          </div>
        </div>
      

    </ul>


    <div
      v-if="menuFileOpen"
      class="resizer"
      @mousedown="startResize"
    >
    </div>

  </div>
</div>

<PopupDelete/>
<PopupSaveAs/>
<PopupUnsavedChanges/>

</template>

<script setup>
import { watch, ref, onMounted, onBeforeUnmount, computed, nextTick } from "vue";
import Repertoire from '../files/Repertoire.vue';
import Tooltip from "../ui/Tooltip.vue";
import { racine, refreshRacine } from "../../utils/treeUtils"
import { isNameFolderValide, isNameFileValide, typeFile, typeFolder, isResizing, sidebarWidth, createNewElementRacine, createElement } from "../../utils/folderUtils";
import { modifyFile, modifyFolder } from "../../utils/getData";
import { getExtension } from "../../utils/listOpenFilesUtils";
import PopupDelete from "../popup/DeletePopUp.vue"
import PopupSaveAs from "../popup/SaveAsPopUp.vue"
import PopupUnsavedChanges from "../popup/UnsavedChangesPopup.vue"

const props = defineProps({
  menuFileOpen: Boolean
});

// Pour la création de fichiers
const inputNewFileVisible = ref(false);
const inputNewFile = ref(null);
const buttonNewFileRef = ref(null);
const isNotNameFileValide = ref(false)
const nameFileValue = ref("")

// Pour la création de répertoires
const inputNewFolder = ref(null);
const buttonNewFolderRef = ref(null);
const inputNewFolderVisible = ref(false);
const isNotNameFolderValide = ref(false)
const nameFolderValue = ref("")

// Surveille si le nom du fichier qu'on crée est valide
watch(nameFileValue, async (name) => {
  isNotNameFileValide.value =  !isNameFileValide(null,racine.id,name)
})

// Surveille si le nom du dossier qu'on crée est valide
watch(nameFolderValue, async (name) => {
  isNotNameFolderValide.value =  !isNameFolderValide(null,racine.id,name)
})


// Crée l'input pour saisir le nom du fichier à créer
const createNewFileRoot = () => {
  createNewElementRacine(racine,inputNewFile,inputNewFileVisible)
}

// Crée l'input pour saisir le nom du dossier à créer
const createNewFolderRoot = () => {
  createNewElementRacine(racine,inputNewFolder,inputNewFolderVisible)
  nextTick(() => scrollToBottom())
}

// Pour créer un fichier
const createFile = () => {
    if(isNameFileValide(null,racine.id,nameFileValue.value)){
        createElement(typeFile,inputNewFile,inputNewFileVisible,racine.id)
        nameFileValue.value = ""
        nextTick(() => scrollToBottom())
    }
}

// Pour créer un dossier
const createFolder = () => {
  if(isNameFolderValide(null,racine.id,nameFolderValue.value)){
     createElement(typeFolder,inputNewFolder,inputNewFolderVisible,racine.id)
     nameFolderValue.value = ""
  }
}


// Pour le déplacement des fichiers/répertoires à la racine
const onDropRoot = async (event)  => {
    if (!event.target.classList.contains("sidebar_content")) { // on vérifie que déplace le fichier/répertoire dans un espace vide de la sidebar (pas sur un fihcier)
        return
    }

    const element = JSON.parse(event.dataTransfer.getData("element"))
    const sourceRepId = event.dataTransfer.getData("sourceRepId")
    const typeElem = event.dataTransfer.getData("typeElem")

    if(sourceRepId === "null" || sourceRepId === null || parseInt(sourceRepId) === racine.id){ // on vérifie que le dossier n'est pas déjà à la racine
      return
    }
      
    if(typeElem === typeFile){
      await modifyFile(element.id,element.nom,element.contenu,racine.id)
    }else if(typeElem === typeFolder){
      await modifyFolder(element.id,element.nom,racine.id)
    }
    await refreshRacine()
}

// click souris
const handleClickOutside = (event) => {

  // si l'utilisateur clique ailleurs que sur l'input du nouveau fichier, on retire l'input
   const buttonFileDom = buttonNewFileRef.value?.getButtonDom?.() // récupère la valuer du bouton dans le composant Tooltip
  if(inputNewFile.value && !inputNewFile.value.contains(event.target) && !buttonFileDom.contains(event.target)) {
    inputNewFileVisible.value = false;
    nameFileValue.value = ""
  }

  // si l'utilisateur clique ailleurs que sur l'input du nouveau dossier, on retire l'input
  const buttonFolderDom = buttonNewFolderRef.value?.getButtonDom?.() // récupère la valuer du bouton dans le composant Tooltip
  if(inputNewFolder.value && !inputNewFolder.value.contains(event.target) && !buttonFolderDom.contains(event.target)) {
    inputNewFolderVisible.value = false;
    nameFolderValue.value = ""
  }
    
};

const sidebarStyle = computed(() => {
  return {
    width: sidebarWidth.value + "px",
    transform: props.menuFileOpen
      ? "translateX(0)"
      : `translateX(-${sidebarWidth.value}px)`
  }
})

const startResize = () => {
  isResizing.value = true
  document.body.style.cursor = "ew-resize"
  document.body.style.userSelect = "none"
  document.addEventListener("mousemove", resize)
  document.addEventListener("mouseup", stopResize)
}

const resize = (event) => {
  if (!isResizing.value) return
  
  const newWidth = event.clientX
  
  const minWidth = 120
  const maxWidth = 500
  
  if (newWidth >= minWidth && newWidth <= maxWidth) {
    sidebarWidth.value = newWidth
  }
}

const stopResize = () => {
  isResizing.value = false
  document.body.style.cursor = "default"
  document.body.style.userSelect = ""
  document.removeEventListener("mousemove", resize)
  document.removeEventListener("mouseup", stopResize)
}

// ---------------- Pour gérer la scroll bar


const scrollSpeed = 10        // vitesse du scroll
const scrollZoneSize = 40     // zone sensible en px (haut/bas)

// Pour que la scrollBar descende automatiquement vers le bas
const scrollToBottom = () => {
  const sidebar = document.querySelector(".sidebar_content");
  if (sidebar) {
    sidebar.scrollTop = sidebar.scrollHeight;
  }
}

const handleDragOver = (event) => {
  const sidebar = document.querySelector(".sidebar_content")
  if (!sidebar) return

  const rect = sidebar.getBoundingClientRect()
  const mouseY = event.clientY

  // Si souris proche du haut
  if (mouseY < rect.top + scrollZoneSize) {
    sidebar.scrollTop -= scrollSpeed
  }
  
  // Si souris proche du bas
  else if (mouseY > rect.bottom - scrollZoneSize) {
    sidebar.scrollTop += scrollSpeed
  }
}

// -------------------

// Pour les touches claviers
function keyboardShortcut(e) {

  // entrer pour créer un nouveau fichier dans la racine
  if ( e.key === "Enter" && inputNewFileVisible.value) {
    e.preventDefault()
    createFile()
  }

  // entrer pour créer un nouveau dossier dans la racine
  if ( e.key === "Enter" && inputNewFolderVisible.value) {
    e.preventDefault()
    createFolder()
  }
}

const clickContextMenu = (event) => {

    // Retire l'input pour créer un dossier à la racine
    inputNewFolderVisible.value = false
    // Retire l'input pour créer un fichier à la racine
    inputNewFileVisible.value = false
}


onMounted(() => {
  document.addEventListener('click', handleClickOutside);
  window.addEventListener("keydown", keyboardShortcut)
  document.addEventListener('contextmenu', clickContextMenu);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside);
  window.removeEventListener("keydown", keyboardShortcut)
  document.removeEventListener('contextmenu', clickContextMenu);
});

</script>


<style>

/*Sidebar pour les fichiers */

.sidebar_content > ul {
  padding: 0;  
  margin: 0;
}

.sidebar {
  position: fixed;
  left: 0;
  height: 100vh;
}

.sidebar_content {
  position: fixed;
  top: 49px;
  left:0;
  height: calc(100vh - 119px);;
  padding: 0px;
  padding-bottom: 70px;
  background-color: var(--color-gray-background);
  border-right: 1px solid var(--color-border);/*black;*/
  border-top: 1px solid var(--color-border)/*black*/;
  overflow-x: hidden;
  overflow-y: auto;
}

.sidebar_content.open {
  left: 0;
}

.sidebar_content button {
  width: 32px;
  height: 32px;
  cursor: pointer;
  background: none;
  border: none;
  padding: 0;
}

.div_newFolder img{
  width: 20px;
  height: 20px;
}

.div_newFolder{
  margin-top:5px;
  margin-left:8px;
  display: flex;
  align-items: center;
  gap: 5px;
}

.inputNewFile{
  margin-left: 10px;
}

/* Menu pour les actions sur les répertoires et fichiers (définis dans File.vue et Repertoire.vue) */
.menuRepertoire {
  position: absolute;
  background: white;
  border: 1px solid var(--color-border);
  border-radius: 4px;
  padding: 0;
  z-index: 1000;
  box-shadow: 0 2px 10px rgba(0,0,0,0.2);
}
.menuRepertoire ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.menuRepertoire li {
  padding: 8px 12px;
  cursor: pointer;
}
.menuRepertoire li:hover {
  background: var(--color-hover);
}

.menuRepertoireFinCategorie {
  border-bottom: solid 1px var(--color-border);
}

/* Pour modifier la largeur de la side bar */

.resizer {
  position: absolute;
  top: 0;
  right: 0;
  width: 8px;
  height: 100%;
  cursor: ew-resize;
  background-color: transparent;

  user-select: none;      
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}

.resizer:hover {
  background-color: rgba(0,0,0,0.1);
}

/* Pour les messages d'alerte lors de la créaton de fichier et de dossier */

.message-alerte-new-file-root{
  position: absolute;
  top:85%;
  width:88%;
  margin-top: 0;
  margin-left: 10px;
  z-index: 100;
  
  background-color: var(--color-deconnexion-border);
  border: solid 1px var(--color-deconnexion-text);
  color: black;
  font-size: small ;
  padding: 5px;
}

.message-alerte-new-folder-root{
  position: absolute;
  top:85%;
  width:88%;
  margin-top: 0;
  margin-left: 5px;
  margin-right: 10px;
  z-index: 100;
  
  background-color: var(--color-deconnexion-border);
  border: solid 1px var(--color-deconnexion-text);
  color: black;
  font-size: small ;
  padding: 5px;
}

</style>