import { shallowRef, ref, toRaw, nextTick } from "vue"
import { modifyFile } from "./getData";
import { verificationSauvegarde } from "./popupUtils"; 
import { createModeleFile, isFileOpenInEditor, listOpenFiles, idFileActive, setIsModified, getIsModifiedFileActive, getExtension } from "./listOpenFilesUtils";
import { getVersionFileActive, deleteFileListFilesOpen, isFileOpen, getFileInListFileOpen, addEndListOpenFiles, setFileOpen, getSavedVersionFileActive } from "./listOpenFilesUtils";
import { openPopupSaveAsFile } from "./popupUtils";


let editorInstance = null; // Instance de l'éditeur

const modelDefault = shallowRef(null) // modèle de l'éditeur par défaut

export const codeDefault = `` // code qui apparaît dans l'éditeur quand aucun fichier n'est ouvert

export const isAutomaticSaveActive = ref(false) // indique si la sauvegarde automatique est activée

export const fullScreenActive = ref(false) // indique si l'éditeur est en mode plein écran


// Initialiser le module avec les références nécessaires
export function initEditorUtils({ editor }) {
  editorInstance = editor

  editor.onDidChangeModelContent(() => { // est appelé quand on modifie le contenu de l'éditeur
    if(idFileActive.value != null){
      setIsModified(isModified())      // indique que le fichier actif a été modifié
    }
  })
}




// --------------------------------------------------------------------------------
// ---------------- Ouverture/Fermeture des fichiers dans l'éditeur----------------
// --------------------------------------------------------------------------------

// Ouvre un fichier
export const openFile = async (file) => {
  if(idFileActive.value != file.id && file.id != null && isFileExtensionValide(file.nom)){ // Si le fichier n'est pas déjà actif

    if(modelDefault.value != null){
          const code = await getCodeModele()
          if(code != ""){ // vérifie s'il y a du code à enregistrer dans le fichier par défaut
            await openPopupSaveAsFile(true) // Ouvre la popup pour enregistrer sous le fichier et attend que la popup soit fermée
          }
          modelDefault.value = null // on met à null le modèle par défaut s'il n'est pas null
    }

    if(idFileActive.value != null ){
      if(isAutomaticSaveActive.value){ // si la sauvegarde automatique est activée
          await saveFile() // on sauvegarde le fichier ouvert actif avant qu'il soit fermée
      }
    }


    let fileOpen;
    if (!isFileOpen(file.id)) { // Si le fichier n'est pas déjà dans la liste des fichiers ouverts
      fileOpen = await addEndListOpenFiles(file);
    } else { // s'il est déjà ouvert, on le récupère juste
      fileOpen = getFileInListFileOpen(file.id);
    }

    await setCodeEditor(fileOpen) // ouvre le fichier dans l'éditeur

  }
}

// Ferme un fichier
export const closeFile = async (idFile, openPopupUnsavedChangesFile=true) => {
  if(idFile != null){
    if(isAutomaticSaveActive.value){ // si la sauvegarde automatique est activée
       await saveFile(idFile) // on sauvegarde le fichier avant de le fermer
    }else if(openPopupUnsavedChangesFile){ // On demande à l'utilisateur de sauvegarder le fichier uniquement si le fichier n'est pas en train d'être supprimé
        const confirmFileClose = await verificationSauvegarde(idFile) // on attend que l'utilisateur fasse son choix avant de continuer
        if(!confirmFileClose) return
    }
  }
  deleteFileListFilesOpen(idFile) // on le retire de la liste des fichiers ouverts

  const active = idFileActive.value === idFile
  if(active){ // Si le fichier qu'on veut fermer est actif
    if(listOpenFiles.value.length > 0){ // Soit on ouvre le dernier fichier ouvert
       await openFile(listOpenFiles.value[listOpenFiles.value.length - 1])
    }else{ // Soit on ouvre le code par défaut
      idFileActive.value = null 
      await openDefaultFile()
    }
  }
}

// demande ) l'utilisateur s'il veut sauvegarder les fichiers ouverts modifiés avant de se déconnecter
export const closeAllFileOpen = async()=> {

  for(const i in listOpenFiles.value){
    await verificationSauvegarde(listOpenFiles.value[i].id)
  }
}

// Change le code affiché dans l'éditeur
export const setCodeEditor = async (file) => { 
  if (editorInstance) {

    editorInstance.setModel(toRaw(file.model)); // Ajoute le modèle dans l'éditeur
    idFileActive.value = file.id // mets à jour l'id du fichier ouvert dans l'éditeur
  }
}

