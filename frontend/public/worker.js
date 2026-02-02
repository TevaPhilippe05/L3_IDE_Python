importScripts("https://cdn.jsdelivr.net/pyodide/v0.25.1/full/pyodide.js");

let pyodideReady = false;
let pyodide;

async function init() {
  pyodide = await loadPyodide();
  pyodideReady = true;
  postMessage({ type: "ready" });
}

init();

onmessage = async (e) => {
  if (!pyodideReady) return;
  const code = e.data.code;
  try {
    const codeExecution = `
import sys, io, traceback

_out = io.StringIO()
_err = io.StringIO()

sys.stdout = _out
sys.stderr = _err

try:
${code.split("\n").map(line => "    " + line).join("\n")}
except Exception:
    traceback.print_exc()

_out.getvalue() + _err.getvalue()
`;
    const result = await pyodide.runPythonAsync(codeExecution);
    postMessage({ type: "result", result });
  } catch (err) {
    postMessage({ type: "error", error: err.toString() });
  }
};