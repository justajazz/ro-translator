// Small helpers against double taps and a module import that failed once.

export function createBusyGuard() {
  const busy = new Set();
  return {
    isBusy: (key) => busy.has(key),
    async run(key, fn) {
      if (busy.has(key)) return undefined;
      busy.add(key);
      try {
        return await fn();
      } finally {
        busy.delete(key);
      }
    },
  };
}

// Some browsers remember a failed module fetch; a fresh URL forces a new download.
export async function loadWithRetry(importer, specifier, url) {
  try {
    return await importer(specifier);
  } catch {
    return importer(`${url}?r=${Date.now()}`);
  }
}
