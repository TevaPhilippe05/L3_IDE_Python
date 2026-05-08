import * as monaco from 'monaco-editor/esm/vs/editor/editor.api.js';
import { ref, toRaw } from "vue"
import { getFileRacine } from "./treeUtils";
import { setCodeEditor, codeDefault } from "./editorUtils";
import { getFile } from "./getData";

export const listOpenFiles = ref([]) // liste des fichiers ouverts (dans les onglets)
export const idFileActive = ref(null); // id fichier ouvert actif (ouvert dans l'éditeur)



// ---------------------------------------------------------------------------
// ----------------- GESTION DE LA LISTE DE FICHIERS OUVERTS -----------------
// ---------------------------------------------------------------------------

// Ajoute un fichier en fin de listOpenFiles
export const addEndListOpenFiles = async (file) => {
    const newFile = await transformFileOpen(file)
    listOpenFiles.value.push(newFile)
    return newFile
}


// déplace un fichier déjà ouvert dans listOpenFiles juste avant idTarget (id du fichier cible)
export const moveOpenFile = (idToMove, idTarget = null) => {
  const fromIndex = listOpenFiles.value.findIndex(f => f.id === idToMove) // index du fichier à déplacer
  if (fromIndex === -1) return // le fichier à déplacer n'a pas été trouvé

  const [movedItem] = listOpenFiles.value.splice(fromIndex, 1) 

  //   // Si aucun fichier cible -> on met à la fin
  if (idTarget === null) {
    listOpenFiles.value.push(movedItem)
    return
  }

  const toIndex = listOpenFiles.value.findIndex(f => f.id === idTarget) // nouvel index
  if (toIndex === -1) {  // S'il le fichier cible n'est pas trouvé, on ajoute simplement le fichier à la fin
    listOpenFiles.value.push(movedItem)
    return
  }

  listOpenFiles.value.splice(toIndex, 0, movedItem) // Déplace le fichier dans la liste des fichiers ouverts à la bonne place
}

// Insière un onglet de fichier avant un autre
export const insertBeforeFile = async (fileToPlace,fileStatic) => {
  const newFileToPlace = await transformFileOpen(fileToPlace) // Ajoutes les informations manquantes dans le fichier à placer
  const indexStatic = indexListFileOf(fileStatic) // récupère l'index du fichier cible
  if(indexStatic != -1){ // Si le fichier cible existe
    listOpenFiles.value.splice(indexStatic, 0, newFileToPlace) // On ajoute le fichier à placer juste avant
    setCodeEditor(newFileToPlace)
  }
}

// retire un fichier de la liste des fichiers ouverts
export const deleteFileListFilesOpen = (idFileDelete) => {
  listOpenFiles.value = listOpenFiles.value.filter(
    file => file.id !== idFileDelete
  )
}

// Mets à jour l'un des fichiers ouverts (notamment quand il est modifié par l'utilisateur via son code python)
export const refreshOpenFile = async (idFile) => {
  const file = getFileInListFileOpen(idFile)
  if (!file) return  // le fichier n'est pas ouvert, rien à faire

  // Récupère le contenu frais depuis le serveur
  const freshFile = await getFile(idFile)
  if (!freshFile) return

  // Détruit l'ancien modèle
  toRaw(file.model).dispose()

  // Met à jour le fichier dans la liste
  const model = await createModeleFile(file.id) // Crée le modèle
  file.model =  model
  file.savedVersion = model.getAlternativeVersionId() // récupère la version du code courante
  file.isModified = false
}

// ----------------------------------------------------------
// ----------------- FONCTIONS SUR LA LISTE -----------------
// ----------------------------------------------------------


// renvoie vrai si un fichier est dans la liste des fichiers ouverts
export const isFileOpen = (idFile) => {
  for(let i in listOpenFiles.value){
    if(listOpenFiles.value[i].id === idFile){
      return true
    }
  }
  return false
}

export const isFileOpenInEditor = () => {
  return listOpenFiles.value.length > 0
}

