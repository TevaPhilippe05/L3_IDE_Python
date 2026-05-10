import { reactive } from "vue";
import { getTree } from "./getData";

const openStateMap = new Map(); // Pour savoir quels dossiers sont ouvert lors d'une modif


// -----------------------------------------------------------
// ------------------ CRÉATION DE LA RACINE ------------------
// -----------------------------------------------------------

export let racine = reactive({
  id: null,
  nom: "",
  ouvert: false,
  files: [],
  folders: []
});

// initialise la racine avec les données du serveur
getTree().then(tree => {
  fermerTousLesDossiers(tree)
  tree.ouvert = true
  Object.assign(racine, tree)
}).catch(err => console.error(err));


function fermerTousLesDossiers(dossier) {
  if (!dossier) return;

  dossier.ouvert = false;

  if (dossier.folders && dossier.folders.length) {
    dossier.folders.forEach(sousDossier => fermerTousLesDossiers(sousDossier));
  }
}





// --------------------------------------------------------------
// ------------------ Mise à jour de la racine ------------------
// --------------------------------------------------------------


// mets à jour racine quand on modifie le gestionnaire de fichier
export const refreshRacine = async () => {
  try {
    saveOpenState(racine);

    const tree = await getTree();

    updateFolders(racine, tree);

    restoreOpenState(racine);

  } catch (err) {
    console.error('Erreur lors du refresh de racine :', err);
  }
};

// Sauvegarder les dossier ouvert avant de maj racine
function saveOpenState(folder) {
  openStateMap.set(folder.id, folder.ouvert);
  folder.folders?.forEach(saveOpenState);
}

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

// modifie racine en indiquant quels dossiers doivent être ouvert
function restoreOpenState(folder) {
  if (openStateMap.has(folder.id)) {
    folder.ouvert = openStateMap.get(folder.id);
  }
  folder.folders?.forEach(restoreOpenState);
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





// ------------------------------------------------------------
// ------------------- EST DOSSIER ENFANT ? -------------------
// ------------------------------------------------------------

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


// ---------------------------------------------
// -------------- GET FILE RACINE --------------
// ---------------------------------------------


// Fonction pour trouver un fichier par id dans la racine initialisé plus haut (réactive)
export const getFileRacine =(id) => {
    return getFileRacineAux(racine, id)
}

// Fonction pour trouver un fichier par id
const getFileRacineAux = (folderParent, idFile) => {
  // cherche le fichier dans le dossier courant
    for (const fichier of folderParent.files) {
        if (fichier.id === idFile) return fichier;
    }

    // Cherche le fichier dans ses sous-repertoires
    for (const sous of folderParent.folders) {
        const trouve = getFileRacineAux(sous, idFile);
        if (trouve) return trouve;
    }

    return null; // si non trouvé
}


// -----------------------------------------------
// -------------- GET FOLDER RACINE --------------
// -----------------------------------------------

// Retourne un dossier (et ses sous-éléments) à partir de son id
export const getFolderRacine = (idFolder) => {
  if(idFolder === racine.id) return racine
  
  return getFolderRacineAux(racine, idFolder)
}

// trouve le dossier dans racine à partir de son id
const getFolderRacineAux = (folderParent, idFolder) => {
  // cherche le dossier dans le dossier courant
  for(const folder of folderParent.folders) {
    if(folder.id === idFolder) return folder
  }

  // cherche le dossier dans les sous-repertoires
  for(const sous of folderParent.folders) {
    const trouve = getFolderRacineAux(sous, idFolder);
    if(trouve) return trouve
  }

  return  null
}

