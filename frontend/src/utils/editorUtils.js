import { ref } from "vue"
import { getFile, modifyFile } from "./getData";
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api.js';
import { openPopupSaveAsFile } from "./folderUtils";


// Pour l'éditeur
let editorInstance = null;
let isRunningRef = null;
let modelInstance = null;

const codeDefault = ``

// Pour la sauvegarde
let savedVersionIdInstance = null; // dernière version du code sauvegardé
export const isModifiedRef = ref(false) // indique si le code ouvert a été modifié

export const idFileActive = ref(null); // id fichier ouvert
export const listOpenFiles = ref([])


// Initialiser le module avec les références nécessaires
export function initEditorUtils({ editor, isRunning, model, savedVersionId }) {
  editorInstance = editor;
  isRunningRef = isRunning;
  modelInstance = model;
  savedVersionIdInstance = savedVersionId;

  editor.onDidChangeModelContent(() => { // pour garder à jour isModi
    isModifiedRef.value = isModified();
  })
}




// --------------------------------------------------------------------------------
// ---------------- Ouverture/Fermeture des fichiers dans l'éditeur----------------
// --------------------------------------------------------------------------------

// Ouvre un fichier
export const openFile = async (file) => {
  if(idFileActive.value != file.id && file.id != null){ // Si le fichier n'est pas déjà actif

    if(idFileActive.value!=null){
          await saveFile(); // On sauvegarde le fichier actif avant de le fermer
    }
    await setCodeEditor(file.id) // ouvre le fichier dans l'éditeur
    
    // réinitialise le numéro de version du code sauvegardé
    if (modelInstance) {
      savedVersionIdInstance = modelInstance.getAlternativeVersionId()
    }
    isModifiedRef.value = false
    
    if(!isFileOpen(file.id)){ // Si le fichier n'est pas déjà dans la liste des fichiers ouverts, on l'ajoute
        listOpenFiles.value.push(file)
    }

  }
}

// Ferme un fichier
export const closeFile = async (idFile) => {
  if(idFile != null){
      await saveFile(idFile) // on sauvegarde le fichier avant de le fermer
  }
  deleteFileListFilesOpen(idFile) // on le retire de la liste des fichiers ouverts

  const active = idFileActive.value === idFile
  if(active){ // Si le fichier qu'on veut fermer est actif
    if(listOpenFiles.value.length > 0){ // Soit on ouvre le dernier fichier ouvert
       await openFile(listOpenFiles.value[listOpenFiles.value.length - 1])
    }else{ // Soit on ouvre le code par défaut
      idFileActive.value = null 
      editorInstance.setValue(codeDefault)
      isModifiedRef.value = false
    }
  }
}

// Affiche le code d'un fichier dans l'éditeur
const setCodeEditor = async (idFile) => {
  if (editorInstance) {

    let newModel = await createModeleFile(idFile)
    modelInstance = newModel
    editorInstance.setModel(newModel);
    idFileActive.value = idFile
  }
}

// Crée un modèle avec 
const createModeleFile = async (idFile) => {
  const freshFile = await getFile(idFile)
  const language = getLanguageFile(freshFile.nom)
  const code = freshFile.contenu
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

// Quand un fichier est renommé, s'il est actif, et si son extension est devenue .py ou n'est plus .py, alors on change son modèle
export const adaptModel = (idFile,oldName,newName) => {
  if(idFileActive.value === idFile){ // Si le fichier est actif
    const oldExtension = getExtension(oldName)
    const newExtension = getExtension(newName)
    if(oldExtension != newExtension && (newExtension === ".py" || oldExtension === ".py")){ // Si les deux extensions sont différentes et si l'un des deux est .py, on mets à jour le modèle
      setCodeEditor(idFile)
    }
  }

}

// Renvoie l'extension d'un fichier
const getExtension = (nameFile) => {
  const indexExtension = nameFile.lastIndexOf('.');   // Cherche l'extension du nom du fichier
  return nameFile.slice(indexExtension);
}




// --------------------------------------------------------------
// ---------------- Gestion des fichiers ouverts ----------------
// --------------------------------------------------------------


// déplace un fichier dans listOpenFiles juste avant idTarget (id du fichier cible)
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
export const insertBeforeFile = (fileToPlace,fileStatic) => {
  const indexStatic = indexListFileOf(fileStatic)
  if(indexStatic != -1){
    listOpenFiles.value.splice(indexStatic, 0, fileToPlace)
    setCodeEditor(fileToPlace.id)
  }
}

// renvoie vrai si un fichier est dans la liste des fichiers ouverts
export const isFileOpen = (idFile) => {
  for(let i in listOpenFiles.value){
    if(listOpenFiles.value[i].id === idFile){
      return true
    }
  }
  return false
}

// Renvoie le nom du fichier actif
export const getFileActive = async () =>{
  if(idFileActive.value != null){
    const res = await getFile(idFileActive.value)
    return res 
  }else{
    return null
  }
}

// renvoie le code du fichier ouvert
export const getCodeActif = async () => {
  if (idFileActive.value == null) return codeDefault;

  const file = await getFile(idFileActive.value);
  return file.contenu;
};

export const getCodeModele = async (model = modelInstance) => {
  return model.getValue()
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

// retire un fichier de la liste des fichiers ouverts
const deleteFileListFilesOpen = (idFileDelete) => {
  listOpenFiles.value = listOpenFiles.value.filter(
    file => file.id !== idFileDelete
  )
}


// ---------------------------------------------------------
// ---------------- Sauvegarde des fichiers ----------------
// ---------------------------------------------------------

// Sauvegarde le code (par défaut, on sauvegarde le fichier actif)
export const saveFile = async (idFile = idFileActive.value) =>  {

  if(idFile != null){ // un fichier est ouvert => on le sauvegarde

     if(!isModifiedRef.value){ // Si pas de modification, on ne fait rien
      return
    }

    const file = await getFile(idFile)
    const newCode = editorInstance.getValue()
    await modifyFile(file.id,file.nom,newCode,file.idParent) // Modifie le fichier dans le serveur
    isModifiedRef.value = false; // Remet à false la variabel indiquant si le fichier actif a été modifié
    savedVersionIdInstance = modelInstance.getAlternativeVersionId(); // Mets à jour la dernière version de sauvegarde
  }else{
    openPopupSaveAsFile() // Ouvre la popup pour enregistrer sous le fichier
  }
}

// Réinitialise l'éditeur (changement d'utilisateur)
export const resetEditor = () => {
  listOpenFiles.value = []
  idFileActive.value = null
  isModifiedRef.value = false
  if (editorInstance) {
    editorInstance.setValue(codeDefault)
  }
}

// Renvoie vrai si le fichier a été modifié depuis la dernière sauvegarde
export const isModified = () => {
  if(!modelInstance || idFileActive.value==null) { // Si l'id du fichier actif est null, l'état de la modification sera toujours à false
    return false
  }else{
      return modelInstance.getAlternativeVersionId() !== savedVersionIdInstance
  }
}