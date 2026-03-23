importScripts("https://cdn.jsdelivr.net/pyodide/v0.25.1/full/pyodide.js");
importScripts("contraintes.js");

let pyodide;
let ready = false;

async function init() {
  pyodide = await loadPyodide();

  pyodide.globals.set("js_print", (text) => {
    postMessage({
      type: "stdout",
      data: text
    });
  });

  ready = true;
  postMessage({ type: "ready" });
}

init();

onmessage = async (e) => {
  if (!ready) return;

  const userCode = e.data.code;
  
  const codeValide = await pyodide.runPythonAsync(contraintes(userCode, e.data.contraintes));
  if (codeValide === false) {
    postMessage({ type: "done" });
    return;
  }

  const lines = userCode.split("\n");
  const hasRealCode = lines.some(l => l.trim() && !l.trim().startsWith("#"));

  const indentedUserCode = hasRealCode
    ? lines.map(l => " " + l).join("\n")
    : " pass";

  const wrappedCode = `
import sys, traceback

class JSStdout:
    def __init__(self):
        self._buffer = ""

    def write(self, text):
        self._buffer += text
        while '\\n' in self._buffer:
            line, self._buffer = self._buffer.split('\\n', 1)
            js_print(line + '\\n')

    def flush(self):
        if self._buffer:
            js_print(self._buffer)
            self._buffer = ""

sys.stdout = JSStdout()
sys.stderr = JSStdout()

try:
${indentedUserCode.split("\n").map(l => " " + l).join("\n")}
except Exception:
    traceback.print_exc()
`;

  try {
    await pyodide.runPythonAsync(wrappedCode);
    postMessage({ type: "done" });
  } catch (err) {
    postMessage({
      type: "error",
      error: err.toString()
    });
  }
};
// -----------------------------------------------------------------
// Pour les tests execution avec nouveau système fichier
// Ne pas toucher
// -----------------------------------------------------------------


// importScripts("https://cdn.jsdelivr.net/pyodide/v0.25.1/full/pyodide.js");

// let pyodide;
// let ready = false;

// async function init() {
//   pyodide = await loadPyodide();

//   // Fonction JS appelée depuis Python pour stdout/stderr
//   pyodide.globals.set("js_print", (text) => {
  //     postMessage({
//       type: "stdout",
//       data: text
//     });
//   });

//   ready = true;
//   postMessage({ type: "ready" });
// }

// init();

// // Helper : charger tous les fichiers Python dans Pyodide
// async function mountUserFiles(userFiles) {
//   // userFiles : [{ path: "main.py", content: "print('hi')" }, ...]
//   for (const file of userFiles) {
//     const parts = file.path.split("/");
//     const dirs = parts.slice(0, -1);

//     // Créer les dossiers si nécessaire
//     let currentPath = "/";
//     for (const dir of dirs) {
//       currentPath += dir + "/";
//       try {
//         pyodide.FS.mkdir(currentPath);
//       } catch (e) {
//         // ignore si déjà existant
//       }
//     }

//     // Créer le fichier
//     pyodide.FS.writeFile("/" + file.path, file.content);
//   }

//   // Ajouter la racine utilisateur à sys.path pour les imports
//   await pyodide.runPythonAsync(`
// import sys
// if "/" not in sys.path:
//     sys.path.insert(0, "/")
//   `);
// }

// onmessage = async (e) => {
  //   if (!ready) return;

//   const { code, userFiles } = e.data;

//   // 1️⃣ Monter les fichiers utilisateur
//   await mountUserFiles(userFiles); // userFiles = contenu de tous les fichiers .py du sandbox

//   // 2️⃣ Préparer le code utilisateur
//   const lines = code.split("\n");
//   const hasRealCode = lines.some(l => l.trim() && !l.trim().startsWith("#"));

//   const indentedUserCode = hasRealCode
//     ? lines.map(l => "    " + l).join("\n")
//     : "    pass";

//   const wrappedCode = `
// import sys, traceback

// class JSStdout:
//     def __init__(self):
//         self._buffer = ""
//     def write(self, text):
//         self._buffer += text
//         while '\\n' in self._buffer:
//             line, self._buffer = self._buffer.split('\\n', 1)
//             js_print(line + '\\n')
//     def flush(self):
//         if self._buffer:
//             js_print(self._buffer)
//             self._buffer = ""

// sys.stdout = JSStdout()
// sys.stderr = JSStdout()

// try:
// ${indentedUserCode.split("\n").map(l => "    " + l).join("\n")}
// except Exception:
//     traceback.print_exc()
// `;

//   try {
//     await pyodide.runPythonAsync(wrappedCode);
//     postMessage({ type: "done" });
//   } catch (err) {
//     postMessage({
//       type: "error",
//       error: err.toString()
//     });
//   }
// };