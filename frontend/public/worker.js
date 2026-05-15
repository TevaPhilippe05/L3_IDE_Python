importScripts("https://cdn.jsdelivr.net/pyodide/v0.25.1/full/pyodide.js");
importScripts("contraintes.js");

let pyodide;
let ready = false;
let apiURL = null
let userID = null

async function init() {
  pyodide = await loadPyodide({
    indexURL: "https://cdn.jsdelivr.net/pyodide/v0.25.1/full/"
  });

  // Sauvegarde le vrai open une seule fois
  pyodide.runPython(`
import builtins
_real_open = builtins.open
`);

  pyodide.globals.set("js_print", (text) => {
    postMessage({
      type: "stdout",
      data: text
    });
  });

  // Appelé par Python quand un fichier est écrit
  pyodide.globals.set("js_notify_file", async (path, content) => {
     // on lit le vrai contenu du fichier depuis le FS
    const absPath = String(path);
    try {
      const finalContent = pyodide.FS.readFile(absPath, { encoding: "utf8" });
      await saveFileToServer(absPath, finalContent);
    } catch (e) {
      console.error("js_notify_file error:", e);
    } 
  });

  ready = true;
  postMessage({ type: "ready" });
}

init();

onmessage = async (e) => {

   if (e.data.type === 'config') {
    apiURL = e.data.apiURL;
    userID = e.data.userID;
    return;
  }

  if (!ready) return;

  const userCode = e.data.code
  if (userCode === undefined || userCode === null) return

  const projectFiles = e.data.projectFiles
  const currentFilePath = e.data.currentFilePath

  const result = await pyodide.runPythonAsync(contraintes(userCode, e.data.contraintes))
  const codeValide = result.get(0)

  if (codeValide === false) {
    const errorMessage = result.get(1)
     postMessage({
      type: "error",
      error: errorMessage
    });
    return;
  }

  // Calcule le dossier du fichier en cours d'exécution
  const currentDir = currentFilePath.includes('/')
    ? '/project/' + currentFilePath.substring(0, currentFilePath.lastIndexOf('/'))
    : '/project';


  try { pyodide.FS.mkdir('/project'); } catch {}
  if(currentFilePath!=""){
    // injecte les fichiers de l'utilisateur dans pyodide
    injectProjectFiles(projectFiles)
    // Écrase le fichier courant avec le contenu live de l'éditeur
    fsWriteFile(currentFilePath, userCode)
  }

  const lines = userCode.split("\n");
  const hasRealCode = lines.some(l => l.trim() && !l.trim().startsWith("#"));

  const indentedUserCode = hasRealCode
    ? lines.map(l => " " + l).join("\n")
    : " pass";

  const wrappedCode = `
import sys, traceback, os, builtins

# Réinitialise sys.path proprement à chaque exécution
sys.path = [p for p in sys.path if not p.startswith('/project')]
_current_dir = '${currentDir}'
sys.path.insert(0, _current_dir)
os.chdir(_current_dir)

# Vide le cache des modules du projet utilisateur
_mods_to_remove = [m for m in sys.modules if not m.startswith('_') and m not in sys.stdlib_module_names]
for _mod in _mods_to_remove:
    del sys.modules[_mod]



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

# Intercepte les écritures fichier pour les renvoyer au front
_written_files = {}

class _TrackedFile:
    def __init__(self, inner, path, mode):
        self._inner = inner
        self._path = path
        self._mode = mode
    def write(self, data):
        _written_files[self._path] = _written_files.get(self._path, '') + data
        return self._inner.write(data)
    def writelines(self, lines):
        for l in lines: self.write(l)
    def __enter__(self): return self
    def __exit__(self, *a):
        self._inner.__exit__(*a)
        if self._path in _written_files:
            import os as _os
            js_notify_file(_os.path.abspath(self._path), _written_files[self._path])
    def __getattr__(self, name): return getattr(self._inner, name)
    def close(self):
        self._inner.close()
        if self._path in _written_files:
            import os as _os
            js_notify_file(_os.path.abspath(self._path), _written_files[self._path])

def _tracked_open(file, mode='r', *args, **kwargs):
    f = _real_open(file, mode, *args, **kwargs)
    if 'w' in mode or 'a' in mode:
        return _TrackedFile(f, str(file), mode)
    return f

builtins.open = _tracked_open

_builtins_ref = builtins

# Purge les variables résiduelles de l'exécution précédente
import types as _types
_protected = {'js_print', 'js_notify_file'}
_to_delete = [k for k in list(globals().keys()) 
              if not k.startswith('_') 
              and k not in _protected
              and not isinstance(globals()[k], _types.ModuleType)]
for _k in _to_delete:
    del globals()[_k]
del _to_delete

try:
${indentedUserCode.split("\n").map(l => " " + l).join("\n")}
except Exception:
    traceback.print_exc()
finally:
    _builtins_ref.open = _real_open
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


function injectProjectFiles(projectFiles) {
  if (!projectFiles || projectFiles.length === 0) return

  cleanProjectFS()

  for (const file of projectFiles) {
    fsWriteFile(file.path, file.content);
  }
}

function fsWriteFile(relativePath, content) {
  const cleanPath = relativePath.replace(/^\/+/, '')
  const parts = cleanPath.split('/')

  let current = '/project'
  try { pyodide.FS.mkdir(current); } catch {}

  for (let i = 0; i < parts.length - 1; i++) {
    current += '/' + parts[i]
    try { pyodide.FS.mkdir(current); } catch {}
  }

  const cleanContent = content.replace(/\r\n/g, '\n')
  pyodide.FS.writeFile('/project/' + cleanPath, cleanContent)
}

// Nettoie le FS /project entièrement entre chaque exécution
function cleanProjectFS() {
  try {
    const entries = pyodide.FS.readdir('/project');
    for (const entry of entries) {
      if (entry === '.' || entry === '..') continue;
      removeFSEntry('/project/' + entry)
    }
  } catch {}
}

function removeFSEntry(path) {
  try {
    const stat = pyodide.FS.stat(path)
    if (pyodide.FS.isDir(stat.mode)) {
      const entries = pyodide.FS.readdir(path)
      for (const entry of entries) {
        if (entry === '.' || entry === '..') continue
        removeFSEntry(path + '/' + entry)
      }
      pyodide.FS.rmdir(path)
    } else {
      pyodide.FS.unlink(path)
    }
  } catch {}
}

// sauvegarde un fichier sur le serveur
async function saveFileToServer(path, content) {
  const relativePath = path.replace(/^\/project\//, '')

  const res = await fetch(`${apiURL}/files_exec.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: userID,
      path: relativePath,
      content: content
    })
  });
  const data = await res.json()

   postMessage({
      type: "file_written",
      idFile: data.id
    });
}