// Quand un fichier est renommé, s'il est actif, et si son extension est devenue .py ou n'est plus .py, alors on change son modèle
export const updateModel = (idFile,oldName,newName) => {
  if(isFileOpen(idFile)){ // Si le fichier est actif
    const oldExtension = getExtension(oldName)
    const newExtension = getExtension(newName)
    if(oldExtension != newExtension && (newExtension === ".py" || oldExtension === ".py")){ // Si les deux extensions sont différentes et si l'un des deux est .py, on mets à jour le modèle
      const newLanguage = getLanguageFile(newName)
      const file = getFileInListFileOpen(idFile)
      monaco.editor.setModelLanguage(toRaw(file.model), newLanguage) // change la langue dans le modèle du fichier
    }
  }

}


// ------------------------------------------
// ----------------- GETTER -----------------
// ------------------------------------------


// Renvoie le fichier à partir de son id
export const getFileInListFileOpen = (idFile) => {
  return listOpenFiles.value.find(f => f.id === idFile) || null
}

// Renvoie le fichier actif à partir de son id
export const getFileActive = () => {
    const file = getFileRacine(idFileActive.value)
    return file
}

// Renvoie le numéro de la dernière version sauvegardé du fichier ouvert dans l'éditeur
export const getSavedVersionFileActive = () => {
    const file = getFileInListFileOpen(idFileActive.value)
    return file.savedVersion
} 

// Renvoie le booléen indiquant si le fichier ouvert dans l'éditeur a été modifié
export const getIsModifiedFileActive = (idFile = idFileActive.value) => {
    if(idFile==null) return false

    const file = getFileInListFileOpen(idFile)

    if(!file) return false
    
    return file.isModified
    
}

export const getVersionFileActive = () => {
    const file = getFileInListFileOpen(idFileActive)
    return file.model.getAlternativeVersionId()
}




// ------------------------------------------
// ----------------- SETTER -----------------
// ------------------------------------------

// Mets à jour un fichier de la liste
export const setFileOpen = (idFile, savedVersion, isModified) => {
    const file = getFileInListFileOpen(idFile)
    
    if (!file) return
    
    file.savedVersion = savedVersion
    file.isModified = isModified
}

// Modifie la valeur isModified du fichier ouvert actif
export const setIsModified = (isModified, idFile = idFileActive.value) => {
    const file = getFileInListFileOpen(idFile)
    file.isModified = isModified
}


// ----------------------------------------------------------
// -------------------- FONCTIONS UTILES --------------------
// ----------------------------------------------------------


// transforme le fichier ouvert pour qu'il ait le bon format
const transformFileOpen = async (file) => {
  if(!isFileOpen(file.id)){ // On mets à jour uniquement si le fichier n'a jamais été ouvert ou s'il est fermé
      const model = await createModeleFile(file.id) // Crée le modèle
      const savedVersion = model.getAlternativeVersionId() // récupère la version du code courante
      file.model = model // Ajoute le modèle 
      file.savedVersion = savedVersion // Ajoute le numéro de version sauvegardé
      file.isModified = false // Indique qu'il n'a pas subit de modification depuis la dernière sauvegarde
  }

    return file
}


// Crée un modèle avec 
export const createModeleFile = async (idFile=null) => {
  let language = "python"
  let code = codeDefault
  if(idFile != null){
    const freshFile = await getFile(idFile)
    language = getLanguageFile(freshFile.nom)
    code = freshFile.contenu
  }
  const model = monaco.editor.createModel(
    code,
    language,
  )
  return model
}

// Renvoie le language associé à un fichier (python ou p)
const getLanguageFile = (nameFile) => {
  const extension = getExtension(nameFile) // récupère l'extension

  if(extension === ".py"){
    return "python"
  }else{
    return "plaintext"
  }
}

// renvoie l'index d'un fichier dans la liste des fichiers ouverts
const indexListFileOf = (file) => {
  for(let i in listOpenFiles.value){
    if(file.id === listOpenFiles.value[i].id){
      return i
    }
  }
  return -1
}

// Renvoie l'extension d'un fichier
export const getExtension = (nameFile) => {
  const indexExtension = nameFile.lastIndexOf('.');   // Cherche l'extension du nom du fichier
  return nameFile.slice(indexExtension);
}
