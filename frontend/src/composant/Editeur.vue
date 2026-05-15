<template>
  <div 
    class="ide_container"
    :class="fullScreenActive ? 'fullscreen' : 'normalScreen'"
    >

    <div class="editor_container" :style="{ flex: `${editorFlex} 1 0%` }" >

      <div class="editor_header">
        
        <!-- Onglet pour chaque fichier ouvert -->
        <div 
          class="editorTab"
          :class="{ 'drag-over': isDragOverEditorTab }"
          ref="editorTabRef"
          @dragover="onDragOver"
          @dragleave="onDragLeave"
          @drop="onDrop($event)" 
        >
          <div class="divTabFiles" ref="divTabFiles">
            <TabFile 
              v-for="fileOpen in listOpenFiles"
              :key="'tabFileOpen'+fileOpen.id"
              :file = fileOpen
            />
          </div>
        </div>
        
        <!-- bouton pour lancer le code -->
        <nav class="editor_header_right">
            Run
            <Tooltip
              :srcImg="pyodideReady ? (isRunning ? '/rss/pause_icone.png' : '/rss/play_green_icone.png') : '/rss/play_gray_icone.png'"
              :class="!pyodideReady ? 'button_inactive' : null"
              :message="'Run'"
              @click="pyodideReady ? (isRunning ? stopCode() :  run()) : null"
            />
        </nav>

      </div>

      <div ref="editorContainer" class="editor" draggable="false"></div>
    </div>

    <div
      class="resize_divider"
      @mousedown="startResize"
      title="Redimensionner"
    >
    </div>


    
    <div class="console" :style="{ flex: `${consoleFlex} 0 0%` }">
      <div class="console_header">
        
        Console

        <Tooltip
          :srcImg="isRunning ? '/rss/stop_red_icone.png' : '/rss/stop_gray_icone.png'"
          :class="['button_stop', !isRunning ? 'button_inactive' : null]"
          :message="'Stop'"
          @click="stopCode"
          />

        <button 
          class="button_clear" 
          @click="videConsole"
        >
          Vider
        </button>


        <!--<Tooltip
          :srcImg="'/rss/fit_screen_icone.png'"
          :message="'Mettre en plein écran'"
          @click="togglefullScreen(editor)"
        />-->
      </div>

      <div ref="consoleContainer" class="console_container"></div>
    </div>

  </div>
  
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from "vue";
import {activeGroupId} from "../utils/auth"

// Nécessaire pour éviter le warning "You must define MonacoEnvironment.getWorkerUrl"
self.MonacoEnvironment = {
  getWorkerUrl: () => URL.createObjectURL(new Blob([''], { type: 'text/javascript' }))
}

import * as monaco from 'monaco-editor/esm/vs/editor/editor.api.js';
import { openDefaultFile, initEditorUtils, saveFile, openFile, isAutomaticSaveActive, fullScreenActive, togglefullScreen } from '../utils/editorUtils.js';
import { typeFile, typeTab } from "../utils/folderUtils.js";
import { refreshOpenFile, getIsModifiedFileActive, listOpenFiles, isFileOpen, getFileActive, moveOpenFile, idFileActive } from "../utils/listOpenFilesUtils.js";
import { getFilesForExecution, user_id, getUserGroups, getContraintes } from "../utils/getData.js";
import TabFile from "./files/TabFile.vue";
import Tooltip from "./ui/Tooltip.vue";
import {contraintes_val} from "../utils/contraintesList";
import {currentUser} from "../utils/auth";
import { refreshRacine } from "../utils/treeUtils.js";


const AUTO_SAVE_DELAY = 15000;

const decalageLigne = 82 // différence entre le nombre de ligne réel et celui du code de l'utilisateur, pour l'affichage des erreurs
let errorComposeActive = false;

const editorContainer = ref(null);
let editor = null;

const consoleContainer = ref(null);

let consoleContent = "";

let worker = null;
const pyodideReady = ref(false);

const isRunning = ref(false);

let lastEditTime = null;
let debounceTimer = null

const divTabFiles = ref(null);

const isDragOverEditorTab = ref(false) // Indique si editorTab doit prendre la classe drag-over ou non

