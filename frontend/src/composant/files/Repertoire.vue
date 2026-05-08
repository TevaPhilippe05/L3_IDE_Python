<template>

<li class="repertoire" >
    
    <div 
        v-if="!inputRenameFolderVisible"
        class="repertoire_name" 
        @click="repertoire.ouvert = !repertoire.ouvert"
        @contextmenu.prevent="openMenuFolder($event)"
        @dragover.prevent="isDragOver = true"
        @dragleave="isDragOver = false"
        :class="{ 'drag-over': isDragOver && !isResizing, menu_folder_open: menuFolderOpenId===repertoire.id }"
        :style="{ pointerEvents: isResizing ? 'none' : 'auto' }"
        @drop="onDrop($event, repertoire)"
        :draggable="!isRacine"
        @dragstart="onDragStart($event, repertoire, repertoireParent,typeFolder)"
    >

        <button class="chevronButton">
            <img :src="repertoire.ouvert ? '/rss/chevron_bas.png' : '/rss/chevron_droite.png'"/>
        </button>
        <span v-if="!isRacine"  class="repertoie_label">
            {{ repertoire.nom }}
        </span>
         <span v-else  class="repertoie_label">
            {{ currentUser.nom }}
        </span>


    </div>
    <!-- Champ pour entrer le nom du nouveau fichier-->
     <div
        v-else-if="!isRacine"
        class="repertoireRename"
     >
        <button class="chevronButton">
            <img src="/rss/chevron_droite.png" />
        </button>
        <input
            ref="inputRenameFolder"
            type="text"
            name="renameFolder"
            class="inputRenameFolder"
            required
            minlength="1"
            size="10" 
        />
    </div>

    <div 
        v-if="repertoire.ouvert"
        class="contenuRepertoire"
    > <!-- Affichage sous répertoires -->
        <Repertoire
            v-for="sousRep in repertoire.folders"
            :key="'folder-'+sousRep.id"
            :repertoire="sousRep"
            :repertoireParent="repertoire"
            :isRacine="false"
            :idParent="repertoire.id"
        />

        <!-- Champ pour entrer le nom du nouveau dossier-->
        <div
            v-if="inputnewFolderVisible"
            class="div_newFolder"
            ref="divNewFolder"
        >
            <img :src="'/rss/chevron_droite.png'" />
            <input
                ref="inputNewFolder"
                type="text"
                name="newFolder"
                required
                minlength="1"
                size="10" />
        </div>

         <!-- affichage des fichiers-->
        <File
            v-for="fichier in repertoire.files"
            :key="'file-'+fichier.id"  
            :file="fichier"
            :repertoireParent="repertoire"
        />

        <!-- Champ pour entrer le nom du nouveau fichier-->
        <input
            v-if="inputNewFileVisible"
            ref="inputNewFile"
            type="text"
            name="newFile"
            class="inputNewFile"
            required
            minlength="1"
            size="10" 
        />

    </div>

</li>


<!-- Menu pour les répertoires -->
 <Teleport to="body">
    <div 
    v-if="repertoire.id === menuFolderOpenId" 
    ref = "menuRep"
    class="menuRepertoire"
    :style="{top:repY + 'px', left:repX + 'px'}">
        <ul>
            <li @click.stop="createNewFile">
                Nouveau fichier
            </li>
            <li @click.stop="createNewFolder" class="menuRepertoireFinCategorie">
                Nouveau dossier
            </li>
            <li @click.stop="importFile()">
                Importer
            </li>
            <li @click.stop="downloadFolderFront(repertoire.id)"  class="menuRepertoireFinCategorie">
                Exporter
            </li>
            <li v-if="!isRacine" @click.stop="copyElement(repertoire.id,typeFolder)">
                Copier
            </li>
            <li  v-if="!isRacine" @click.stop="cutElement(repertoire.id,typeFolder)">
                Couper
            </li>
            <li
                :class="{ pasteInactive: !folderStickable, menuRepertoireFinCategorie: !isRacine}"
                @click.stop="folderStickable ? pasteElement(repertoire.id) : ''"
            >
                Coller
            </li>
              <li  v-if="!isRacine" @click.stop="createInputRenameFolder">
                Renommer
            </li>
            <li  v-if="!isRacine" @click.stop="openPopupDeleteFolder">
                Supprimer
            </li>
        </ul>
    </div>
</Teleport>

