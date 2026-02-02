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
        <button class="button_stop" @click="stoperCode">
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


const editorContainer = ref(null);
let editor = null;

const consoleContainer = ref(null);

let consoleContent = "";

let worker = null;
const pyodideReady = ref(false);

const isRunning = ref(false)

onMounted(async () => {
  editor = monaco.editor.create(editorContainer.value, {
    value: `# TP1 INFO101 ...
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
    theme: "vs-light",
    minimap: { enabled: false },
    quickSuggestions: false,
    suggestOnTriggerCharacters: false,
    wordBasedSuggestions: false,
    automaticLayout: true,
    lineNumbersMinChars: 2,
    padding: { top: 2, bottom: 2 },
    scrollBeyondLastLine: false
  });

  executeWorker();
  
});

// Vide la console et la zone de code
onBeforeUnmount(() => {
  if (editor) editor.dispose();
});

function executeWorker(){
  // Créer le worker
  worker = new Worker("./worker.js");

  // Affichage du worker
   worker.onmessage = (e) => {
    if (e.data.type === "ready") { // Pyodide est prêt à être exécuté
      pyodideReady.value = true;
      //console.log("Pyodide prêt\n");
    } else if (e.data.type === "result") { // Le programme est terminé d'être exécuté, on affiche le resultat dans la console
      addLog(e.data.result, "output");
      isRunning.value = false;
    } else if (e.data.type === "error") { // Erreur dans le programme python, on affiche l'erreur dans la console
      let resultatErreur = filtrerErreur(e.data.error)
      resultatErreur = ajusterLignesErreur(resultatErreur,10)
        addLog("\n[ERREUR]\n","error_titre");
      addLog(resultatErreur + "\n","error");
      isRunning.value = false;
    }
  }
}

function filtrerErreur(texteErreur) {
  // récupère chaque ligne dans un tableau
  const lignes = texteErreur.split("\n");

  // Cherche la ligne contenant File "<exec>"
  const resultat = [];
  let capture = false;

  for (let ligne of lignes) {
    if (ligne.includes('File "<exec>"')) capture = true;
    if (capture) resultat.push(ligne);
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
  
  consoleContent += `<span class="${type}">${convertiEnHtml(texte)}</span><br>`;
  consoleContainer.value.innerHTML = consoleContent;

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
    console.log("Pyodide pas encore prêt pour exécuter le code\n");
    return;
  }

  addLog("\n[RUNNING]\n", "running");

  isRunning.value = true;
  const code = editor.getValue();
  worker.postMessage({ code });
}

// Pour stopper le code
const stoperCode = () => {
  if(isRunning.value){
    if (worker) {
      worker.terminate();
      addLog("\nExécution interrompue\n");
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
  
  overflow-y: auto;       /* ajoute la scrollbar verticale */
  overflow-x: hidden;     /* pas de scroll horizontal */
  box-sizing: border-box; /* inclut padding dans la taille */
  white-space: pre-wrap;  /* respecte les espaces et retours à la ligne */
  word-wrap: break-word;  /* casse les mots trop longs */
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
  color: blue;
  font-weight: bold;
}

.console_container .error {
  color: red;
}

.console_container .error_titre {
  color: rgb(161, 15, 69);
}


</style>