async function executeWorker(){

  worker = new Worker("/worker.js");

  worker.onmessage = async (e) => {

    switch (e.data.type) {
      case "ready": // Signale quand l'ide est prêt à exécuter un code
        pyodideReady.value = true;
        worker.postMessage({
          type: 'config',
          apiURL: import.meta.env.VITE_API_URL,
          userID: user_id.value
        });
        break;

      case "stdout": // sortie classique
        let result = e.data.data
        if(errorComposeActive){ // Si une erreur du tyoe NameError a été détecté au stdout précédent, on l'affiche maintenant
          afficheErreurCompose(result)
        } else if(typeof result === "string" &&  result.includes("Traceback (most recent call last):")){ // Détecte les erreurs du type NameError
          addLog("[ERROR]\n\n","error_titre");
          errorComposeActive = true;
        }else{ // Affiche en console les sorties basiques (print)
          addLog(result)
        }
        break;

      case "done": // Exécution terminée
        addLog("\n[Done]\n\n","done_titre")
        errorComposeActive = false;
        isRunning.value = false;
        break;

      case "error": // Erreur avant le lancement de l'exécution
        afficheErreurBasique(e.data.error)
        
        addLog("\n[Done]\n\n","done_titre") // Affichage exécution terminée
        isRunning.value = false;
        break;
      
      case "file_written": // L'utilisateur à modifier un fichier via son propre code python
        await refreshRacine() // mets à jour l'affichage des fichiers dans le gestionnaire de fichier
        await refreshOpenFile(e.data.idFile) // mets à jour le contenu du fichier modifié s'il est ouvert dans la bar des onglets des fichiers ouverts
        break;
    }
  };

  worker.postMessage({
    code: `
  import time

  for i in range(5):
      print("tick", i)
      time.sleep(1)
  `
  });
}


// ---------------------------------------------
// ---------------- CONSOLE --------------------
// ---------------------------------------------


 // Ajoute un message dans la console
const addLog = (texte, type = "output") => {
  // type = output / error / running etc. Il servira de className pour la colorisation dans la console
  
  if(type==="info"){
    consoleContent += `<br><span class="${type}">[Info] ${convertiEnHtml(texte)}</span><br>`;
    consoleContainer.value.innerHTML = consoleContent;
  }else{
    consoleContent += `<span class="${type}">${convertiEnHtml(texte)}</span>`;
    consoleContainer.value.innerHTML = consoleContent;
  }

  // scroll automatique
  nextTick(() => {
    consoleContainer.value.scrollTop = consoleContainer.value.scrollHeight;
  });
}


// Vide la console
const videConsole = () => {
  consoleContent = "";
  consoleContainer.value.innerHTML = "";

}






// --------------------------------------------------------------
// --------------- TRAITEMENT TEXTE POUR CONSOLE ----------------
// --------------------------------------------------------------


const afficheErreurBasique = (errorData) => {
  let resultatErreur = filtrerErreur(errorData)
  resultatErreur = ajusterLignesErreur(resultatErreur,0)
  addLog("[ERROR]\n\n","error_titre");
  addLog(resultatErreur,"error")
}

const afficheErreurCompose = (errorData) => {
  let resultatErreur = filtrerErreur(errorData)
  resultatErreur = ajusterLignesErreur(resultatErreur,decalageLigne)
  addLog(resultatErreur,"error")
}


const filtrerErreur = (texteErreur) => {
  // récupère chaque ligne dans un tableau
  const lignes = texteErreur.split("\n")

  // Cherche la ligne contenant File "<exec>"
  const resultat = []
  let capture = false

  for (let ligne of lignes) {
    if (capture) {
      resultat.push(ligne);
    }
    if (ligne.includes('File "<exec>"')){
      capture = true
      let new_ligne = ligne.replace("<module>", "main code")
      resultat.push(new_ligne)
    }
  }

  // si aucune ligne n'a été capturée, on renvoie tout 
  return resultat.length > 0 ? resultat.join("\n") : texteErreur;
}

