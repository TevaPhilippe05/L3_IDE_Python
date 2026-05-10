<template>

<li 
    v-if="!inputRenameFileVisible"
    :class="['fichiers', { resizing: isResizing, fichierAcitf: idFileActive===file.id, menu_file_open: menuFileOpenId===file.id }]"
    @click="openFile(file)"
    @contextmenu.prevent="openMenuFile($event)"
    draggable="true"
    @dragstart="onDragStart($event, file, repertoireParent,typeFile)"
    :style="{ pointerEvents: isResizing ? 'none' : 'auto' }"
> 
    {{ file.nom }}

</li>
<!-- Champ pour entrer le nouveau nom du fichier-->
<div  v-else class="input-new-name-container">
  <input
      v-model="renameValue"
      ref="inputRenameFile"
      type="text"
      name="renameFile"
      class="inputRenameFile"
      required
      minlength="1"
      size="10" 
      autocomplete="off"
  />
  <div v-if="isNotNameValide" class="message-alerte-new-name">
    Ce nom n'est pas valide.
  </div>
</div>

<!-- Menu pour les fichiers -->
<Teleport to="body">
    <div 
    v-if="file.id === menuFileOpenId" 
    ref = "menuFile"
    class="menuRepertoire"
    :style="{top:fileY + 'px', left:fileX + 'px'}">
        <ul>
            <li @click.stop="downloadFileFront(file.id)"  class="menuRepertoireFinCategorie">
              Exporter
            </li>
            <li @click.stop="copyElement(file.id, typeFile)">
              Copier
            </li>
            <li  @click.stop="cutElement(file.id, typeFile)"  class="menuRepertoireFinCategorie">
              Couper
            </li>
             <li @click.stop="createInputRenameFile">
              Renommer
            </li>
            <li @click.stop="openPopupDeleteFile">
              Supprimer
            </li>
        </ul>
    </div>
</Teleport>


</template>

<script setup>
import { openFile } from '../../utils/editorUtils';
import { isNameFileValide, cutElement, copyElement, typeFile, isResizing, onDragStart, renameElement, menuFolderOpenId, menuFileOpenId, openMenuElement, createInputRenameElement} from '../../utils/folderUtils'
import { watch, ref, onMounted, onBeforeUnmount } from "vue";
import { getFileBlob, downloadFileBlob } from '../../utils/getData';
import { openPopupDeleteElement } from '../../utils/popupUtils';
import { idFileActive } from '../../utils/listOpenFilesUtils';

const { file, repertoireParent } = defineProps({
    file: Object,
    repertoireParent: Object
});


// Pour le menu des fichier
const fileX = ref(0);
const fileY = ref(0);
const menuFile = ref(null);

// Pour renommer un fichier
const inputRenameFileVisible = ref(false)
const inputRenameFile = ref(null)
const renameValue = ref("")
const isNotNameValide = ref(false)

// Surveille si le nom du fichier qu'on renomme est valide ou non
watch(renameValue, async (newName) => {
  isNotNameValide.value =  !isNameFileValide(file.id,repertoireParent.id,newName) && inputRenameFileVisible
})

// ouvre la popup pour supprimer le fichier
const openPopupDeleteFile = () => {
  openPopupDeleteElement(menuFileOpenId,typeFile,file)
}

// Ouvre le menu du fichier
const openMenuFile = (event) => {
  openMenuElement(event,file.id,menuFileOpenId,fileX,fileY,menuFolderOpenId,typeFile)
}

// Affiche l'input pour renommer un fichier
const createInputRenameFile = () => {
  createInputRenameElement(inputRenameFile,inputRenameFileVisible,menuFileOpenId,file.nom)
}

// Renomme un fichier
const renameFile = () => {
  if(isNameFileValide(file.id,repertoireParent.id,renameValue.value)){
    renameElement(typeFile,inputRenameFile,inputRenameFileVisible,file,repertoireParent.id)
  }
}

// Ferme le menu du fichier
const closeMenu = () => {
  menuFileOpenId.value = null;
};

// télécharge le fichier sur l'ordinateur de l'utilsiateur
const downloadFileFront = async (idFile) => {
  closeMenu()
  const { blob, fileName } = await getFileBlob(idFile)
  downloadFileBlob(blob, fileName)
}

// click souris
const handleClickOutside = (event) => {

  // Si l'utilisateur clique ailleurs que sur le MENU FICHIER, on ferme le menu fichier
  if (menuFile.value && !menuFile.value.contains(event.target)) {
    menuFileOpenId.value = null;
  } 

  // Si l'utilisateur clique ailleurs que sur l'INPUT RENAME, on ferme le menu fichier
  if (inputRenameFile.value && !inputRenameFile.value.contains(event.target)  ) {
    inputRenameFileVisible.value = false;
  } 
};

// surveille les touches claviers
function keyboardShortcut(e) {

  // entrer pour renommer un fichier
  if ( e.key === "Enter" && inputRenameFile.value) {
    e.preventDefault()
    renameFile()
  }
}

// Surveille le click droit
const clickContextMenu = (event) => {

    inputRenameFileVisible.value = false  // Retire l'input pour renommer un fichier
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

.fichiers{
    user-select: none;
    padding: 4px;
    padding-left:8px;
    color: var(--color-text);
    cursor: pointer;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.fichiers:hover {
  background-color: var(--color-hover-file);
}

.menu_file_open{
   background-color: var(--color-hover-file);
}

.fichiers.resizing:hover {
  background-color: transparent;
}

.fichierAcitf {
  color: var(--color-blue-text);
  background-color: var(--color-hover);
}

.message-alerte-new-name{
  position: absolute;
  top:85%;
  width:81%;
  margin-top: 0;
  margin-left: 5px;
  z-index: 100;
  
  background-color: var(--color-deconnexion-border);
  border: solid 1px var(--color-deconnexion-text);
  color: black;
  font-size: small ;
  padding: 5px;
}

</style>