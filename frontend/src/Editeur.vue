<template>
  <div class="ide_container">

    <div class="editor_container">

      <div class="editor_header">
        Zone de code
        <nav class="button_run_left">
          Run
          <button @click="run">
            <img :src="isRunning ? '/rss/pause_icone.png' : '/rss/play_icone.png'" />
          </button>
        </nav>
      </div>

      <div ref="editorContainer" class="editor"></div>
    </div>

    
    <div class="console">
      <div class="console_header">
        Console
        <button class="button_vider" @click="videConsole">Vider</button>
      </div>
      <div class="console_output">
        <div ref="consoleContainer" class="console_container"></div>
      </div>
    </div>

  </div>
  
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from "vue";
import * as monaco from "monaco-editor";
//import { loadPyodide } from "pyodide";


const editorContainer = ref(null);
let editor = null;

const consoleContainer = ref(null);
let consoleEditor = null;


let consoleContent = "";

let pyodide = null; // pour éxecution

onMounted(async () => {
  editor = monaco.editor.create(editorContainer.value, {
    value: `# TP1 INFO101 ...
# Jean-Charles Dupont
print("Bonjour")`,
    language: "python",
    theme: "vs",
    minimap: { enabled: false },
    quickSuggestions: false,
    suggestOnTriggerCharacters: false,
    wordBasedSuggestions: false,
    automaticLayout: true,
    lineNumbersMinChars: 2,
    padding: { top: 2, bottom: 2 },
    scrollBeyondLastLine: false
  });

  consoleEditor = monaco.editor.create(consoleContainer.value, {
    value: consoleContent,
    language: "plaintext",     // pas de coloration
    theme: "vs",
    readOnly: true,            // empêche l'utilisateur de modifier le contenu de la console
    minimap: { enabled: false },
    automaticLayout: true,
    lineNumbers: "off",
    lineDecorationsWidth: 0,
    wordWrap: "on",
    scrollbar: {
      vertical: "auto",
      horizontal: "auto"
    },
    scrollBeyondLastLine: false,
    padding: { top: 2, bottom: 2 }
  });


   pyodide = await window.loadPyodide({
    indexURL: "https://cdn.jsdelivr.net/pyodide/v0.25.1/full/"
  });
  
});

// Pour changer le thème
//monaco.editor.setTheme("vs-dark");

// Vide la console et la zone de code
onBeforeUnmount(() => {
  if (editor) editor.dispose();
  if (consoleEditor) consoleEditor.dispose();
});


function addLog(texte) {
  consoleContent += texte;
  consoleEditor.setValue(consoleContent);

  // pour scroller automatique vers la dernière ligne
  nextTick(() => {
    consoleEditor.revealLine(consoleEditor.getModel().getLineCount());
  });
}

// Vide la console
const videConsole = () => {
  consoleContent = "";
  consoleEditor.setValue(consoleContent);
}

// Pour le bouton run
const isRunning = ref(false)
const run = () => {
  //isRunning.value = !isRunning.value;

  //if(isRunning.value){
    runCode();
  //}
}


// Pour l'exécution
async function runCode() {
  try {
    const code = editor.getValue();

    const wrappedCode = `
import sys, io, traceback

_out = io.StringIO()
_err = io.StringIO()

sys.stdout = _out
sys.stderr = _err

try:
    exec("""${code}""", globals())
except Exception:
    traceback.print_exc()

_out.getvalue() + _err.getvalue()
`;

    const result = await pyodide.runPythonAsync(wrappedCode);
    if (result) addLog(result);

  } catch (err) {
    addLog(err.toString() + "\n");
  }
}



</script>

<style>
.ide_container {
  display: flex;
  gap: 20px;
  margin-left : 10px;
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

.button_run_left {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-left: auto;
}

.button_run_left button {
  background: none ;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.editor {
  height: 83vh;
  border: 1px solid #333;
}

/* --------------- CONSOLE ----------- */

.console {
  padding: 8px;
  flex: 30;
}

.console_header {
  font-weight: bold;
  margin-bottom: 4px;
  margin-top: -5px;
}

.console_container {
  border: 1px solid #444;
  height: 83vh;
}

.monaco-alert {
  display: none;
}

</style>

