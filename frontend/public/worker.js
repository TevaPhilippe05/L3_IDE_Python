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
  
  const result = await pyodide.runPythonAsync(contraintes(userCode, e.data.contraintes));
  const codeValide = result.get(0)

  if (codeValide === false) {
    const errorMessage = result.get(1)
     postMessage({
      type: "error",
      error: errorMessage
    });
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