</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed, watch, nextTick } from "vue";
import { isDescendant, refreshRacine } from '../../utils/treeUtils.js';
import { cutElement, copyElement, pasteElement, isElementCopy, typeFile, typeFolder, isResizing, onDragStart, renameElement, menuFolderOpenId, createElement, menuFileOpenId, createInputRenameElement, openMenuElement, createNewElement } from '../../utils/folderUtils.js'
import { downloadFolder, modifyFile, modifyFolder } from '../../utils/getData.js';
import { openPopupDeleteElement, openPopupImportFile } from "../../utils/popupUtils.js";
import { currentUser } from "../../utils/auth.js";
import File from "./File.vue"

const props = defineProps({
  repertoire: Object,
  repertoireParent: Object,
  isRacine: Boolean,
  idParent: String,
});

const { repertoire, repertoireParent, isRacine, idParent } = props;

const isDragOver = ref(false); // indique si le répertoire courant est survolé lors d'un déplacement de fichier


// Pour le menu des repértoires
const repX = ref(0);
const repY = ref(0);
const menuRep = ref(null);

// Pour la création de fichiers
const inputNewFileVisible = ref(false);
const inputNewFile = ref(null);

// Pour la création de répertoires
const inputNewFolder = ref(null);
const inputnewFolderVisible = ref(false);

// Pour renommer un dossier
const inputRenameFolderVisible = ref(false)
const inputRenameFolder = ref(null)

// Surveille si un fichier peut être collé (a été copié)
const folderStickable = computed( () => {
    return isElementCopy.value
})

// si l'input pour créer un nouveau fichier est visible, on met le curseur dans l'input
watch(inputNewFileVisible, async (visible) => {
  if (visible) {
    await nextTick()
    inputNewFile.value?.focus() // met le curseur directement dans l'input
  }
})

// pareil pour les dossiers
watch(inputnewFolderVisible, async (visible) => {
  if (visible) {
    await nextTick()
    inputNewFolder.value?.focus() // met le curseur directement dans l'input
  }
})

// ouvre la popup pour delete le dossier
const openPopupDeleteFolder = () => {
    openPopupDeleteElement(menuFolderOpenId,typeFolder,repertoire)
}

// fait apparaître l'input pour renommer un dossier
const createInputRenameFolder = () => {
    createInputRenameElement(inputRenameFolder,inputRenameFolderVisible,menuFolderOpenId,repertoire.nom)
}

// fait apparaître l'input pour saisir le nom du nouveau dossier
const createNewFolder = () => {
    createNewElement(inputnewFolderVisible,repertoire,menuFolderOpenId)
}

// fait apparaître l'input pour saisir le nom du nouveau fichier
const createNewFile = () => {
    createNewElement(inputNewFileVisible,repertoire,menuFolderOpenId)
}

// Ouvre le menu du répertoire courant
const openMenuFolder = (event) => {
    openMenuElement(event,repertoire.id,menuFolderOpenId,repX,repY,menuFileOpenId,typeFolder)
}

// Pour créer un fichier
const createFile = () => {
    createElement(typeFile,inputNewFile,inputNewFileVisible,repertoire.id)
}

// Pour créer un dossier
const createFolder = () => {
    createElement(typeFolder,inputNewFolder,inputnewFolderVisible,repertoire.id)
}

// Pour renommer un dossier
const renameFolder = () => {
    renameElement(typeFolder,inputRenameFolder,inputRenameFolderVisible,repertoire,idParent)
}

// Pour télécharger le dossier dans l'ordinateur de l'utilisateur
const downloadFolderFront = (folderId) => {
    closeMenu()
    if(isRacine){ // exporter le dossier racine de l'utilisatuer
        downloadFolder(folderId,currentUser.value.nom)
    }else{
        downloadFolder(folderId)
    }
}

// Pour importer un fihcier dans le répertoire courrant
const importFile = () => {
    closeMenu()
    openPopupImportFile(repertoire.id)
}