const ajusterLignesErreur = (texteErreur, offset = 10) => {
  // modifie le numéro de ligne de l'erruer (enlève 10 pour correspondre au code de l'utilisateur et non à celui qui s'exécute réellement)
  return texteErreur.replace(/(line )(\d+)/g, (_, mot, num) => {
    const nouveauNum = parseInt(num) - offset;
    return `${mot}${nouveauNum}`;
  });
}

 

const convertiEnHtml = (text) => {
  return text
    .replace(/[&<>"']/g, (m) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[m]))
    .replace(/\n/g, "<br>");  // transforme les sauts de ligne en <br>
}






// ----------------------------------------------------------
// -------------- STOPPER / LANCER LE CODE ------------------
// ---------------------------------------------------------- 

// Pour le bouton run
const run = async () => {

  if (!pyodideReady.value) {
    return;
  }

  const fileActive = await getFileActive() // récupère le fichier
  let pathFile = ""
  let extension = ""
  let indexExtension = -1
  let nameFile = ""
  if(fileActive != null){
    nameFile = fileActive.nom // récupère le nom du fichier
    pathFile = fileActive.path // récupère le chemin du fichier
    const indexExtension = nameFile.lastIndexOf('.');   // Cherche l'extension du nom du fichier
    extension = nameFile.slice(indexExtension); // inclut le point
  }
  

  if(nameFile != "" && indexExtension === -1 && extension != ".py"){
    return
  }

  addLog("[Running] "+pathFile+"\n\n", "running");

  isRunning.value = true;
  const code = editor.getValue();

  const contraintesEtu = await getConstraintsEtu()
  const projectFiles = await getFilesForExecution()

  worker.postMessage({
    code, 
    contraintes: contraintesEtu,
    projectFiles: projectFiles,
    currentFilePath: pathFile
  })
}

// Pour stopper le code
const stopCode = () => {
  if(isRunning.value){
    if (worker) {
      worker.terminate();
      addLog("Execution interrupted\n","info");
      worker = null;
      isRunning.value = false;
      // recrée le worker pour la prochaine exécution
      executeWorker();
    }
  }
}

// Pour stopper le code en quittant la page
const stopCodeQuitter = () => {
  if(isRunning.value){
    if (worker) {
      worker.terminate();
      worker = null;
      isRunning.value = false;
    }
  }
}




// ------------------------------------------------------
//  ------------------ SAUVEGARDE -----------------------
// ------------------------------------------------------


/* Pour la SAUVEGARDE automatique */


// déclanche la sauvegarde automatique
const scheduleAutoSave = () => {
     clearTimeout(debounceTimer)

    debounceTimer = setTimeout(() => {
      if(idFileActive.value != null && isAutomaticSaveActive.value){
        if (getIsModifiedFileActive()) {
          saveFile()
        }
      }
    }, AUTO_SAVE_DELAY)
}

// Pour SAUVEGARDER avec raccourci clavier

// Détecte le ctrl + s pour la sauvegarde
const keyboardShortcut = (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "s") {
    e.preventDefault() // empêche le "Enregistrer la page"
    saveFile();
  }
}




// ------------------------------------------------------------
// ----------------- Pour editorTab ---------------------------
// ------------------------------------------------------------



const onDragOver = (event) => {
  event.preventDefault(); // Obligatoire pour autoriser le drop
  isDragOverEditorTab.value = true;// Ajoute une classe 
};

const handleDragEnd = () => {
  isDragOverEditorTab.value = false
}


const onDrop = (event) => {
  event.preventDefault();

  if(!divTabFiles.value.contains(event.target)){
    isDragOverEditorTab.value = false; // Retire la classe
    const element = JSON.parse(event.dataTransfer.getData("element"));
    const typeElem = event.dataTransfer.getData("typeElem");
    const idElement = element.id

    if (typeElem === typeFile || typeElem === typeTab) { // Ajoute le fichier à la liste des fichiers ouvers
      if(isFileOpen(idElement)){ // Si le fichier est déjà ouvert
        moveOpenFile(idElement) // on déplace élément à la fin des fichiers ouverts
      }else{
        openFile(element); // on ouvre le fichier dans l'éditeur et on ajoute un onglet aux fichiers ovuerts
      }
    }
  }
};

// ----------------------------------------------------------------
// ------- appliquer les contraintes spécifiques d'un groupe ------
// ----------------------------------------------------------------

async function getConstraintsEtu(){

  /* On récupère tous les groupde de l'étudiant*/
  const groupes = await getUserGroups(currentUser.value.id)
  if(!groupes.data || groupes.data.length ===0) return {}


  const groupe = groupes.data.find(g => g.id_group === activeGroupId.value) ?? groupes.data[0]  
  if (!groupe.id_constraint) return {}

  const dataC = await getContraintes(groupe.id_constraint)
  if (!dataC.data) return {}

  if (!dataC.success || !dataC.data) return {}
  
  const values =  JSON.parse(dataC.data.lvl_constraint)
  const res = {};
  for (const [key, val] of Object.entries(values)) {
    res[key] = typeof val === "object" ? val.active : val;
  }
  return res;

};


// ---------------------------------
// ------------ resizer ------------
// ---------------------------------

const editorFlex = ref(7);
const consoleFlex = ref(3);

const MIN_EDITOR_FLEX = 2;
const MAX_EDITOR_FLEX = 12;
const MIN_CONSOLE_FLEX = 1.5;
const TOTAL_FLEX = 10;

let isResizing = false;
let resizeStartX = 0;
let resizeStartEditorFlex = 0;

const startResize = (e) => {
  isResizing = true;
  resizeStartX = e.clientX;
  resizeStartEditorFlex = editorFlex.value;
  document.body.style.cursor = 'col-resize';
  document.body.style.userSelect = 'none';
};

const onMouseMove = (e) => {
  if (!isResizing) return;
  const container = document.querySelector('.ide_container');
  if (!container) return;
  const totalWidth = container.offsetWidth;
  const dx = e.clientX - resizeStartX;
  const deltaFlex = (dx / totalWidth) * TOTAL_FLEX;
  const newEditorFlex = Math.min(TOTAL_FLEX - MIN_CONSOLE_FLEX, Math.max(MIN_EDITOR_FLEX, resizeStartEditorFlex + deltaFlex));
  editorFlex.value = Math.round(newEditorFlex * 10) / 10;
  consoleFlex.value = Math.round((TOTAL_FLEX - newEditorFlex) * 10) / 10;
};

const stopResize = () => {
  if (isResizing) {
    isResizing = false;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }
};


// ----------------------------------------------------------------
// ------------ onMounted ------------ onBeforeUnmount ------------
// ----------------------------------------------------------------


onMounted(async () => {

  executeWorker();

  if(editor){
    editor.dispose()
  }

  editor = monaco.editor.create(editorContainer.value, {
    theme: "default",
    fontFamily: 'Courier New, monospace',
    minimap: { enabled: false },
    quickSuggestions: false,
    suggestOnTriggerCharacters: false,
    wordBasedSuggestions: false,
    automaticLayout: true,
    lineNumbersMinChars: 2,
    padding: { top: 2, bottom: 2 },
    scrollBeyondLastLine: false
  });

  await nextTick()

   initEditorUtils({ 
    editor 
  });

  await openDefaultFile() // on affiche le code dans l'éditeur (soit un fichier, soit le code par défaut)

  
  window.addEventListener("keydown", keyboardShortcut) // Surveille le clavier
  window.addEventListener("dragend", handleDragEnd) // Surveille la fin de Drag&Drop
  window.addEventListener('mousemove', onMouseMove); // Pour resizer l'éditeur et la console
  window.addEventListener('mouseup', stopResize); // Quand on arrête de resizer l'éditeur et la console

  // enregistre le moment de la dernière modification
  editor.onDidChangeModelContent(() => {
    lastEditTime = Date.now() // dernière modification
    scheduleAutoSave() // chronomètre pour lancer la sauvegarde auto
  })
  
});

// Vide la zone de code
onBeforeUnmount(() => {
  if (editor) editor.dispose();
  
  clearTimeout(debounceTimer);

  if(isRunning.value){
    stopCodeQuitter();
  }

  window.removeEventListener("keydown", keyboardShortcut)
  window.removeEventListener("dragend", handleDragEnd)
  window.removeEventListener('mousemove', onMouseMove);
  window.removeEventListener('mouseup', stopResize);
});

</script>

<style>
.ide_container {
  display: flex;
  gap: 0px;
  margin-left : 0px;
  flex:1;
  min-width: 0;
}

.ide_container.fullscreen {
  position: fixed;
  top : 0;
  bottom: 5px;
  left:0;
  right:0;
  margin: 0;
  padding-top: 5px;
  padding-left: 5px;
}

.ide_container.normalScreen {
  position : relative;
  height: calc(100vh - 55px);
  bottom: 5px;
  right: 0;
  left :0;
  padding-top: 5px;
  padding-left: 5px;
}

/* --------------- EDITEUR ----------- */

.editor_container {
  display: flex;
  flex-direction: column;
  /* flex: 7 1 0%; */
  min-width: 0;
}

.editor_header {
  display: flex;
  align-items: center;
  gap: 10px;
  border-bottom: 1px solid var(--color-border);
  min-width: 0;
  overflow: hidden;
}

.editor_header_right {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-left: auto;
  font-weight: bold;
  flex-shrink: 0;
}

.editor_header_right button {
  background: none ;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.editor {
  flex: 1;
  border-left: 1px solid var(--color-border);
  border-right: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
}

/* --------------- CONSOLE ----------- */

.console {
  flex: 30;
  flex-direction: column;
  display: flex;
  margin-right: 10px ;
  /* flex: 3 0 0%; */
  min-width: 0;
}

.console_header {
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: flex-end;
  flex-shrink: 0;
  flex-wrap: nowrap;
  overflow: hidden;
}

.console_container {
  border: 1px solid var(--color-border);
  flex : 1;
  padding: 5px;
  background-color: white;
  
  overflow-y: auto;      
  overflow-x: hidden;   
  box-sizing: border-box; 
  white-space: pre-wrap;  
  word-wrap: break-word; 
}

.monaco-alert {
  display: none;
}

.button_clear:hover {
  background-color: var(--color-hover);
}

.button_clear {
  padding: 5px;
  border-radius: 5px;
  border: solid 1px var(--color-border);
}

/* Affichage dans la console */

.console_container .running {
  color: var(--color-console-running);
  font-weight: bold;
}

.console_container .info {
  color: var(--color-console-info);
  font-weight: bold;
}

.console_container .error {
  color: var(--color-console-error-text);
}

.console_container .error_titre {
  color: var(--color-console-error-title);
  font-weight: bold;
}

.console_container .done_titre {
  color: var(--color-console-done);
  font-weight: bold;
}

/* ------------ editorTab -------------- */

.divTabFiles{
  display: flex;
  align-items: center;
}

.editorTab {
  display: flex;
  align-items: center;
  flex-grow: 1;
  margin:0;
  white-space: nowrap; 
  /* flex-shrink: 0; */
  max-width: 100%;
  height: 30px;
  flex: 1 1 0;
  gap:0;
  min-width: 0;
  max-width: 100%;

  overflow-y: hidden;
  overflow-x: hidden;
}

.editorTab:hover {
  overflow-x: overlay;
}

.editorTab.drag-over { /* Quand on passe sur editorTab en saisissant un fichier */
  background-color: var(--color-hover);
}

.editorTab::-webkit-scrollbar {
  height: 7px;   
  position: absolute;       
}

.editorTab::-webkit-scrollbar-thumb {
  background-color: #888; /* couleur de la scrollbar */
  border: 2px solid transparent;
}

.editorTab::-webkit-scrollbar-button {
  display: none;           /* supprime les flèches aux extrémités */
}


/* Resizer */

.resize_divider {
  width: 5px;
  cursor: col-resize;
  background: transparent;
  flex-shrink: 0;
  border-radius: 3px;
  transition: background 0.15s;
  position: relative;
}

.resize_divider:hover,
.resize_divider:active {
  background: var(--color-border);
}

.resize_divider::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 2px;
  height: 30px;
  border-radius: 2px;
  background: var(--color-border);
  opacity: 0;
  transition: opacity 0.15s;
}

.resize_divider:hover::after {
  opacity: 1;
}

</style>

