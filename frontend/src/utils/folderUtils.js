import { ref, nextTick, watch } from "vue"
import { closeFile, getCodeModele, openFile, resetModelDefault } from "./editorUtils"
import { getFolder, addExtensionPython, addFolder, addFile, deleteFolder, deleteFile, modifyFolder, modifyFile, getFile, addStringBeforeExtension } from "./getData"
import { refreshRacine } from "./treeUtils"
import { isFileOpen, updateModel, getFileInListFileOpen } from "./listOpenFilesUtils"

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
export const saveAsBecauseModified = ref(false) // indique si la popup apparaît car le fichier a été modifié (pour ne pas perdre les données)


// Pour signaler qu'un fichier n'a pas été sauvegardé avant la suppression
export const popUpUnsavedChangesFileIsOpen = ref(false) // popup ouverte/fermée
export const potentionFileSave = ref(null)  // fichier a sauvegarder
export const fileCloseConfirmed = ref(null)  // indique si le fichier doit être fermé ou non

// Pour le copier coller
export const elementCopy = ref(null) // contient l'élément à copier
export const isElementCopy = ref(false) // indique si un fichier a été copié
export const isCutElement = ref(false) // indique que le fichier copié a été coupé
export const typeElementCopy = ref(null) // indique le type de l'élément copié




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
            const resModify = await modifyFile(element.id,newName,element.contenu,idParent)
            if(resModify.success){ // Si la modification a été un succès
                updateModel(element.id,element.nom,newName) // on mets à jour le modèle si l'extension à changé
            }
        }
        await refreshRacine()
        inputVisible.value = false // retire l'input
    }
}

// supprime un élément
export const deleteElement = async () => {
    if(typePotentialDeleteElement.value === typeFolder){ // Supprime le dossier si c'est un dossier
        await closeFileDelete(potentialDeleteElement.value) // ferme les fichiers enfants
        await deleteFolder(potentialDeleteElement.value.id) // supprime le dossier
    }else if(typePotentialDeleteElement.value === typeFile){ // Supprime le fichier si c'est un fichier
        await deleteFile(potentialDeleteElement.value.id)
    }
    await refreshRacine()
    if(isFileOpen(potentialDeleteElement.value.id)){ // Si le fichier est ouvert, on le ferme
        await closeFile(potentialDeleteElement.value.id) // supprime le fichier
    }
    closePopupDeleteElement() // On ferme la popup de suppression
}

const closeFileDelete = async (folder) => {
    const files = folder['files']
    for(const file of files){
         if (isFileOpen(file.id)) { // si le fichier est ouvert, on le ferme
            await closeFile(file.id);
        }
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
        await resetModelDefault() // réinisialise le modèle par défaut de l'éditeur (retire le code)
        const file = await getFile(res.id) // récupère le fichier créé
        openFile(file) // ouvre le fichier dans l'éditeur
    }
}




// --------------------------------------------------------------
// ------------------ COPIER / COLLER / COUPER ------------------
// --------------------------------------------------------------


// Copie un élément dans la ref fileCopy
export const copyElement = async(idElement, type) => {
    if(type == typeFile){
        elementCopy.value = await getFile(idElement) // Copie le fichier
        menuFileOpenId.value = null // ferme le menu du fichier
    }else if(type == typeFolder){
        elementCopy.value = await getFolder(idElement) // Copie le répertoire
        menuFolderOpenId.value = null // ferme le menu du dossier
    }
    isCutElement.value = false // indique que le fichier copié n'a pas été coupé
    isElementCopy.value = true // indique qu'un fichier a été copié (et qu'on peut donc le coller)
    typeElementCopy.value = type // indique le type de l'élément copié
}

