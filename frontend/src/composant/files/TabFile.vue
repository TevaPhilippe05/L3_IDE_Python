<template>

<div 
    class="tabFile" 
    :class="{ active: idFileActive === file.id}"
    @click="openFile(file)"
    @drop="onDrop($event)"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    draggable="true"
    @dragstart="onDragStart($event, file, null,typeTab)"
    ref="tabFileRef"
>
    <span 
        class="contenuTabFile"
        :class="{ fileModified : isModifiedFile}"
    >
        {{ fileName }}
    </span>
    <button @click.stop="closeFile(file.id)">
        <img src="/rss/close_icone.png" />
    </button>
</div>

</template>

<script setup>
import { ref, computed } from "vue";
import { openFile, closeFile  } from "../../utils/editorUtils";
import { onDragStart, typeTab, typeFile } from "../../utils/folderUtils";
import { getFileRacine } from "../../utils/treeUtils";
import { idFileActive, getFileInListFileOpen, insertBeforeFile, isFileOpen, moveOpenFile } from "../../utils/listOpenFilesUtils";

const { file } = defineProps({
  file: Object
});

const tabFileRef = ref(null)

// surveille le nom du fichier
const fileName = computed(() => {
    const filetmp = getFileRacine(file.id)
    if(filetmp != null){
        return filetmp.nom
    }else{
        return ""
    }
})

// surveille la modification du fichier
const isModifiedFile = computed(() => {
  const fileOpen = getFileInListFileOpen(file.id)
  return fileOpen ? fileOpen.isModified : false
})

const onDragOver = (event) => {
  event.preventDefault(); // Obligatoire pour autoriser le drop
  tabFileRef.value.classList.add("drag-over"); // Ajoute une classe 
};

const onDragLeave = () => {
  tabFileRef.value.classList.remove("drag-over"); // retire la classe 
};

// Pour déplacer un onglet dans la barre d'onglet
const onDrop = (event) => {
    tabFileRef.value.classList.remove("drag-over"); // On retire la classe drag-over
    const typeElem = event.dataTransfer.getData("typeElem")
    const element = JSON.parse(event.dataTransfer.getData("element")) // on retransforme element en objet
    const idElement = element.id

    if( idElement!=file.id && (typeElem === typeTab || typeElem === typeFile) ){
        if(isFileOpen(idElement)){ // Si le fichier est déjà ouvert
            moveOpenFile(idElement,file.id) // on déplace son onglet
        }else{
            insertBeforeFile(element,file); // on ouvre le fichier dans l'éditeur et on ajoute un onglet aux fichiers ovuerts
        }
    }

}

</script>

<style>

.tabFile{
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 5px;
    background-color: var(--color-gray-background);
    padding : 5px;
    margin : 0;
    border : 1px solid var(--color-border);
    border-right: none;
    cursor:pointer;
}

.tabFile:last-child {
  border-right: 1px solid var(--color-border);
}


.contenuTabFile{
    white-space: nowrap;
    user-select: none;
}

.fileModified{
    font-weight: bold;
}

.tabFile button {
    display: flex;
    align-items: center;
    background: none;
    border: none;
    border-radius: 5px;
    padding :0px;
    margin : 0;
}

.tabFile button:hover {
  background-color: var(--color-hover);
}

.tabFile button img {
    display: block;
    width: 22px;      
    height: 22px;
}

.active {
    background-color: white;
    border-bottom: none;
    border-top: 5px solid var( --color-blue-text);
    color: var(--color-blue-text)
}

.tabFile.drag-over { /* Quand on passe sur FileTab en saisissant un fichier */
  border-left : 5px solid var(--color-hover-file);
}

</style>