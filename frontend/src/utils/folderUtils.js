import { ref, nextTick } from "vue"
import { isFileOpen, closeFile, adaptModel, getCodeModele, openFile } from "./editorUtils"
import { addExtensionPython, addFolder, addFile, deleteFolder, deleteFile, modifyFolder, modifyFile, getFile, addStringBeforeExtension } from "./getData"
import { refreshRacine } from "./treeUtils"

// Pour le gestionnaire de fichier
export const menuFolderOpenId = ref(null)
export const menuFileOpenId = ref(null)
export const typeFile = "file"
export const typeFolder = "folder"
export const typeTab = "tab"

// popup Supprimer
export const popUpDeleteisOpen = ref(false) // popup de suppression ouverte
export const potentialDeleteElement = ref(null) // Element (file or folder) qu'on veut supprimer
export const typePotentialDeleteElement = ref(null) // Type de l'élément

// Pour gérer la largeur de la sidebar
export const sidebarWidth = ref(140) // largeur de la sideBar
export const isResizing = ref(false) // indique si la largeur de la sideBar est en train d'être modifiée

// Pour enregistrer sous
export const popUpSaveAsIsOpen = ref(false) // popup de suppression ouverte




// -------------------------------------------------------------
// ------------------ POST/PUT/DELETE ELEMENT ------------------
// -------------------------------------------------------------

// Pour créer un fichier/dossier
export const createElement = async (type,input,inputVisible,idParent) => {
    const name = input.value.value;

    if(name != ""){
        if(type === typeFolder){
            await addFolder(name,idParent)
        }else if(type === typeFile){
            await addFile(name,idParent)
        }
        await refreshRacine()
        inputVisible.value = false;
    }
}

// Pour renommer un dossier/fichier
export const renameElement = async (type,input,inputVisible,element,idParent) => {
    const newName = input.value.value

    if(newName != ""){
        if(type === typeFolder){
            await modifyFolder(element.id,newName,idParent)
        }else if(type === typeFile){
            await modifyFile(element.id,newName,element.contenu,idParent)
            adaptModel(element.id,element.nom,newName)
        }
        await refreshRacine()
        inputVisible.value = false // retire l'input
    }
}

// supprime un élément
export const deleteElement = async () => {
    if(typePotentialDeleteElement.value === typeFolder){ // Supprime le dossier si c'est un dossier
        await closeFileDelete(potentialDeleteElement.value)
        await deleteFolder(potentialDeleteElement.value.id)
    }else if(typePotentialDeleteElement.value === typeFile){ // Supprime le fichier si c'est un fichier
        await deleteFile(potentialDeleteElement.value.id)
    }
    await refreshRacine()
    if(isFileOpen(potentialDeleteElement.value.id)){ // Si le fichier est ouvert, on le ferme
        await closeFile(potentialDeleteElement.value.id)
    }
    closePopupDeleteElement() // On ferme la popup de suppression
}

const closeFileDelete = async (folder) => {
    const files = folder['files']
    for(const file of files){
        await closeFile(file.id)
    }
    const sousFolders = folder['folders']
    for (const sousFolder of sousFolders){
        await closeFileDelete(sousFolder)
    }
}

// Enregistre sous un fichier
export const saveAsFile = async (nameFile) => {
    closePopupSaveAsFile() // on ferme la popup qui enregistre sous

    let nameFileExtenions = addExtensionPython(nameFile) // Si pas d'extension, ajoute ".py"
    const codeFile = await  getCodeModele(); // récupère le code du fichier

    let res = null // indique le résultat de la création de fichier
    let i = 0
    do{
        if(i>0){
            nameFileExtenions = addStringBeforeExtension(nameFile,"("+i+")")
        }
        res = await addFile(nameFileExtenions) // Crée le fichier
        i++
    }while(!res.success && i<=20)

    if(res.success){ // seulement si l'ajout est un succès
        if(codeFile!=""){
            await modifyFile(res.id,nameFileExtenions,codeFile,null) // Ajoute le code dans le fichier        
        }
        await refreshRacine() // met à jour la racine
        const file = await getFile(res.id) // récupère le fichier créé
        openFile(file) // ouvre le fichier dans l'éditeur
    }
}



// -----------------------------------------------------------
// ------------------ GESTION INPUT ELEMENT ------------------
// -----------------------------------------------------------

