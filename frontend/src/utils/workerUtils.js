import { ref } from "vue";

export const pyodideReady = ref(false);
export const workerInstance = ref(null);

let messageHandler = null;

export function setWorkerMessageHandler(handler) {
  messageHandler = handler;
}

export function initWorker() {
  if (workerInstance.value) return;

  const worker = new Worker("/worker.js");

  worker.onmessage = (e) => {
    if (e.data.type === "ready") {
      pyodideReady.value = true;
    }
    if (messageHandler) {
      messageHandler(e);
    }
  };

  workerInstance.value = worker;
}

// Appelé séparément une fois que user_id est disponible
export function configWorker(apiURL, userID) {
  if (!workerInstance.value || !userID) return;
  workerInstance.value.postMessage({
    type: "config",
    apiURL,
    userID,
  });
}