// Coupe un élément (supprime et copie, y aura plus qu'à la coller ensuite)
export const cutElement = async(idElement, type) => {
    // COPIE l'élément
    if(type == typeFile){
        elementCopy.value = await getFile(idElement) // Copie le fichier
        menuFileOpenId.value = null // ferme le menu du fichier
    }else if(type == typeFolder){
        elementCopy.value = await getFolder(idElement) // Copie le répertoire
        menuFolderOpenId.value = null // ferme le menu du dossier
    }
    isCutElement.value = true // indique que le fichier copié a été coupé
    isElementCopy.value = true // indique qu'un fichier a été copié (et qu'on peut donc le coller)
    typeElementCopy.value = type // indique le type de l'élément copié

    // SUPPRIME l'élément
      if(type === typeFolder){ // Supprime le dossier si c'est un dossier
        await closeFileDelete(elementCopy.value) // ferme les fichiers enfants
        await deleteFolder(elementCopy.value.id) // supprime le dossier
    }else if(type === typeFile){ // Supprime le fichier si c'est un fichier
        await deleteFile(elementCopy.value.id) // supprime le fichier
    }
    await refreshRacine()
    if(isFileOpen(elementCopy.value.id)){ // Si le fichier est ouvert, on le ferme
        await closeFile(elementCopy.value.id, false)
    }

}

// Colle un élément préalablement copié dans le dossier cible
export const pasteElement = async(idFolder) => {
    menuFolderOpenId.value = false // ferme le menu du dossier

    let res;

    if(typeElementCopy.value == typeFile){ // Si l'élément est un fichier
        res = await pasteFile(elementCopy.value, idFolder, true)
    }else if(typeElementCopy.value == typeFolder){ // Si l'élément est un répertoire
        res = await pasteFolder(elementCopy.value, idFolder, true)
    }
    if(res.success && isCutElement.value){ // on a terminé de couper/coller, on maj les variables
       majElementCopy()
    }

    await refreshRacine() // met à jour la racine
}

export const majElementCopy = () => {
    isCutElement.value = false
    isElementCopy.value = false
    elementCopy.value = false
}

// colle un fichier dans un dossier
const pasteFile = async (fileCopy, idFolder, isFilePaste) => {
    let name
    if(isFilePaste && !isCutElement.value){ // si c'est le fichier qu'on copie/colle :
        name = addStringBeforeExtension(fileCopy.nom," Copy") // récupère le nom avec l'ajout de 'Copy'
    }else { // si c'est un enfant du dossier qu'on copie/colle :
        name = fileCopy.nom // récupère le nom
    }
    const codeFile = fileCopy.contenu // récupère le code
    let newName = name // variable pour ajouter (i) si besoin au nom

    let res = null // indique le résultat de la création de fichier
    let i = 0
    do{
        if(i>0){
            newName = addStringBeforeExtension(name,"("+i+")")
        }
        res = await addFile(newName,idFolder) // Crée le fichier dans le folder
        i++
    }while(!res.success && i<=100)

    if(res.success){ // seulement si l'ajout est un succès
        if(codeFile!=""){
            await modifyFile(res.id,newName,codeFile,idFolder) // Ajoute le code dans le fichier        
        }
    }

    return res
}

