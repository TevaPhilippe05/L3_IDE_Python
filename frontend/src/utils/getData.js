const API = import.meta.env.VITE_API_URL;

// Renvoie l'arbre complet d’un utilisateur
export async function getTree(userId) {
  const res = await fetch(
    `${API}/tree.php?user_id=${userId}&ts=${Date.now()}`,
    { method: "GET" }
  );

  if (!res.ok) {
    throw new Error(`Erreur lors du chargement de l'arbre : ${res.status}`);
  }

  return await res.json();
}

// Renvoie les dossiers
// export async function getFolders() {
//   // const res = await fetch(`${API}/folders.php`, { method: "GET" });
//   const res = await fetch(`${API}/folders.php?ts=${Date.now()}`, { method: "GET" });
//   if (!res.ok) throw new Error(`Erreur lors du chargement des dossiers : ${res.status}`);
//   return await res.json();
// }

// Ajoute un dossier
export async function addFolder(nom, parent = null) {
  try {
    const res = await fetch(`${API}/folders.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ nom, parent })
    });

    if (!res.ok) throw new Error(`Erreur : ${res.status}`);

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Erreur addFolder :", err);
  }
}

// Ajoute un fichier
export async function addFile(nom, parent = null) {
  try {
    const res = await fetch(`${API}/files.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ nom, parent })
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
      body: JSON.stringify({ id })
    });

    if (!res.ok) throw new Error(`Erreur : ${res.status}`);

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Erreur deleteFolder :", err);
  }
}

// Supprime un fichier
export async function deleteFile(id) {
  try {
    const res = await fetch(`${API}/files.php`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ id })
    });

    if (!res.ok) throw new Error(`Erreur : ${res.status}`);

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Erreur deleteFolder :", err);
  }
}

// Déplacer un fichier
export async function modifyFile(id, nom,contenu,parent){
    try {
    const res = await fetch(`${API}/files.php`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ id, nom, contenu, parent })
    });

    if (!res.ok) throw new Error(`Erreur : ${res.status}`);

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Erreur deleteFolder :", err);
  }
}

// Déplacer un dossier
export async function modifyFolder(id, nom,parent){
  const ouvert = 0
    try {
    const res = await fetch(`${API}/folders.php`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ id, nom, parent, ouvert })
    });

    if (!res.ok) throw new Error(`Erreur : ${res.status}`);

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Erreur deleteFolder :", err);
  }
}