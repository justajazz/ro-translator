// IndexedDB storage: conversations (saved chats plus at most one unsaved scratch chat) and turns.

export const SCRATCH_IDLE_MS = 30 * 60 * 1000;

const VERSION = 1;

function req(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function done(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function openDb(name = "rotranslator") {
  const open = indexedDB.open(name, VERSION);
  open.onupgradeneeded = () => {
    const db = open.result;
    db.createObjectStore("conversations", { keyPath: "id" });
    db.createObjectStore("turns", { keyPath: "id" }).createIndex("convId", "convId");
  };
  const idb = await req(open);

  const store = (names, mode = "readonly") => {
    const tx = idb.transaction(names, mode);
    return { tx, get: (n) => tx.objectStore(n) };
  };

  async function getConversation(id) {
    const { get } = store(["conversations"]);
    return req(get("conversations").get(id));
  }

  async function updateConversation(conv) {
    const { tx, get } = store(["conversations"], "readwrite");
    get("conversations").put(conv);
    await done(tx);
    return conv;
  }

  async function deleteConversation(id) {
    const { tx, get } = store(["conversations", "turns"], "readwrite");
    get("conversations").delete(id);
    const keys = await req(get("turns").index("convId").getAllKeys(id));
    for (const key of keys) get("turns").delete(key);
    await done(tx);
  }

  async function allConversations() {
    const { get } = store(["conversations"]);
    return req(get("conversations").getAll());
  }

  async function createScratch(now) {
    return updateConversation({
      id: crypto.randomUUID(), title: "New chat", createdAt: now, updatedAt: now, ourLang: "ru", saved: false,
    });
  }

  async function removeScratch() {
    for (const conv of await allConversations()) {
      if (!conv.saved) await deleteConversation(conv.id);
    }
  }

  return {
    getConversation,
    updateConversation,
    deleteConversation,

    async getScratch(now) {
      const scratch = (await allConversations()).find((c) => !c.saved);
      if (scratch && now - scratch.updatedAt < SCRATCH_IDLE_MS) return scratch;
      await removeScratch();
      return createScratch(now);
    },

    async resetScratch(now) {
      await removeScratch();
      return createScratch(now);
    },

    async saveConversation(id, title) {
      const conv = await getConversation(id);
      return updateConversation({ ...conv, title, saved: true });
    },

    async renameConversation(id, title) {
      const conv = await getConversation(id);
      return updateConversation({ ...conv, title });
    },

    // A saved copy with its own turns: the copy and the original can then go separate ways.
    async copyConversation(id, title, now) {
      const conv = await getConversation(id);
      const turns = await this.listTurns(id);
      const copy = { ...conv, id: crypto.randomUUID(), title, saved: true, createdAt: now, updatedAt: now };
      const { tx, get } = store(["conversations", "turns"], "readwrite");
      get("conversations").put(copy);
      for (const turn of turns) get("turns").put({ ...turn, id: crypto.randomUUID(), convId: copy.id });
      await done(tx);
      return copy;
    },

    async listConversations() {
      return (await allConversations())
        .filter((c) => c.saved)
        .sort((a, b) => b.updatedAt - a.updatedAt);
    },

    async listTurns(convId) {
      const { get } = store(["turns"]);
      const turns = await req(get("turns").index("convId").getAll(convId));
      return turns.sort((a, b) => a.createdAt - b.createdAt);
    },

    async saveTurn(turn) {
      const { tx, get } = store(["turns", "conversations"], "readwrite");
      get("turns").put(turn);
      const conv = await req(get("conversations").get(turn.convId));
      if (conv && turn.createdAt > conv.updatedAt) {
        get("conversations").put({ ...conv, updatedAt: turn.createdAt });
      }
      await done(tx);
      return turn;
    },
  };
}