// Colle un dossier dans un autre dossier
const pasteFolder = async (folderCopy, idFolder, isFolderParentPaste) => {
    let name
    if(isFolderParentPaste && !isCutElement.value){
        name = folderCopy.nom + ' Copy' // récupère le nom avec 'copy' en plus
    }else{
        name = folderCopy.nom  // récupère le nom
    }
    const files = folderCopy.files // récupère ses fichiers enfants
    const folders = folderCopy.folders // récupère ses dossiers enfants
    let newName = name // nom du dossier qu'on créera


    let res = null // indique si la création du dossier a fonctionnée
    let i = 0
    do{
        if(i>0){
            newName = name + '('+i+')'
        }
        res = await addFolder(newName,idFolder) // crée le dossier
        i++
    }while(!res.success && i<=2)


    if(res.success){ // seulement si la création a fonctionné
        // On ajoute ses fichiers enfants
        for(const file of files){
            await pasteFile(file,res.id,false)
        }

        // On ajoute ses dossiers enfants
        for(const folder of folders){
            await pasteFolder(folder,res.id,false)
        }
    }

    return res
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
        menuHeight = 165 // taille approximatif du menu d'un fichier :)
  }else{
        menuHeight = 280 // taille approximatif du menu d'un dossier :)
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
export const openPopupSaveAsFile = async (isPopupUnsavecChanges = false) => {

    return new Promise((resolve) => {

    saveAsBecauseModified.value =isPopupUnsavecChanges // indique si la popup a été ouverte car on tente d'ouvrir un fichier alors que le fichier par défaut contient des données non sauvegardées
    popUpSaveAsIsOpen.value = true // ouvre la popup

    // crée un watcher pour détecter la fermeture de la popup
    const stopWatch = watch(popUpSaveAsIsOpen, (newVal) => {
      if (newVal === false) { // la popup a été fermée
        stopWatch()           // arrête le watcher
        resolve()             // résout la promesse
      }
    })
  })
}

// Ferme la popup pour supprimer un élément
export const closePopupSaveAsFile = () => {
  popUpSaveAsIsOpen.value = false // ferme la popup
  saveAsBecauseModified.value = false
}




// ---------------------------------------------------------------------------------
// ------------------ GESTION POPUP MODIFICATIONS NON ENREGISTRÉE -------------------
// ---------------------------------------------------------------------------------

// Ouvre la popup pour supprimer un élément
export const openPopupUnsavedChangesFile = (file) => {
   popUpUnsavedChangesFileIsOpen.value = true // ouvre la popup
   potentionFileSave.value = file // On ajoute le fichier a sauvegarder
}

// Ferme la popup pour supprimer un élément
export const closePopupUnsavedChangesFile = (isCloseFile) => {
  popUpUnsavedChangesFileIsOpen.value = false // ferme la popup
  potentionFileSave.value = null // on retire le fichier à sauvegarder
  fileCloseConfirmed.value = isCloseFile
}

// ouvre puis attend que la popup se ferme
export const verificationSauvegarde = (idFile, openPopup = true) => {


  return new Promise((resolve) => {
    const file = getFileInListFileOpen(idFile); // récupère le fichier

    if (!file.isModified || !openPopup) { // s'il n'a pas été modifié, on ouvre pas la popup
      resolve(true);
      return;
    }

    openPopupUnsavedChangesFile(file); // on ouvre la popup

    // On attend la fermeture de la popup
    const stopWatch = watch(
      () => popUpUnsavedChangesFileIsOpen.value,
      (val) => {
        if (!val) {        // la popup a été fermée
          stopWatch();     // on arrête d'attendre
          resolve(fileCloseConfirmed.value); 
        }
      }
    );
  });
};


// -----------------------------------------------------------------
// ------------------ DRAG DES FICHIERS/DOSSIERS -------------------
// -----------------------------------------------------------------


// se déclanche quand on saisi un élément
export function onDragStart(event, element, folderParent, type) {
    let copyElement = element
    if(type == typeFile || type == typeTab){ // si l'élement est un fichier, on envoie juste les informations nécessaires (pas model, isModified, savedVersion )
        copyElement = {
            "id" : element.id,
            "nom" : element.nom,
            "path" : element.path,
        }
    }else if(type == typeFolder) {
        copyElement = retireChampsInutilesEnfantsFolder(element)
    }
    event.dataTransfer.setData("element", JSON.stringify(copyElement)) // on converti en json l'element
    event.dataTransfer.setData("typeElem", type)
    if(folderParent != null){
        event.dataTransfer.setData("sourceRepId", folderParent.id)
    }else{
         event.dataTransfer.setData("sourceRepId", null)
    }
}


// Ne conserve que les champs utiles de folder et de ses enfants (sinon => erreur)
function retireChampsInutilesEnfantsFolder(folderParent) {
    let folderCopy = { // info de base du dossier
        "id" : folderParent.id,
        "nom" : folderParent.nom,
        "ouvert" : folderParent.ouvert
    }

    let newFiles = [] // recréer tous les fichier enfants du dossier
    for(const file of folderParent.files){
        newFiles.push(
            {
                 "id" : file.id,
                "nom" : file.nom,
                "path" : file.path,
            }
        )
    }
    folderCopy.files = newFiles

    let newFolders = [] // recréer tous les dossier enfants du dossier
    for(const folder of folderParent.folders){
        newFolders.push(retireChampsInutilesEnfantsFolder(folder))
    }
    folderCopy.folders = newFolders

    return folderCopy
}