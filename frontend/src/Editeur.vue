<template>
  <div class="ide_container">

    <div class="editor_container">

      <div class="editor_header">
        Zone de code
        <nav class="editor_header_right">
          Run
          <button 
            @click="pyodideReady ? (isRunning ? stoperCode() :  run()) : null"
            :class="!pyodideReady ? 'button_inactive' : null"
          >
            <img :src="pyodideReady ? (isRunning ? '/rss/pause_icone.png' : '/rss/play_icone.png') : '/rss/play_gray_icone.png'" />
          </button>
        </nav>
      </div>

      <div ref="editorContainer" class="editor"></div>
    </div>

    
    <div class="console">
      <div class="console_header">
        Console
        <button class="button_vider" @click="videConsole">Vider</button>
        <button class="button_stop" @click="stoperCode" :class="!isRunning ? 'button_inactive' : null">
          <img :src="isRunning ? '/rss/stop_red_icone.png' : '/rss/stop_gray_icone.png'" />
        </button>
      </div>

      <div ref="consoleContainer" class="console_container"></div>
    </div>

  </div>
  
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from "vue";
import * as monaco from "monaco-editor";
import { setupTheme  } from './theme.js';

const decalageLigne = 24;
let errorComposeActive = false;

const editorContainer = ref(null);
let editor = null;

const consoleContainer = ref(null);

let consoleContent = "";

let worker = null;
const pyodideReady = ref(false);

const isRunning = ref(false)

onMounted(async () => {

  executeWorker();

  setupTheme();

  editor = monaco.editor.create(editorContainer.value, {
    value: `# TP1 INFO101 
# Jean-Charles Dupont
print("Bonjour")

def incremente(x):
    for i in range(0,6):
        x += 1
    return x

var = 0
print(var)
for i in range(0,4):
    var = incremente(var)
    print(var)
`,
    language: "python",
    theme: "default",
    minimap: { enabled: false },
    quickSuggestions: false,
    suggestOnTriggerCharacters: false,
    wordBasedSuggestions: false,
    automaticLayout: true,
    lineNumbersMinChars: 2,
    padding: { top: 2, bottom: 2 },
    scrollBeyondLastLine: false
  });

  
});

// Vide la zone de code
onBeforeUnmount(() => {
  if (editor) editor.dispose();
});



function executeWorker(){

  worker = new Worker("/worker.js");

  worker.onmessage = (e) => {

    switch (e.data.type) {
      case "ready": // Signale quand l'ide est prêt à exécuter un code
        pyodideReady.value = true;
        break;

      case "stdout":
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
        addLog("\n[Done]\n\n","done_titre");
        errorComposeActive = false;
        isRunning.value = false;
        break;

      case "error": // Erreur avant le lancement de l'exécution
        afficheErreurBasique(e.data.error)
        
        addLog("\n[Done]\n\n","done_titre"); // Affichage exécution terminée
        isRunning.value = false;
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

function afficheErreurBasique(errorData){
  let resultatErreur = filtrerErreur(errorData)
  resultatErreur = ajusterLignesErreur(resultatErreur,decalageLigne)
  addLog("[ERROR]\n\n","error_titre");
  addLog(resultatErreur,"error")
}

function afficheErreurCompose(errorData){
  let resultatErreur = filtrerErreur(errorData)
  resultatErreur = ajusterLignesErreur(resultatErreur,decalageLigne)
  addLog(resultatErreur,"error");
}


function filtrerErreur(texteErreur) {
  // récupère chaque ligne dans un tableau
  const lignes = texteErreur.split("\n");

  // Cherche la ligne contenant File "<exec>"
  const resultat = [];
  let capture = false;

  for (let ligne of lignes) {
    if (capture) {
      resultat.push(ligne);
    }
    if (ligne.includes('File "<exec>"')){
      capture = true
      let new_ligne = ligne.replace("<module>", "main code");
      resultat.push(new_ligne)
    }
  }

  // si aucune ligne n'a été capturée, on renvoie tout 
  return resultat.length > 0 ? resultat.join("\n") : texteErreur;
}

function ajusterLignesErreur(texteErreur, offset = 10) {
  // modifie le numéro de ligne de l'erruer (enlève 10 pour correspondre au code de l'utilisateur et non à celui qui s'exécute réellement)
  return texteErreur.replace(/(line )(\d+)/g, (_, mot, num) => {
    const nouveauNum = parseInt(num) - offset;
    return `${mot}${nouveauNum}`;
  });
}


function addLog(texte, type = "output") {
  // Ajoute un message dans la console
  // type = output / error / running etc. Il servira de className pour la colorisation
  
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

function convertiEnHtml(text) {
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


// Vide la console
const videConsole = () => {
  consoleContent = "";
  consoleContainer.value.innerHTML = "";

}

// Pour le bouton run
const run = () => {

  if (!pyodideReady.value) {
    return;
  }

  addLog("[Running]\n\n", "running");

  isRunning.value = true;
  const code = editor.getValue();
  worker.postMessage({ code });
}

// Pour stopper le code
const stoperCode = () => {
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


</script>

<style>
.ide_container {
  display: flex;
  gap: 20px;
  margin-left : 10px;
  top : 45px;
  height: calc(100vh - 50px);
}

/* --------------- EDITEUR ----------- */

.editor_container {
  display: flex;
  flex-direction: column;
  flex: 70;
}

.editor_header {
  font-weight: bold;
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.editor_header_right {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-left: auto;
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
  height: 83vh;
  border: 1px solid black;
}

/* --------------- CONSOLE ----------- */

.console {
  flex: 30;
  flex-direction: column;
  display: flex;
  margin-right: 10px ;
}

.console_header {
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 10px;
}

.console_container {
  border: 1px solid black;
  height: 83vh;
  padding: 5px;
  
  overflow-y: auto;      
  overflow-x: hidden;   
  box-sizing: border-box; 
  white-space: pre-wrap;  
  word-wrap: break-word; 
}

.monaco-alert {
  display: none;
}

.button_stop {
  background: none ;
  border: none; 
}

/* Affichage dans la console */

.console_container .running {
  color: #360dd7;
  font-weight: bold;
}

.console_container .info {
  color: #871e80;
  font-weight: bold;
}

.console_container .error {
  color: red;
}

.console_container .error_titre {
  color: rgb(161, 15, 69);
  font-weight: bold;
}

.console_container .done_titre {
  color: rgb(48, 163, 161);
  font-weight: bold;
}

</style>

