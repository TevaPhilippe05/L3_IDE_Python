const API = import.meta.env.VITE_API_URL;

import { computed } from "vue";
import { currentUser } from "./auth"
export const user_id = computed(() => currentUser.value?.id ?? null)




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


export async function downloadFolder(folderId, user_name="") {
  try {
    // Récupération du dossier ZIP
    const res = await fetch(
      `${API}/folders.php?user_id=${user_id.value}&id=${folderId}&download=1&user_name=${user_name}`
    );

    if (!res.ok) throw new Error(`Erreur : ${res.status}`);

    const blob = await res.blob();

    // Récupération du nom depuis le header
    const contentDisposition = res.headers.get("Content-Disposition");

    let fileName = "dossier.zip";

    if (contentDisposition) {
      const utfMatch = contentDisposition.match(/filename\*=UTF-8''(.+)/);
      const asciiMatch = contentDisposition.match(/filename="(.+)"/);

      if (utfMatch) {
        fileName = decodeURIComponent(utfMatch[1]);
      } else if (asciiMatch) {
        fileName = asciiMatch[1];
      }
    }
      

    // Création d'un lien temporaire pour télécharger
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();

    // Nettoyage
    a.remove();
    window.URL.revokeObjectURL(url);

  } catch (err) {
    console.error("Erreur lors du téléchargement :", err);
  }
}


export async function getFilesForExecution() {
  const res = await fetch(`${API}/files_exec.php?userId=${user_id.value}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' }
  })
  const projectFiles = await res.json()
  return projectFiles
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

// Télécharge/Import un fichier réel
export async function addFileUpload(file, parent = null) {
  try {
    const formData = new FormData()

    formData.append("file", file)
    formData.append("user_id", user_id.value)

    if (parent) {
      formData.append("parent", parent)
    }

    const res = await fetch(`${API}/files.php`, {
      method: "POST",
      body: formData
    })

    if (!res.ok) throw new Error(`Erreur : ${res.status}`)

    const data = await res.json()
    return data

  } catch (err) {
    console.error("Erreur addFileUpload :", err)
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



// Renvoie les informations d'un fichier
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

// Renvoie directement le fichier
export async function getFileBlob(fileId) {

  const res = await fetch(
    `${API}/files.php?user_id=${user_id.value}&id=${fileId}&download=1`
  );

  if (!res.ok) throw new Error(`Erreur : ${res.status}`);

  const blob = await res.blob();

  // récupérer le nom du fichier
  const contentDisposition = res.headers.get("Content-Disposition");
  let fileName = "fichier";

  if (contentDisposition) {
    const match = contentDisposition.match(/filename="(.+)"/);
    if (match) fileName = match[1];
  }

  return { blob, fileName };
}

// télécharge le fichier
export function downloadFileBlob(blob, fileName = "fichier") {

  const url = window.URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;

  document.body.appendChild(a);
  a.click();

  a.remove();
  window.URL.revokeObjectURL(url);
}




// ---------------------------------------------
// ------------------- GROUPES ----------------
// ---------------------------------------------

// Renvoie tous les groupes
export async function getAllGroups() {
  const res = await fetch(`${API}/groups.php`, { method: "GET" })
  if (!res.ok) throw new Error(`Erreur : ${res.status}`)
  const data = await res.json()
  if (!data.success) throw new Error(`Erreur serveur : ${data.error}`)
  return data
}

// Renvoie les groupes d'un utilisateur (avec nom du groupe et id_constraint)
export async function getUserGroups(userId) {
  const res = await fetch(`${API}/users_groups.php?id_user=${userId}`, { method: "GET" })
  if (!res.ok) throw new Error(`Erreur : ${res.status}`)
  const data = await res.json()
  if (!data.success) throw new Error(`Erreur serveur : ${data.error}`)
  return data
}

// Inscrit un utilisateur dans un groupe
export async function joinGroup(userId, groupId) {
  const res = await fetch(`${API}/users_groups.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id_user: userId, id_group: groupId })
  })
  if (!res.ok) throw new Error(`Erreur : ${res.status}`)
  return await res.json()
}

// Désinscrit un utilisateur d'un groupe
export async function leaveGroup(userId, groupId) {
  const res = await fetch(`${API}/users_groups.php`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id_user: userId, id_group: groupId })
  })
  if (!res.ok) throw new Error(`Erreur : ${res.status}`)
  return await res.json()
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