// change le code affiché dans l'éditeur à partir d'un id de fichier ouvert
const setCodeEditorWithIdFile = async (idFile) =>{
  if(isFileOpen(idFile)){ // vérifie que le fichier correspondant est bien ouvert
    const file = getFileInListFileOpen(idFile)
    await setCodeEditor(file)
  }
}

// ouvre le 'fichier' par défaut
export const openDefaultFile = async () =>{
  if(!isFileOpenInEditor()){ // Si aucun fichier n'est ouvert
    if(modelDefault.value == null){ // si aucun modèle par défaut n'a été créé, on le crée
      modelDefault.value = await createModeleFile() // créer le modèle par défaut
    }
    editorInstance.setModel(modelDefault.value) // ajoute le modèle par défaut dans l'éditeur
  }else{ // sinon on ouvre le fichier actif
    await setCodeEditorWithIdFile(idFileActive.value)
  }
}

export const resetModelDefault = async() => {
  // Réinitialise le code contenu dans le modèle par défaut
  modelDefault.value = await createModeleFile()
  if (editorInstance) editorInstance.setModel(modelDefault.value)
}


export const getCodeModele = async () => {
  return editorInstance.getModel().getValue()
}


// ---------------------------------------------------------
// ---------------- Sauvegarde des fichiers ----------------
// ---------------------------------------------------------

// Sauvegarde le code (par défaut, on sauvegarde le fichier actif)
export const saveFile = async (idFile = idFileActive.value) =>  {
  if(idFile != null){ // un fichier est ouvert => on le sauvegarde

    if(!getIsModifiedFileActive(idFile)) return // Si pas de modification, on ne fait rien
     
    const file = getFileInListFileOpen(idFile) // récupère le fichier à sauvegarder

    if(!file) return null // sécurité

    const newCode = toRaw(file.model).getValue() // récupère le nouveau code
    await modifyFile(file.id,file.nom,newCode,file.idParent) // Modifie le fichier dans le serveur
    setIsModified(false,idFile) // Remet à false la variable indiquant si le fichier actif a été modifié
    setFileOpen(file.id,file.model.getAlternativeVersionId(),false) // mets à jours le contenu du fichier
  }else{
    openPopupSaveAsFile() // Ouvre la popup pour enregistrer sous le fichier
  }
}

// Réinitialise l'éditeur (changement d'utilisateur)
export const resetEditor = async () => {
  listOpenFiles.value = []
  idFileActive.value = null
}

// Renvoie vrai si le fichier a été modifié depuis la dernière sauvegarde
export const isModified = () => {
  if(!editorInstance || idFileActive.value==null) { // Si l'id du fichier actif est null, l'état de la modification sera toujours à false
    return false
  }else{
      return getVersionFileActive !== getSavedVersionFileActive() // version du model actif est != version sauvegardé du model actif
  }
}




// --------------------------------------------------------------
// --------------- GESTION SAUVEGARDE AUTOMATIQUE ---------------
// --------------------------------------------------------------

// active ou désactive la sauvegarde automatique
export const toggleSaveAutomatic = () => {
  isAutomaticSaveActive.value = !isAutomaticSaveActive.value
}





// -------------------------------------------
// --------------- PLEIN ÉCRAN ---------------
// -------------------------------------------

// active ou désactive le mode plein écran
export const togglefullScreen = async (editor) => {
  fullScreenActive.value = !fullScreenActive.value

  await nextTick();    

  if (editor) {
    editor.layout();    // pour forcer monaco à recalculer la taille de l'éditeur
  }
}



// ------------------------------------------------------
// --------------- VERIFICATION EXTENSION ---------------
// ------------------------------------------------------

const isFileExtensionValide = (fileName) => {
  const extension = getExtension(fileName)
  return allowedExtensions.includes(extension)
}

// Listes des extensions autorisées pour ouvrir un fichier dans l'IDE
const allowedExtensions = [
  // Fichiers texte généraux
  '.txt', '.md', '.log', '.cfg', '.ini', '.env', '.csv', '.tex',

  // Fichiers de code
  '.js', '.ts', '.py', '.c', '.cpp', '.h', '.java', '.cs', '.go', 
  '.rb', '.php', '.rs', '.swift', '.kt', '.m', '.r', '.jl', '.dart',

  // Fichiers Web
  '.html', '.htm', '.css', '.scss', '.sass', '.less', '.json', '.xml', '.yml', '.yaml',

  // Scripts / automatisation
  '.sh', '.bat', '.cmd', '.ps1',

  // Bases de données / données
  '.sql', '.mdx',

  // Autres scripts et fichiers texte spécifiques
  '.make', '.dockerfile', '.gradle', '.gitignore', '.gitattributes'
];