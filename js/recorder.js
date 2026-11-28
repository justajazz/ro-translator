// Microphone recording with MediaRecorder. Safari records audio/mp4, Chrome audio/webm.

const MIME_TYPES = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"];

export const MIN_RECORDING_MS = 500;

export function pickMimeType(isSupported) {
  return MIME_TYPES.find((type) => isSupported(type)) ?? "";
}

export function extensionFor(mime) {
  return mime.startsWith("audio/mp4") ? "mp4" : "webm";
}

export function isTooShort(ms) {
  return ms < MIN_RECORDING_MS;
}

export function createRecorder() {
  let recorder = null;
  let stream = null;
  let chunks = [];
  let startedAt = 0;

  return {
    get recording() {
      return recorder?.state === "recording";
    },

    async start() {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = pickMimeType((type) => MediaRecorder.isTypeSupported(type));
      recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunks = [];
      recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      startedAt = Date.now();
      recorder.start();
    },

    stop() {
      return new Promise((resolve) => {
        recorder.onstop = () => {
          stream.getTracks().forEach((track) => track.stop());
          const type = recorder.mimeType || "audio/webm";
          resolve({ blob: new Blob(chunks, { type }), ms: Date.now() - startedAt });
        };
        recorder.stop();
      });
    },
  };
}
