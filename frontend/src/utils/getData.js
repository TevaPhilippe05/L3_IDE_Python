const API = import.meta.env.VITE_API_URL;

import { ref, computed } from "vue";
import { currentUser } from "./auth"
export const user_id = computed(() => currentUser.value?.id ?? null)
//export const user_id = ref(1)

// --------------------------------------------
// ------------------- TREE -------------------
// --------------------------------------------

// Renvoie l'arbre complet d’un utilisateur
export async function getTree() {
  const res = await fetch(
    `${API}/tree.php?user_id=${user_id.value}&ts=${Date.now()}`,
    { method: "GET" }
  );

  if (!res.ok) {
    throw new Error(`Erreur lors du chargement de l'arbre : ${res.status}`);
  }

  return await res.json();
}





// ----------------------------------------------
// ------------------- FOLDER -------------------
// ----------------------------------------------


// Ajoute un dossier
export async function addFolder(nom, parent = null) {
  try {
    const res = await fetch(`${API}/folders.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ user_id: user_id.value, nom, parent })
    });

    if (!res.ok) throw new Error(`Erreur : ${res.status}`);

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Erreur addFolder :", err);
  }
}

// Supprime un dossier
export async function deleteFolder(id) {
  try {
    const res = await fetch(`${API}/folders.php`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ user_id: user_id.value, id })
    });

    if (!res.ok) throw new Error(`Erreur : ${res.status}`);

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Erreur deleteFolder :", err);
  }
}

// Modifier un dossier
export async function modifyFolder(id, nom,parent){
    try {
    const res = await fetch(`${API}/folders.php`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ user_id: user_id.value, id, nom, parent })
    });

    if (!res.ok) throw new Error(`Erreur : ${res.status}`);

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Erreur deleteFolder :", err);
  }
}


// renvoie un dossier
export async function getFolder(folderId) {
  const res = await fetch(
    `${API}/folders.php?user_id=${user_id.value}&id=${folderId}&ts=${Date.now()}`,
    { method: "GET" }
  );

  if (!res.ok) throw new Error(`Erreur : ${res.status}`);

  // Ici, data contient directement l'arborescence du dossier
  const data = await res.json();

  if (!data || !data.id) {
    throw new Error("Erreur serveur : dossier introuvable ou réponse invalide");
  }

  return data; // renvoie le dossier et ses enfants
}





// --------------------------------------------
// ------------------- FILE -------------------
// --------------------------------------------


// Ajoute un fichier
export async function addFile(nomTmp, parent = null) {
  const nom = addExtensionPython(nomTmp)
  try {
    const res = await fetch(`${API}/files.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ user_id: user_id.value, nom, parent })
    });

    if (!res.ok) throw new Error(`Erreur : ${res.status}`);

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Erreur addFolder :", err);
  }
}


// Supprime un fichier
export async function deleteFile( id) {
  try {
    const res = await fetch(`${API}/files.php`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ user_id: user_id.value, id })
    });

    if (!res.ok) throw new Error(`Erreur : ${res.status}`);

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Erreur deleteFolder :", err);
  }
}

// Déplacer un fichier
export async function modifyFile( id, nom,contenu,parent){
    try {
    const res = await fetch(`${API}/files.php`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ user_id: user_id.value, id, nom, contenu, parent })
    });

    if (!res.ok) throw new Error(`Erreur : ${res.status}`);

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Erreur deleteFolder :", err);
  }
}



// Renvoie un fichier
export async function getFile(fileId) {

  const res = await fetch(
    `${API}/files.php?user_id=${user_id.value}&id=${fileId}&ts=${Date.now()}`,
    { method: "GET" }
  );

  if (!res.ok) throw new Error(`Erreur : ${res.status}`);
  

  const data = await res.json();

  if (!data.success) {
    throw new Error(`Erreur serveur : ${data.error}`);
  }
  return data;
}





// ---------------------------------------------
// -------------- Fonction utiles --------------
// ---------------------------------------------


// vérifie si un nom de fichier a une extension
const hasExtension = (fileName) => {
  return fileName.includes('.') && fileName.lastIndexOf('.') !== 0;
}

// Ajoute l'extension
export const addExtensionPython = (fileName)=>  {
  if(!hasExtension(fileName)){
    return fileName + ".py"
  }else{
    return fileName
  }
}


// Ajoute 'txt' dans un nom de fichier juste avant l'extension
export const addStringBeforeExtension = (fileName,txt) => {
  if(hasExtension(fileName)){
    const indexExtension = fileName.lastIndexOf('.')
    const namePart = fileName.slice(0, indexExtension)
    const extPart = fileName.slice(indexExtension) // inclut le '.'
    return namePart + txt + extPart
  }else{
    const fileNameModified = fileName + txt
    return addExtensionPython(fileNameModified)
  }
}


// ---------------------------------------------
// ----------------- Contraintes ---------------
// ---------------------------------------------
//Ajoute un groupe de contraintes
export async function addContraintes(nom_constraint, lvl_contraintes) {
  try {
  const res = await fetch(`${API}/constraints.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nom_constraint, lvl_constraint:lvl_contraintes })
  });
  if (!res.ok) throw new Error(`Erreur : ${res.status}`);
  return await res.json();
  }catch(err){
    console.error("Erreur addContraintes : ", err);
  }
}

// Supprime un groupe de contrainte
export async function deleteContraintes(id_constraint){
  try{
    const res = await fetch(`${API}/constraints.php`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id_constraint})
  });
  if (!res.ok) throw new Error(`Erreur : ${res.status}`);
  const data = await res.json();
  return data;
  } catch(err){
    console.error("erreur deleteContraintes :", err);
  }
}

// Modifier un groupe de contraintes
export async function modifyContraintes(id_constraint, nom_constraint, lvl_contraintes){
  try{
      const res = await fetch(`${API}/constraints.php`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id_constraint, nom_constraint, lvl_constraint: lvl_contraintes })
    });
    if (!res.ok) throw new Error(`Erreur : ${res.status}`);
    return await res.json();
  }catch (err){
    console.error("Erreur modifyContraintes: ", err);
  }
}


// Renvoie toutes les contraintes
export async function getAllContraintes() {
  const res = await fetch(`${API}/constraints.php`, 
    { method: "GET" }
  );
  if (!res.ok) throw new Error(`Erreur : ${res.status}`);
  const data = await res.json();
  if (!data.success) throw new Error(`Erreur serveur : ${data.error}`);
  return data;
}

// Renvoie les contraintes d'un groupe
export async function getContraintes(id_constraint) {
  const res = await fetch(`${API}/constraints.php?id_constraint=${id_constraint}&ts=${Date.now()}`, 
  { method: "GET" }
  );
  if (!res.ok) throw new Error(`Erreur : ${res.status}`);

  const data = await res.json();

  if (!data.success) throw new Error(`Erreur serveur : ${data.error}`);
  return data;
}





