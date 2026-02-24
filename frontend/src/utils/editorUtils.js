import { ref, reactive } from "vue"
import { getTree, modifyFile } from "./getData";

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

const openStateMap = new Map(); // Pour savoir quels dossiers sont ouvert lors d'une modif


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

// Ouvre un fichier
export const openFile = (file) => {
  if(idFileActive.value != file.id){ // Si le fichier n'est pas déjà actif

    saveFile(); // On sauvegarde le fichier actif avant de le fermer
    setCodeEditor(file.id) // ouvre le fichier dans l'éditeur
    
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
export const closeFile = (idFile) => {
  saveFile(idFile) // on sauvegarde le fichier avant de le fermer
  deleteFileListFilesOpen(idFile) // on le retire de la liste des fichiers ouverts

  const active = idFileActive.value === idFile
  if(active){ // Si le fichier qu'on veut fermer est actif
    if(listOpenFiles.value.length > 0){ // Soit on ouvre le dernier fichier ouvert
       openFile(listOpenFiles.value[listOpenFiles.value.length - 1])
    }else{ // Soit on ouvre le code par défaut
      idFileActive.value = null 
      editorInstance.setValue(codeDefault)
      isModifiedRef.value = false
    }
  }
}

// Insière un onglet de fichier avant un autre
export const insertBeforeFile = (fileToPlace,fileStatic) => {
  const indexStatic = indexListFileOf(fileStatic)
  if(indexStatic != -1){
    listOpenFiles.value.splice(indexStatic, 0, fileToPlace)
    setCodeEditor(fileToPlace.id)
  }
}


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

// Sauvegarde le code (par défaut, on sauvegarde le fichier actif)
export const saveFile = async (idFile = idFileActive.value) =>  {
  if(!isModifiedRef.value){
    return
  }

  isModifiedRef.value = false;
  if(idFile != null){ // un fichier est ouvert => on le sauvegarde
    const file = getFile(idFile)
    const newCode = editorInstance.getValue()
    await modifyFile(file.id,file.nom,newCode,file.idParent)
    await refreshRacine()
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

// Arrête l'exécution en cours
export const stoperCode = () => {
  if(isRunningRef.value){
    if (worker) {
      worker.terminate();
      addLog("Execution interrupted\n","info");
      worker = null;
      isRunningRef.value = false;
      // recrée le worker pour la prochaine exécution
      executeWorker();
    }
  }
}

// renvoie le code du fichier ouvert
export const getCodeActif = () => {
  if(idFileActive.value == null) return codeDefault

  return getFile(idFileActive.value).contenu
}


// renvoie vrai si un répertoire est un descendant d'un autre répertoire
export const isDescendant = (enfantPotentiel,parent) => {
    // Si le parent n'a pas d'enfant => faux
    if(!parent.folders || parent.folders.length === 0){
      return false
    }

    // On parcourt tous les enfants du parent
    for (const enfant of parent.folders){
      if(enfant.id == enfantPotentiel.id){ // on a trouvé l'enfantPotentiel
        return true
      }
      if(isDescendant(enfantPotentiel,enfant)){ // l'enfantPotentiel est un descendant de l'enfant
        return true
      }

    }
    return false // le répertoire n'a pas été trouvé parmi les descendants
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

// renvoie le nom du fichier actif
export const getNameFileActive = () => {
  return getFile(idFileActive.value).nom
}

// ---------- Fonctions utiles --------------

// Fonction pour changer le code dans l'éditeur

// retire un fichier de la liste des fichiers ouverts
const deleteFileListFilesOpen = (idFileDelete) => {
  listOpenFiles.value = listOpenFiles.value.filter(
    file => file.id !== idFileDelete
  )
}

const setCodeEditor = (idFile) => {
  const freshFile = getFile(idFile)
  if (editorInstance) {
    editorInstance.setValue(freshFile.contenu);
    idFileActive.value = idFile
  }
}

const indexListFileOf = (file) => {
  for(let i in listOpenFiles.value){
    if(file.id === listOpenFiles.value[i].id){
      return i
    }
  }
  return -1
}


// -----------------------------------------------------------
// ------------------ Données folders/files ------------------
// -----------------------------------------------------------


export let racine = reactive({
  id: null,
  nom: "",
  ouvert: false,
  files: [],
  folders: []
});

// Met à jour la racine avec les données de la db
getTree(1).then(tree => {
  fermerTousLesDossiers(tree)
  tree.ouvert = true
  Object.assign(racine, tree)
}).catch(err => console.error(err));

// Fonction pour trouver un fichier par id
export function getFile(id) {
    return getFileAux(racine, id)
}

function fermerTousLesDossiers(dossier) {
  if (!dossier) return;

  dossier.ouvert = false;

  if (dossier.folders && dossier.folders.length) {
    dossier.folders.forEach(sousDossier => fermerTousLesDossiers(sousDossier));
  }
}

// mets à jour racine quand on modifie le gestionnaire de fichier
export const refreshRacine = async () => {
  try {
    saveOpenState(racine);

    const tree = await getTree(1);

    updateFolders(racine, tree);

    restoreOpenState(racine);

  } catch (err) {
    console.error('Erreur lors du refresh de racine :', err);
  }
};



// mets chaque répertoire à jour
function updateFolders(targetFolder, sourceFolder) {
  // Mettre à jour les propriétés simples
  targetFolder.id = sourceFolder.id;
  targetFolder.nom = sourceFolder.nom;

  targetFolder.files.splice( 0, targetFolder.files.length, ...(sourceFolder.files || []) );

  if (!targetFolder.folders) {
    targetFolder.folders = [];
  }

  // Créer une map des dossiers existants (id → objet réactif)
  const targetMap = new Map(
    targetFolder.folders.map(folder => [folder.id, folder])
  );

  const updatedFolders = [];

  (sourceFolder.folders || []).forEach(srcSub => {
    const existingFolder = targetMap.get(srcSub.id);

    if (existingFolder) {
      // Dossier déjà présent → mise à jour récursive
      updateFolders(existingFolder, srcSub);
      updatedFolders.push(existingFolder);
    } else {
      // Nouveau dossier → le rendre réactif
      updatedFolders.push(makeReactive(srcSub));
    }
  });

  // Remplacer proprement le tableau pour conserver la réactivité
  targetFolder.folders.splice( 0, targetFolder.folders.length, ...updatedFolders );
}

// Permet de rendre un dossier réactif
function makeReactive(folder) {
  const reactiveNode = reactive({
    id: folder.id,
    nom: folder.nom,
    ouvert: folder.ouvert ?? false,
    files: folder.files ? folder.files.map(f => reactive(f)) : [],
    folders: folder.folders ? folder.folders.map(f => makeReactive(f)) : []
  });

  return reactiveNode;
}

// Pour sauvegarder les ouverts des dossiers

// Sauvegarder les dossier ouvert avant de maj racine
function saveOpenState(folder) {
  openStateMap.set(folder.id, folder.ouvert);
  folder.folders?.forEach(saveOpenState);
}

// modifie racine en indiquant quels dossiers doivent être ouvert
function restoreOpenState(folder) {
  if (openStateMap.has(folder.id)) {
    folder.ouvert = openStateMap.get(folder.id);
  }
  folder.folders?.forEach(restoreOpenState);
}

// Fonction pour trouver un fichier par id
function getFileAux(repertoire, id) {
    for (const fichier of repertoire.files) {
        if (fichier.id === id) return fichier;
    }

    for (const sous of repertoire.folders) {
        const trouve = getFileAux(sous, id);
        if (trouve) return trouve;
    }

    return null; // si non trouvé
}