// se déclanche quand on dépose un fichier ou dossier sur un dossier
const  onDrop = async (event, targetRepertoire) => {
    const element = JSON.parse(event.dataTransfer.getData("element")) // on retransforme element en objet
    const sourceRepId = event.dataTransfer.getData("sourceRepId")
    const typeElem = event.dataTransfer.getData("typeElem")
    const elemId = element.id
    const targetRepertoireId = targetRepertoire.id

    // Si l'élément qu'on déplace est un dossier, on le déplace uniquement si sa cible n'est pas lui-même, son dossier parent ou un dossier qu'il contient
     if(elemId!=targetRepertoireId && sourceRepId!=targetRepertoireId && !isDescendant(targetRepertoire,element)){
        if(typeElem === typeFile){
            await modifyFile(elemId,element.nom,element.contenu,targetRepertoireId)
        }else if(typeElem === typeFolder){
            await modifyFolder(elemId,element.nom,targetRepertoireId)
        }
        await refreshRacine()
    }

    isDragOver.value = false
}

// Ferme le menu et les inputs du dossier
const closeMenu = () => {
    menuFolderOpenId.value = null;
};

// click souris
const handleClickOutside = (event) => {

  // Si l'utilisateur clique ailleurs que sur le MENU DOSSIER , on ferme le menu dossier
  if (menuRep.value && !menuRep.value.contains(event.target)) {
    menuFolderOpenId.value = null;
  }

  // si l'utilisateur clique ailleurs que sur l'INPUT du nouveau FICHIER, on retire l'input
  if(inputNewFile.value && !inputNewFile.value.contains(event.target) ) {
    inputNewFileVisible.value = false;
  }

  // si l'utilisateur clique ailleurs que sur l'INPUT du nouveau DOSSIER, on retire l'input
  if(inputNewFolder.value && !inputNewFolder.value.contains(event.target)  ) {
    inputnewFolderVisible.value = false;
  }

   // Si l'utilisateur clique ailleurs que sur l'INPUT RENAME DOSSIER, on ferme le menu fichier
  if (inputRenameFolder.value && !inputRenameFolder.value.contains(event.target)  ) {
    inputRenameFolderVisible.value = false;
  } 
};

//  surveille les touches claviers
function keyboardShortcut(e) {

  // entrer pour créer un nouveau fichier dans la racine
  if ( e.key === "Enter" && inputNewFileVisible.value) {
    e.preventDefault()
    createFile()
  }

  // entrer pour créer un nouveau dossier dans la racine
  if ( e.key === "Enter" && inputnewFolderVisible.value) {
    e.preventDefault()
    createFolder()
  }

  // entrer pour renommer un dossier
  if ( e.key === "Enter" && inputRenameFolder.value) {
    e.preventDefault()
    renameFolder()
  }
}

// Surveille le click droit
const clickContextMenu = (event) => {

    inputNewFileVisible.value = false     // Retire l'input pour créer un fichier
    inputnewFolderVisible.value = false   // Retire l'input pour créer un dossier
    inputRenameFolderVisible.value = false // Retire l'input pour renommer un dossier
}


onMounted(() => {
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('contextmenu', clickContextMenu);
    window.addEventListener("keydown", keyboardShortcut)
    document.addEventListener('scroll', closeMenu, true); 
});

onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside);
    document.removeEventListener('contextmenu', clickContextMenu);
    window.removeEventListener("keydown", keyboardShortcut)
    document.removeEventListener('scroll', closeMenu, true);
});

</script>

<style>

li {
    list-style: none;
    margin:0;
    padding:0;
}

.repertoire {
    margin: 0;
    box-sizing: border-box;
}

.repertoire > ul > li {
    cursor: pointer;
}

.repertoire > ul {
  padding: 0;  
  margin: 0;
}

.repertoie_label{
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    min-width: 0;
    flex: 1;    
}

.repertoire_name{
    display: flex;
    align-items: center;
    cursor: pointer;
    user-select: none;
    transition: background 0.2s;
    width: 100%;
    min-width: 0;
}

.repertoire_name.drag-over {
  background-color: var(--color-hover-file);
}

.repertoire_name:hover {
  background-color: var(--color-hover-file);
}

.menu_folder_open{
    background-color: var(--color-hover-file);
}

.chevronButton {
  width: 20px;
  height: 20px;
  padding: 0;
  margin-right: 2px;
  margin:0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chevronButton img {
  width: 18px;
  height: 18px;
  display: block;
}

.contenuRepertoire{
    border-left: 1px solid var(--color-border);/*rgb(124, 123, 123);*/
    box-sizing: border-box;
    padding-left: 5px;
    margin-left: 15px;
}

.repertoireRename{
    display: flex;
    align-items: center;
}

.pasteInactive{
    color : rgb(124, 123, 123);
}

</style>