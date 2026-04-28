import { ref, watch } from "vue"
import { getFileInListFileOpen } from "./listOpenFilesUtils"
import { potentialDeleteElement, typePotentialDeleteElement  } from "./folderUtils"

// Pour enregistrer sous
export const popupSaveAsIsOpen = ref(false) // popup de suppression ouverte
export const saveAsBecauseModified = ref(false) // indique si la popup apparaît car le fichier a été modifié (pour ne pas perdre les données)

// Pour signaler qu'un fichier n'a pas été sauvegardé avant la suppression
export const popupUnsavedChangesFileIsOpen = ref(false) // popup ouverte/fermée
export const potentialFileSave = ref(null)  // fichier a sauvegarder
export const fileCloseConfirmed = ref(null)  // indique si le fichier doit être fermé ou non

// popup Supprimer
export const popupDeleteIsOpen = ref(false) // popup de suppression ouverte

// Pour Importer un fichier
export const popupImportIsOpen = ref(false) // Indique si la popup pour importer un fichier est ouverte ou non
export const idFolderParentImportFile = ref(false) // dossier parent du fichier à importer



// ---------------------------------------------------------------------
// ------------------ GESTION POPUP ENREGISTRER SOUS -------------------
// ---------------------------------------------------------------------

// Ouvre la popup pour supprimer un élément
export const openPopupSaveAsFile = async (isPopupUnsavecChanges = false) => {

    return new Promise((resolve) => {

    saveAsBecauseModified.value =isPopupUnsavecChanges // indique si la popup a été ouverte car on tente d'ouvrir un fichier alors que le fichier par défaut contient des données non sauvegardées
    popupSaveAsIsOpen.value = true // ouvre la popup

    // crée un watcher pour détecter la fermeture de la popup
    const stopWatch = watch(popupSaveAsIsOpen, (newVal) => {
      if (newVal === false) { // la popup a été fermée
        stopWatch()           // arrête le watcher
        resolve()             // résout la promesse
      }
    })
  })
}

// Ferme la popup pour supprimer un élément
export const closePopupSaveAsFile = () => {
  popupSaveAsIsOpen.value = false // ferme la popup
  saveAsBecauseModified.value = false
}





// ---------------------------------------------------------------------------------
// ------------------ GESTION POPUP MODIFICATIONS NON ENREGISTRÉE -------------------
// ---------------------------------------------------------------------------------

// Ouvre la popup pour supprimer un élément
const openPopupUnsavedChangesFile = (file) => {
   popupUnsavedChangesFileIsOpen.value = true // ouvre la popup
   potentialFileSave.value = file // On ajoute le fichier a sauvegarder
}

// Ferme la popup pour supprimer un élément
export const closePopupUnsavedChangesFile = (isCloseFile) => {
  popupUnsavedChangesFileIsOpen.value = false // ferme la popup
  potentialFileSave.value = null // on retire le fichier à sauvegarder
  fileCloseConfirmed.value = isCloseFile
}

// ouvre puis attend que la popup se ferme
export const verificationSauvegarde = (idFile) => {


  return new Promise((resolve) => {
    const file = getFileInListFileOpen(idFile); // récupère le fichier

    if (!file.isModified) { // s'il n'a pas été modifié, on ouvre pas la popup
      resolve(true);
      return;
    }

    openPopupUnsavedChangesFile(file); // on ouvre la popup

    // On attend la fermeture de la popup
    const stopWatch = watch(
      () => popupUnsavedChangesFileIsOpen.value,
      (val) => {
        if (!val) {        // la popup a été fermée
          stopWatch();     // on arrête d'attendre
          resolve(fileCloseConfirmed.value); 
        }
      }
    );
  });
};





// -----------------------------------------------------------
// ------------------ GESTION POPUP DELETE -------------------
// -----------------------------------------------------------

// Ouvre la popup pour supprimer un élément
export const openPopupDeleteElement = (menuOpenId,type,element) => {
   popupDeleteIsOpen.value = true // ouvre la popup
   menuOpenId.value = null; // ferme le menu de l'élément
   potentialDeleteElement.value = element // récupère l'élément
   typePotentialDeleteElement.value = type // récupère son type
}

// Ferme la popup pour supprimer un élément
export const closePopupDeleteElement = () => {
  popupDeleteIsOpen.value = false
  potentialDeleteElement.value = null
  typePotentialDeleteElement.value = null
}



// -----------------------------------------------------------
// ------------------ GESTION POPUP IMPORT -------------------
// -----------------------------------------------------------

// Ouvre la popup pour importer un fichier
export const openPopupImportFile = (idFolder=null) => {
   popupImportIsOpen.value = true // ouvre la popup
   idFolderParentImportFile.value = idFolder
}

// Ferme la popup pour importer un fichier
export const closePopupImportFile = () => {
  popupImportIsOpen.value = false // ferme la popup
  idFolderParentImportFile.value = null
}