// fait apparaître l'input pour saisir le nom du nouveau dossier/fichier
export const createNewElement = async(input,inputVisible,repertoire,menuOpenId) => {
    repertoire.ouvert = true; // ouvre le menu courant
    inputVisible.value = true; // affiche l'input
    menuOpenId.value = null; // ferme le menu de l'élément
    await nextTick()
    input.value?.focus() // met le curseur directement dans l'input
}

// Crée l'input pour saisir le nom de l'élément à créer
export const createNewElementRacine = async (input,inputVisible) => {
  inputVisible.value = true // affiche l'input
  await nextTick()
  input.value.focus() // met le curseur directement dans l'input
}

// fait apparaître l'input pour renommer un dossier/fichier
export const createInputRenameElement = async (input, inputVisible, menuOpenId, name) => {
  inputVisible.value = true;  // affiche l'input
  menuOpenId.value = null;     // retire le menu de l'élément
  await nextTick();

  input.value.value = name;    // ajoute le nom de l'élément dans l'input

  const indexExtension = name.lastIndexOf('.');   // Cherche l'extension du nom du fichier
  
  if (indexExtension === -1) { // S'il n'y a pas d'extension, on place le curseur à la fin
    input.value.selectionStart = input.value.selectionEnd = name.length;
  } else { // Sinon on sélectionne tout avant le '.' de l'extension
    input.value.selectionStart = 0;
    input.value.selectionEnd = indexExtension;
  }

  input.value.focus(); // met le focus
}





// -----------------------------------------------------------
// ------------------ GESTION MENU ELEMENT -------------------
// -----------------------------------------------------------

// Ouvre le menu d'un fichier/répertoire
export const openMenuElement = (event, elemId, menuElemOpenId, x, y, menuCloseId, typeElem) => {
  // ferme le menu de l'autre élément
  menuCloseId.value = null

  // position initiale
  x.value = event.clientX
  y.value = event.clientY

  // hauteur estimée du menu (ou calculable dynamiquement)
  let menuHeight
  if(typeElem === typeFile){
        menuHeight = 80 // taille approximatif du menu d'un fichier :)
  }else{
        menuHeight = 160 // taille approximatif du menu d'un dossier :)
  }

  const viewportHeight = window.innerHeight // hauteur de l'écran

  // si le menu dépasse du bas de l'écran
  if (y.value + menuHeight > viewportHeight) {
    y.value = viewportHeight - menuHeight - 10 // remonte avec 10px de marge
    if (y.value < 0) y.value = 0 // évite de dépasser le haut
  }

  // ouvre le menu
  menuElemOpenId.value = elemId
};

// -----------------------------------------------------------
// ------------------ GESTION POPUP DELETE -------------------
// -----------------------------------------------------------

// Ouvre la popup pour supprimer un élément
export const openPopupDeleteElement = (menuOpenId,type,element) => {
   popUpDeleteisOpen.value = true // ouvre la popup
   menuOpenId.value = null; // ferme le menu de l'élément
   potentialDeleteElement.value = element // récupère l'élément
   typePotentialDeleteElement.value = type // récupère son type
}

// Ferme la popup pour supprimer un élément
export const closePopupDeleteElement = () => {
  popUpDeleteisOpen.value = false
  potentialDeleteElement.value = null
  typePotentialDeleteElement.value = null
}





// ---------------------------------------------------------------------
// ------------------ GESTION POPUP ENREGISTRER SOUS -------------------
// ---------------------------------------------------------------------

// Ouvre la popup pour supprimer un élément
export const openPopupSaveAsFile = () => {
   popUpSaveAsIsOpen.value = true // ouvre la popup
}

// Ferme la popup pour supprimer un élément
export const closePopupSaveAsFile = () => {
  popUpSaveAsIsOpen.value = false // ferme la popup
}




// -----------------------------------------------------------------
// ------------------ DRAG DES FICHIERS/DOSSIERS -------------------
// -----------------------------------------------------------------


// se déclanche quand on saisi un élément
export function onDragStart(event, element, repertoire, type) {
    event.dataTransfer.setData("element", JSON.stringify(element)) // on converti en json l'element
    event.dataTransfer.setData("typeElem", type)
    if(repertoire != null){
        event.dataTransfer.setData("sourceRepId", repertoire.id)
    }else{
         event.dataTransfer.setData("sourceRepId", null)
    }
}
